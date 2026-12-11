import { useMemo, useRef, useEffect, useState } from "react";
import { useAnimationFrame } from "motion/react";

type RouteDef = {
  id: string;
  d: string;
  color?: string;
  duration: number;
  begin: number;
  affectedByIncident?: boolean;
};

type TrainDef = {
  id: string;
  pathId: string;
  duration: number;
  begin: number;
  color?: string;
  length?: number;
};

type Point = {
  x: number;
  y: number;
};

type IncidentProfile = {
  center: number;
  brakeStart: number;
  zoneStart: number;
  zoneEnd: number;
  holdLine: number;
};

type MeasuredRoute = {
  id: string;
  path: SVGPathElement;
  length: number;
  duration: number;
  baseSpeed: number;
  affectedByIncident: boolean;
  incident?: IncidentProfile;
};

type TrainRuntime = {
  id: string;
  pathId: string;
  distance: number;
  speed: number;
  targetSpeed: number;
  color: string;
  length: number;
  waiting: boolean;
};

type SimulationState = {
  routes: Record<string, MeasuredRoute>;
  trains: TrainRuntime[];
  incidentSeverity: number;
  bottleneckSeverity: number;
};

type Box = {
  center: Point;
  ux: Point;
  uy: Point;
  halfLength: number;
  halfWidth: number;
};

const INCIDENT_POINT = { x: 140, y: 120 };

const MIN_SAME_ROUTE_GAP = 34;
const FOLLOWING_BRAKE_DISTANCE = 96;

const TRAIN_VISUAL_WIDTH = 10;
const TRAIN_SAFETY_PADDING = 5;

const INCIDENT_WARNING_RADIUS = 275;
const INCIDENT_BRAKE_DISTANCE = 235;
const INCIDENT_ZONE_RADIUS = 64;
const INCIDENT_HOLD_OFFSET = 44;
const INCIDENT_THROAT_RADIUS = 145;
const CROSS_ROUTE_CONFLICT_DISTANCE = 16;
const CROSS_ROUTE_LOOKAHEAD_SECONDS = 0.42;

const TRAIN_ACCELERATION = 18;
const TRAIN_BRAKING = 60;

const MAP_VIEW_BOX = "-60 10 1120 640";
const MAP_ASPECT_RATIO = "xMidYMin meet";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function wrapDistance(distance: number, length: number) {
  if (length <= 0) return 0;
  return ((distance % length) + length) % length;
}

function distanceAlongRoute(a: number, b: number, length: number) {
  const forward = wrapDistance(a - b, length);
  return Math.min(forward, length - forward);
}

function forwardDistance(from: number, to: number, length: number) {
  return wrapDistance(to - from, length);
}

function dot(a: Point, b: Point) {
  return a.x * b.x + a.y * b.y;
}

function randomFromSeed(seed: number) {
  const x = Math.sin(seed * 999) * 10000;
  return x - Math.floor(x);
}

function findNearestLengthOnPath(path: SVGPathElement, point: Point) {
  const total = path.getTotalLength();
  let bestLength = 0;
  let bestDistance = Infinity;

  for (let i = 0; i <= 140; i += 1) {
    const length = (i / 140) * total;
    const p = path.getPointAtLength(length);
    const distance = Math.hypot(p.x - point.x, p.y - point.y);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestLength = length;
    }
  }

  const window = total / 140;
  const start = clamp(bestLength - window, 0, total);
  const end = clamp(bestLength + window, 0, total);

  for (let i = 0; i <= 50; i += 1) {
    const length = start + ((end - start) * i) / 50;
    const p = path.getPointAtLength(length);
    const distance = Math.hypot(p.x - point.x, p.y - point.y);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestLength = length;
    }
  }

  return bestLength;
}

function getPose(route: MeasuredRoute, distance: number) {
  const d = wrapDistance(distance, route.length);
  const p = route.path.getPointAtLength(d);

  const before = route.path.getPointAtLength(clamp(d - 2.5, 0, route.length));
  const after = route.path.getPointAtLength(clamp(d + 2.5, 0, route.length));

  const angleRad = Math.atan2(after.y - before.y, after.x - before.x);
  const angleDeg = angleRad * (180 / Math.PI);

  return {
    x: p.x,
    y: p.y,
    angleRad,
    angleDeg,
  };
}

function makeTrainBox(
  route: MeasuredRoute,
  train: TrainRuntime,
  distance: number,
  extraPadding = 0,
): Box {
  const pose = getPose(route, distance);
  const cos = Math.cos(pose.angleRad);
  const sin = Math.sin(pose.angleRad);

  return {
    center: { x: pose.x, y: pose.y },
    ux: { x: cos, y: sin },
    uy: { x: -sin, y: cos },
    halfLength: train.length / 2 + TRAIN_SAFETY_PADDING + extraPadding,
    halfWidth: TRAIN_VISUAL_WIDTH / 2 + TRAIN_SAFETY_PADDING + extraPadding,
  };
}

function boxesOverlap(a: Box, b: Box) {
  const axes = [a.ux, a.uy, b.ux, b.uy];
  const delta = {
    x: b.center.x - a.center.x,
    y: b.center.y - a.center.y,
  };

  for (const axis of axes) {
    const distance = Math.abs(dot(delta, axis));
    const radiusA =
      a.halfLength * Math.abs(dot(a.ux, axis)) +
      a.halfWidth * Math.abs(dot(a.uy, axis));
    const radiusB =
      b.halfLength * Math.abs(dot(b.ux, axis)) +
      b.halfWidth * Math.abs(dot(b.uy, axis));

    if (distance > radiusA + radiusB) {
      return false;
    }
  }

  return true;
}

function isInsideIncidentZone(train: TrainRuntime, route: MeasuredRoute) {
  return isDistanceInsideIncidentZone(route, train.distance);
}

function isDistanceInsideIncidentZone(route: MeasuredRoute, distance: number) {
  if (!route.incident) return false;
  return distance >= route.incident.zoneStart && distance <= route.incident.zoneEnd;
}

function isApproachingIncidentZone(route: MeasuredRoute, distance: number) {
  if (!route.incident) return false;
  return distance >= route.incident.brakeStart && distance < route.incident.zoneStart;
}

function distanceFromIncident(route: MeasuredRoute, distance: number) {
  if (!route.incident) return Infinity;
  return distanceAlongRoute(distance, route.incident.center, route.length);
}

function isNearIncidentBottleneck(
  route: MeasuredRoute,
  distance: number,
  radius = INCIDENT_THROAT_RADIUS,
) {
  return distanceFromIncident(route, distance) <= radius;
}

function areTrainsOnConflictingTracks(
  a: TrainRuntime,
  b: TrainRuntime,
  routeA: MeasuredRoute,
  routeB: MeasuredRoute,
  distanceA: number,
  distanceB: number,
  boxA: Box,
  boxB: Box,
) {
  if (!boxesOverlap(boxA, boxB)) return false;
  if (a.pathId === b.pathId) return true;

  const centerDistance = Math.hypot(
    boxA.center.x - boxB.center.x,
    boxA.center.y - boxB.center.y,
  );

  if (centerDistance <= CROSS_ROUTE_CONFLICT_DISTANCE) return true;
  if (centerDistance > CROSS_ROUTE_CONFLICT_DISTANCE + 8) return false;

  return (
    isNearIncidentBottleneck(routeA, distanceA) ||
    isNearIncidentBottleneck(routeB, distanceB)
  );
}

function chooseYieldingTrain(
  a: TrainRuntime,
  b: TrainRuntime,
  sim: SimulationState,
) {
  const routeA = sim.routes[a.pathId];
  const routeB = sim.routes[b.pathId];

  if (!routeA || !routeB) return a;

  if (a.pathId === b.pathId) {
    const gapAB = wrapDistance(b.distance - a.distance, routeA.length);
    const gapBA = wrapDistance(a.distance - b.distance, routeA.length);
    return gapAB < gapBA ? a : b;
  }

  const aInIncident = isInsideIncidentZone(a, routeA);
  const bInIncident = isInsideIncidentZone(b, routeB);

  if (aInIncident && !bInIncident) return b;
  if (bInIncident && !aInIncident) return a;

  const priority = (train: TrainRuntime, route: MeasuredRoute) => {
    let score = 0;

    if (route.incident) {
      const distanceToIncident = distanceFromIncident(route, train.distance);
      score += 500 - clamp(distanceToIncident, 0, 500);

      if (train.distance > route.incident.center && train.distance < route.incident.zoneEnd + 70) {
        score += 100;
      }
    }

    score += train.speed * 0.5;

    for (let i = 0; i < train.id.length; i += 1) {
      score += train.id.charCodeAt(i) * 0.0001;
    }

    return score;
  };

  return priority(a, routeA) >= priority(b, routeB) ? b : a;
}

function Tree({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-1.2" y="1.6" width="2.4" height="4.5" rx="0.4" fill="#9c7a52" />
      <circle cx="-4.2" cy="0.8" r="4.2" fill="#9ab85a" />
      <circle cx="0" cy="-1.2" r="5.1" fill="#aec96c" />
      <circle cx="4.4" cy="0.8" r="4.2" fill="#84a34c" />
    </g>
  );
}

function Pine({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-0.9" y="3.2" width="1.8" height="3.6" rx="0.4" fill="#8b6a42" />
      <path d="M -5 4 L 0 -5 L 5 4 Z" fill="#4f8c64" />
      <path d="M -4 1 L 0 -7.5 L 4 1 Z" fill="#2f6f52" />
    </g>
  );
}

function Tent({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M -9 6 L 0 -8 L 9 6 Z" fill="#0b7d9b" />
      <path d="M -6 6 L 0 -2.5 L 6 6 Z" fill="#0d5f79" />
    </g>
  );
}

function House({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-7" y="-1" width="14" height="9" rx="1" fill="#fff8f0" stroke="#d9bea8" strokeWidth="1" />
      <path d="M -8 -1 L 0 -7 L 8 -1 Z" fill="#d58a6d" />
    </g>
  );
}

function Shop({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-8" y="-1" width="16" height="11" rx="1" fill="#d9e7f5" stroke="#b4c9dc" strokeWidth="1" />
      <rect x="-8" y="-5" width="16" height="5" fill="#d95f48" />
      <rect x="-6" y="-5" width="12" height="2" fill="#f2c34b" />
      <rect x="-4.5" y="2" width="3" height="5" fill="#7ea4ca" />
      <rect x="1.5" y="2" width="3" height="5" fill="#7ea4ca" />
    </g>
  );
}

function CityBlock({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-14" y="0" width="9" height="20" fill="#c5dcef" stroke="#aac2d8" strokeWidth="1" />
      <rect x="-3" y="-7" width="11" height="27" fill="#d2e6f6" stroke="#aac2d8" strokeWidth="1" />
      <rect x="11" y="2" width="8" height="18" fill="#c5dcef" stroke="#aac2d8" strokeWidth="1" />
    </g>
  );
}

function BackgroundDecoration() {
  const trees = useMemo(() => {
    const items: Array<{ x: number; y: number; s: number }> = [];
    for (let i = 0; i < 420; i += 1) {
      const x = 10 + randomFromSeed(i + 1) * 980;
      const y = 10 + randomFromSeed(i + 77) * 530;
      const s = 0.55 + randomFromSeed(i + 170) * 0.28;

      const inTown = x > 250 && x < 430 && y > 180 && y < 360;
      const onCenterTracks = x > 170 && x < 850 && y > 300 && y < 415;

      if (!inTown && !onCenterTracks) {
        items.push({ x, y, s });
      }
    }
    return items;
  }, []);

  const pines = [
    [125, 238], [139, 238], [154, 238],
    [675, 454], [691, 455], [707, 456], [723, 456],
    [305, 55], [319, 55], [334, 55], [348, 55],
    [910, 162], [922, 162], [934, 162],
  ];

  const tents = [
    [355, 32], [610, 40], [735, 26], [770, 26], [807, 26],
    [615, 118], [763, 118], [880, 120],
    [599, 175], [642, 176], [782, 175],
    [650, 235], [706, 232], [800, 232],
    [646, 390], [680, 390], [712, 391], [744, 392],
    [75, 505],
  ];

  return (
    <>
      {trees.map((tree, index) => (
        <Tree key={index} x={tree.x} y={tree.y} scale={tree.s} />
      ))}

      {pines.map(([x, y], index) => (
        <Pine key={index} x={x} y={y} scale={0.9} />
      ))}

      {tents.map(([x, y], index) => (
        <Tent key={index} x={x} y={y} scale={0.9} />
      ))}

      <CityBlock x={308} y={195} scale={0.85} />
      <CityBlock x={296} y={310} scale={0.82} />
      <CityBlock x={302} y={344} scale={0.8} />
      <CityBlock x={632} y={465} scale={0.9} />

      <House x={253} y={235} scale={0.9} />
      <House x={288} y={236} scale={0.9} />
      <House x={323} y={236} scale={0.9} />
      <House x={242} y={292} scale={0.9} />
      <House x={278} y={322} scale={0.9} />
      <House x={277} y={350} scale={0.9} />

      <Shop x={254} y={260} scale={0.95} />
      <Shop x={289} y={260} scale={0.95} />
      <Shop x={324} y={260} scale={0.95} />
    </>
  );
}

function TrainTrafficController({
  routes,
  trains,
  stage,
}: {
  routes: RouteDef[];
  trains: TrainDef[];
  stage: number;
}) {
  const trainRefs = useRef<Record<string, SVGGElement | null>>({});
  const simRef = useRef<SimulationState | null>(null);
  const stageRef = useRef(stage);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    const measuredRoutes: Record<string, MeasuredRoute> = {};

    routes.forEach((route) => {
      const path = document.getElementById(route.id) as SVGPathElement | null;
      if (!path) return;

      const length = path.getTotalLength();
      const baseSpeed = length / route.duration;

      let incident: IncidentProfile | undefined;

      if (route.affectedByIncident) {
        const center = findNearestLengthOnPath(path, INCIDENT_POINT);
        incident = {
          center,
          brakeStart: clamp(center - INCIDENT_BRAKE_DISTANCE, 0, length),
          zoneStart: clamp(center - INCIDENT_ZONE_RADIUS, 0, length),
          zoneEnd: clamp(center + INCIDENT_ZONE_RADIUS, 0, length),
          holdLine: clamp(center - INCIDENT_ZONE_RADIUS - INCIDENT_HOLD_OFFSET, 0, length),
        };
      }

      measuredRoutes[route.id] = {
        id: route.id,
        path,
        length,
        duration: route.duration,
        baseSpeed,
        affectedByIncident: !!route.affectedByIncident,
        incident,
      };
    });

    const runtimeTrains = trains
      .map((train) => {
        const route = measuredRoutes[train.pathId];
        if (!route) return null;

        const progress =
          (((train.begin % train.duration) + train.duration) % train.duration) /
          train.duration;

        return {
          id: train.id,
          pathId: train.pathId,
          distance: progress * route.length,
          speed: route.baseSpeed,
          targetSpeed: route.baseSpeed,
          color: train.color ?? "#2f80ed",
          length: train.length ?? 18,
          waiting: false,
        };
      })
      .filter(Boolean) as TrainRuntime[];

    simRef.current = {
      routes: measuredRoutes,
      trains: runtimeTrains,
      incidentSeverity: stageRef.current >= 2 ? 0.2 : 0,
      bottleneckSeverity: stageRef.current >= 3 ? 0.35 : 0,
    };

    setReady(true);
  }, [routes, trains]);

  useAnimationFrame((_time, deltaMs) => {
    const sim = simRef.current;
    if (!sim) return;

    const dt = clamp(deltaMs / 1000, 0, 0.05);
    const currentStage = stageRef.current;

    const incidentTarget = currentStage >= 2 ? 1 : 0;
    const bottleneckTarget = currentStage >= 3 ? 1 : 0;

    sim.incidentSeverity +=
      (incidentTarget - sim.incidentSeverity) * (1 - Math.exp(-dt / 1.2));

    sim.bottleneckSeverity +=
      (bottleneckTarget - sim.bottleneckSeverity) * (1 - Math.exp(-dt / 2.8));

    const blockadeActive = currentStage >= 2 || sim.incidentSeverity > 0.35;
    const incidentCapacity = blockadeActive ? 0 : sim.bottleneckSeverity > 0.25 ? 1 : 2;

    const trainsInIncidentZone = sim.trains.filter((train) => {
      const route = sim.routes[train.pathId];
      return route && isInsideIncidentZone(train, route);
    }).length;

    const entryAllowed = new Set<string>();

    if (blockadeActive) {
      const approachingCandidates = sim.trains
        .map((train) => {
          const route = sim.routes[train.pathId];
          const incident = route?.incident;
          if (!route || !incident) return null;

          const approaching = isApproachingIncidentZone(route, train.distance);

          if (!approaching) return null;

          return {
            train,
            distanceToZone: incident.zoneStart - train.distance,
          };
        })
        .filter(Boolean) as Array<{
          train: TrainRuntime;
          distanceToZone: number;
        }>;

      approachingCandidates.sort((a, b) => a.distanceToZone - b.distanceToZone);

      const freeSlots = Math.max(0, incidentCapacity - trainsInIncidentZone);

      approachingCandidates.slice(0, freeSlots).forEach(({ train }) => {
        entryAllowed.add(train.id);
      });
    }

    sim.trains.forEach((train) => {
      const route = sim.routes[train.pathId];
      if (!route) return;

      train.waiting = false;

      let targetSpeed = route.baseSpeed;

      if (route.incident) {
        const incidentDistance = distanceFromIncident(route, train.distance);
        const incidentProximity =
          1 - clamp(incidentDistance / INCIDENT_WARNING_RADIUS, 0, 1);

        if (currentStage >= 2 && incidentProximity > 0) {
          const incidentLimit =
            route.baseSpeed *
            (1 - 0.5 * sim.incidentSeverity * incidentProximity);

          targetSpeed = Math.min(targetSpeed, Math.max(route.baseSpeed * 0.34, incidentLimit));
        }

        const insideZone = isDistanceInsideIncidentZone(route, train.distance);

        if (insideZone && blockadeActive) {
          const zoneLimit =
            route.baseSpeed *
            (1 - 0.95 * Math.max(sim.incidentSeverity, sim.bottleneckSeverity));

          targetSpeed = Math.min(targetSpeed, Math.max(0, zoneLimit));
          train.waiting = true;
        }

        const approachingIncident = isApproachingIncidentZone(route, train.distance);

        if (blockadeActive && approachingIncident) {
          const distanceToZone = route.incident.zoneStart - train.distance;
          const brakingProgress =
            1 -
            clamp(
              distanceToZone /
                Math.max(1, route.incident.zoneStart - route.incident.brakeStart),
              0,
              1,
            );

          const approachLimit =
            route.baseSpeed *
            (1 - 0.78 * Math.max(sim.incidentSeverity, sim.bottleneckSeverity) * brakingProgress);

          targetSpeed = Math.min(targetSpeed, approachLimit);

          const mayEnter = entryAllowed.has(train.id);
          const distanceToHoldLine = route.incident.holdLine - train.distance;

          if (!mayEnter) {
            if (distanceToHoldLine <= 0) {
              targetSpeed = 0;
              train.waiting = true;
            } else {
              const holdLimit =
                route.baseSpeed *
                clamp(distanceToHoldLine / INCIDENT_BRAKE_DISTANCE, 0, 1);

              targetSpeed = Math.min(targetSpeed, holdLimit);

              if (distanceToHoldLine < 40) {
                train.waiting = true;
              }
            }
          }
        }
      }

      train.targetSpeed = Math.max(0, targetSpeed);
    });

    Object.values(sim.routes).forEach((route) => {
      const trainsOnRoute = sim.trains
        .filter((train) => train.pathId === route.id)
        .sort((a, b) => a.distance - b.distance);

      if (trainsOnRoute.length <= 1) return;

      trainsOnRoute.forEach((train, index) => {
        const trainAhead = trainsOnRoute[(index + 1) % trainsOnRoute.length];

        const gap = forwardDistance(train.distance, trainAhead.distance, route.length);
        const safeGap =
          MIN_SAME_ROUTE_GAP + train.length / 2 + trainAhead.length / 2;

        if (gap < safeGap + FOLLOWING_BRAKE_DISTANCE) {
          const freeGap = Math.max(0, gap - safeGap);
          const factor = clamp(freeGap / FOLLOWING_BRAKE_DISTANCE, 0, 1);

          const followLimit =
            trainAhead.speed + route.baseSpeed * factor * 0.65;

          train.targetSpeed = Math.min(train.targetSpeed, followLimit);

          if (gap <= safeGap + 2) {
            train.targetSpeed = 0;
            train.waiting = true;
          }
        }
      });
    });

    for (let i = 0; i < sim.trains.length; i += 1) {
      for (let j = i + 1; j < sim.trains.length; j += 1) {
        const a = sim.trains[i];
        const b = sim.trains[j];

        const routeA = sim.routes[a.pathId];
        const routeB = sim.routes[b.pathId];

        if (!routeA || !routeB) continue;

        const lookAheadSeconds =
          a.pathId === b.pathId ? 0.75 : CROSS_ROUTE_LOOKAHEAD_SECONDS;
        const lookAheadA = wrapDistance(
          a.distance + Math.max(a.speed, a.targetSpeed) * lookAheadSeconds,
          routeA.length,
        );
        const lookAheadB = wrapDistance(
          b.distance + Math.max(b.speed, b.targetSpeed) * lookAheadSeconds,
          routeB.length,
        );

        const boxA = makeTrainBox(routeA, a, lookAheadA, 3);
        const boxB = makeTrainBox(routeB, b, lookAheadB, 3);

        if (
          areTrainsOnConflictingTracks(
            a,
            b,
            routeA,
            routeB,
            lookAheadA,
            lookAheadB,
            boxA,
            boxB,
          )
        ) {
          const loser = chooseYieldingTrain(a, b, sim);
          loser.targetSpeed = Math.min(loser.targetSpeed, 0);
          loser.waiting = true;
        }
      }
    }

    sim.trains.forEach((train) => {
      const route = sim.routes[train.pathId];
      if (!route) return;

      const speedDelta = train.targetSpeed - train.speed;
      const maxSpeedChange =
        speedDelta < 0 ? TRAIN_BRAKING * dt : TRAIN_ACCELERATION * dt;

      if (Math.abs(speedDelta) <= maxSpeedChange) {
        train.speed = train.targetSpeed;
      } else {
        train.speed += Math.sign(speedDelta) * maxSpeedChange;
      }

      const previousDistance = train.distance;
      let nextDistance = wrapDistance(train.distance + train.speed * dt, route.length);

      if (route.incident && blockadeActive) {
        const mayEnter = entryAllowed.has(train.id);
        const blockedSegmentStart = route.incident.holdLine;
        const blockedSegmentEnd = route.incident.zoneEnd;

        const beforeHoldLine =
          previousDistance < blockedSegmentStart &&
          nextDistance >= blockedSegmentStart &&
          nextDistance < blockedSegmentEnd;

        const alreadyInBlockedSegment =
          previousDistance >= blockedSegmentStart &&
          previousDistance < blockedSegmentEnd;

        if (!mayEnter && (beforeHoldLine || alreadyInBlockedSegment)) {
          nextDistance = blockedSegmentStart;
          train.speed = 0;
          train.waiting = true;
        }
      }

      train.distance = nextDistance;
    });

    for (let pass = 0; pass < 8; pass += 1) {
      let changed = false;

      for (let i = 0; i < sim.trains.length; i += 1) {
        for (let j = i + 1; j < sim.trains.length; j += 1) {
          const a = sim.trains[i];
          const b = sim.trains[j];

          const routeA = sim.routes[a.pathId];
          const routeB = sim.routes[b.pathId];

          if (!routeA || !routeB) continue;

          const boxA = makeTrainBox(routeA, a, a.distance, 0);
          const boxB = makeTrainBox(routeB, b, b.distance, 0);

          if (
            !areTrainsOnConflictingTracks(
              a,
              b,
              routeA,
              routeB,
              a.distance,
              b.distance,
              boxA,
              boxB,
            )
          ) {
            continue;
          }

          const loser = chooseYieldingTrain(a, b, sim);
          const loserRoute = sim.routes[loser.pathId];

          if (!loserRoute) continue;

          let resolved = false;

          for (let backoff = 2; backoff <= 140; backoff += 2) {
            const candidateDistance = wrapDistance(
              loser.distance - backoff,
              loserRoute.length,
            );

            const candidateBox = makeTrainBox(
              loserRoute,
              loser,
              candidateDistance,
              0,
            );

            const otherTrain = loser.id === a.id ? b : a;
            const otherRoute = sim.routes[otherTrain.pathId];

            if (!otherRoute) continue;

            const otherBox = makeTrainBox(
              otherRoute,
              otherTrain,
              otherTrain.distance,
              0,
            );

            if (
              !areTrainsOnConflictingTracks(
                loser,
                otherTrain,
                loserRoute,
                otherRoute,
                candidateDistance,
                otherTrain.distance,
                candidateBox,
                otherBox,
              )
            ) {
              loser.distance = candidateDistance;
              loser.speed = Math.min(loser.speed, otherTrain.speed);
              loser.waiting = true;
              resolved = true;
              changed = true;
              break;
            }
          }

          if (!resolved) {
            loser.speed = 0;
            loser.targetSpeed = 0;
            loser.waiting = true;
          }
        }
      }

      if (!changed) break;
    }

    sim.trains.forEach((train) => {
      const route = sim.routes[train.pathId];
      const g = trainRefs.current[train.id];

      if (!route || !g) return;

      const pose = getPose(route, train.distance);
      const flip = Math.abs(pose.angleDeg) > 90 ? -1 : 1;

      g.setAttribute(
        "transform",
        `translate(${pose.x}, ${pose.y}) rotate(${pose.angleDeg}) scale(1, ${flip})`,
      );
      g.setAttribute("data-waiting", train.waiting ? "true" : "false");
    });
  });

  return (
    <g>
      {trains.map((train) => {
        const length = train.length ?? 18;

        return (
          <g
            className="train"
            data-waiting="false"
            key={train.id}
            ref={(node) => {
              trainRefs.current[train.id] = node;
            }}
            style={{
              visibility: ready ? "visible" : "hidden",
              pointerEvents: "none",
            }}
          >
            <circle
              className="train-waiting-indicator"
              cx={length / 2 + 4}
              cy="-8"
              r="3.4"
              fill="#f59e0b"
              stroke="#ffffff"
              strokeWidth="1.1"
            />
            <rect
              className="train-shell"
              x={-length / 2}
              y={-5}
              rx="3"
              ry="3"
              width={length}
              height="10"
              fill={train.color ?? "#2f80ed"}
              stroke="#ffffff"
              strokeWidth="1.4"
            />
            <rect x={-length / 2 + 2} y={-2.3} width="3" height="2.2" rx="0.6" fill="#d7f0ff" />
            <rect x={-length / 2 + 6} y={-2.3} width="3" height="2.2" rx="0.6" fill="#d7f0ff" />
            <rect x={-length / 2 + 10} y={-2.3} width="3" height="2.2" rx="0.6" fill="#d7f0ff" />
            <rect x={-length / 2 + 14} y={-2.3} width="2" height="2.2" rx="0.6" fill="#d7f0ff" />
          </g>
        );
      })}
    </g>
  );
}

export function TrainTrackMap({ stage = 1 }: { stage?: number }) {
  const routes: RouteDef[] = useMemo(
    () => [
      {
        id: "r-bypass-top",
        d: "M -20 40 H 600 C 750 40, 800 100, 1020 100",
        duration: 24,
        begin: 2,
      },
      {
        id: "r-basel-zurich-1",
        d: "M -20 100 H 160 C 280 100, 300 334, 380 334 H 470 C 600 334, 700 415, 830 415 H 1020",
        duration: 32,
        begin: 0,
        affectedByIncident: true,
      },
      {
        id: "r-basel-zurich-2",
        d: "M 1020 435 H 830 C 680 435, 580 354, 470 354 H 380 C 280 354, 260 120, 160 120 H -20",
        duration: 32,
        begin: 0,
        affectedByIncident: true,
      },
      {
        id: "r-basel-siding",
        d: "M 60 100 C 80 80, 100 80, 130 80 H 170 C 200 80, 220 100, 240 100",
        duration: 10,
        begin: 0,
        affectedByIncident: true,
      },
      {
        id: "r-olten-siding",
        d: "M 350 334 C 380 314, 390 314, 425 314 C 460 314, 470 334, 500 334",
        duration: 15,
        begin: 0,
      },
      {
        id: "r-cross-1",
        d: "M -20 480 C 200 480, 250 374, 380 374 H 470 C 600 374, 700 250, 1020 250",
        duration: 28,
        begin: 4,
      },
      {
        id: "r-zurich-siding",
        d: "M 780 415 C 810 395, 830 395, 860 395 H 900 C 930 395, 950 415, 980 415",
        duration: 12,
        begin: 0,
      },
    ],
    [],
  );

  const trains: TrainDef[] = useMemo(
    () => [
      { id: "train-bypass-1", pathId: "r-bypass-top", duration: 24, begin: 2, color: "#f03f95", length: 18 },
      { id: "train-bypass-2", pathId: "r-bypass-top", duration: 24, begin: 14, color: "#6c5ce7", length: 18 },

      { id: "train-east-1", pathId: "r-basel-zurich-1", duration: 32, begin: 4, color: "#9b2cff", length: 18 },
      { id: "train-east-2", pathId: "r-basel-zurich-1", duration: 32, begin: 10, color: "#1d6fff", length: 18 },
      { id: "train-east-3", pathId: "r-basel-zurich-1", duration: 32, begin: 23, color: "#1373ff", length: 18 },

      { id: "train-west-1", pathId: "r-basel-zurich-2", duration: 32, begin: 7, color: "#2f80ed", length: 20 },
      { id: "train-west-2", pathId: "r-basel-zurich-2", duration: 32, begin: 15, color: "#00a67d", length: 18 },
      { id: "train-west-3", pathId: "r-basel-zurich-2", duration: 32, begin: 27, color: "#e67e22", length: 16 },

      { id: "train-cross-1", pathId: "r-cross-1", duration: 28, begin: 25, color: "#e84393", length: 18 },
      { id: "train-cross-2", pathId: "r-cross-1", duration: 28, begin: 2, color: "#00cec9", length: 18 },
      { id: "train-cross-3", pathId: "r-cross-1", duration: 28, begin: 8, color: "#00b894", length: 18 },
      { id: "train-olten-1", pathId: "r-olten-siding", duration: 15, begin: 12, color: "#ffb703", length: 16 },
      { id: "train-olten-2", pathId: "r-olten-siding", duration: 15, begin: 3, color: "#fb8500", length: 16 },
      { id: "train-zurich-1", pathId: "r-zurich-siding", duration: 12, begin: 2, color: "#7c3aed", length: 16 },
      { id: "train-zurich-2", pathId: "r-zurich-siding", duration: 12, begin: 8, color: "#0284c7", length: 16 },
    ],
    [],
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#fbf5e6]">
      <div className="absolute inset-0 overflow-auto overscroll-contain bg-[#fbf5e6] touch-auto sm:overflow-hidden">
        <svg
          className="block h-[880px] w-[1540px] max-w-none sm:absolute sm:inset-0 sm:h-full sm:w-full"
          viewBox={MAP_VIEW_BOX}
          preserveAspectRatio={MAP_ASPECT_RATIO}
        >
        <defs>
          <style>
            {`
              .train .train-waiting-indicator {
                opacity: 0;
                transition: opacity 180ms ease;
              }

              .train .train-shell {
                transition: stroke 180ms ease, stroke-width 180ms ease;
              }

              .train[data-waiting="true"] .train-waiting-indicator {
                opacity: 1;
                animation: trainWaitingPulse 1.1s ease-in-out infinite;
              }

              .train[data-waiting="true"] .train-shell {
                stroke: #f59e0b;
                stroke-width: 2;
              }

              @keyframes trainWaitingPulse {
                0%, 100% { opacity: 0.45; }
                50% { opacity: 1; }
              }
            `}
          </style>
        </defs>
        <rect x="-60" y="-50" width="1120" height="640" fill="#fbf5e6" />
        <g opacity="0.14">
          {Array.from({ length: 76 }).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={-60 + i * 15}
              y1="-50"
              x2={-60 + i * 15}
              y2="590"
              stroke="#c8c0a8"
              strokeWidth="0.8"
            />
          ))}
          {Array.from({ length: 44 }).map((_, i) => (
            <line
              key={`h-${i}`}
              x1="-60"
              y1={-50 + i * 15}
              x2="1060"
              y2={-50 + i * 15}
              stroke="#c8c0a8"
              strokeWidth="0.8"
            />
          ))}
        </g>

        <BackgroundDecoration />

        {/* Track Base Layer */}
        <g>
          {routes.map((route) => (
            <path key={`base-${route.id}`} id={route.id} d={route.d} fill="none" stroke="#cbc7c7" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </g>

        {/* Track Fill Layer */}
        <g>
          {routes.map((route) => (
            <path key={`inner-${route.id}`} d={route.d} fill="none" stroke="#efefef" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </g>

        {/* Track Sleepers (Ties) Layer */}
        <g>
          {routes.map((route) => (
            <path key={`sleepers-${route.id}`} d={route.d} fill="none" stroke="#9e9e9e" strokeWidth="8" strokeDasharray="1.5 6" strokeLinecap="butt" />
          ))}
        </g>

        {/* Decorative Tracks (Old style) */}
        <g opacity="0.8">
          <path d="M 0 38 H 158" fill="none" stroke="#8d8d8d" strokeWidth="1.1" />
        </g>

        <TrainTrafficController routes={routes} trains={trains} stage={stage} />

        {stage >= 2 && (
          <g transform="translate(140, 120)">
            <rect
              x={-24 / 2}
              y={-7}
              rx="3.5"
              ry="3.5"
              width={24}
              height={14}
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <rect x={-24 / 2 + 2} y={-3.5} width="4" height="3" rx="0.8" fill="#fecaca" />
            <rect x={-24 / 2 + 7.5} y={-3.5} width="4" height="3" rx="0.8" fill="#fecaca" />
            <rect x={-24 / 2 + 13} y={-3.5} width="4" height="3" rx="0.8" fill="#fecaca" />
            <rect x={-24 / 2 + 18} y={-3.5} width="3" height="3" rx="0.8" fill="#fecaca" />
          </g>
        )}

        {stage >= 3 && (
          <g transform="translate(140, 120)">
            <circle cx="0" cy="0" r="60" fill="#ef4444" opacity="0.3" className="animate-pulse" />
            <circle cx="0" cy="0" r="45" fill="none" stroke="#ef4444" strokeWidth="3" strokeDasharray="6 6" />
          </g>
        )}

        <g style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.4))", pointerEvents: "none" }}>
          <g transform="translate(140, 110)">
            <rect x="-40" y="-30" width="80" height="24" rx="4" fill="white" opacity="0.9" />
            <circle cx="0" cy="0" r="7" fill="#fff" stroke="#1e293b" strokeWidth="3" />
            <circle cx="0" cy="0" r="2.5" fill="#1e293b" />
            <text x="0" y="-13" textAnchor="middle" fill="#0f172a" fontWeight="800" fontSize="14" letterSpacing="1.5">BASEL</text>
          </g>

          <g transform="translate(425, 302)">
            <rect x="-42" y="-30" width="84" height="24" rx="4" fill="white" opacity="0.9" />
            <circle cx="0" cy="0" r="7" fill="#fff" stroke="#1e293b" strokeWidth="3" />
            <circle cx="0" cy="0" r="2.5" fill="#1e293b" />
            <text x="0" y="-13" textAnchor="middle" fill="#0f172a" fontWeight="800" fontSize="14" letterSpacing="1.5">OLTEN</text>
          </g>

          <g transform="translate(850, 383)">
            <rect x="-46" y="-30" width="92" height="24" rx="4" fill="white" opacity="0.9" />
            <circle cx="0" cy="0" r="7" fill="#fff" stroke="#1e293b" strokeWidth="3" />
            <circle cx="0" cy="0" r="2.5" fill="#1e293b" />
            <text x="0" y="-13" textAnchor="middle" fill="#0f172a" fontWeight="800" fontSize="14" letterSpacing="1.5">ZÜRICH</text>
          </g>
        </g>
      </svg>
      </div>
    </div>
  );
}
