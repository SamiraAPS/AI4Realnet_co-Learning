import { useState } from "react";
import { ArrowRight, Clock, Network, Train } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ActionMetrics } from "../data/options";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export type RadarComparisonProps = {
  chosenMetrics: ActionMetrics;
  alternativeMetrics: ActionMetrics;
};

type RadarMetricKey = "connections" | "delay" | "affected";
type RadarDatum = {
  dimension: string;
  chosen: number;
  alternative: number;
  chosenRaw: string;
  alternativeRaw: string;
};

const metricComparison = [
  {
    key: "connections" as RadarMetricKey,
    label: "Anschlüsse",
    description: "Anteil der Anschlüsse, die noch erreicht werden",
    icon: Network,
    unit: "%",
    higherIsBetter: true,
    format: (value: number) => `${value}%`,
  },
  {
    key: "delay" as RadarMetricKey,
    label: "Ø Zusatzverspätung",
    description: "Durchschnittliche zusätzliche Verspätung pro betroffenem Zug",
    icon: Clock,
    unit: " Min",
    higherIsBetter: false,
    format: (value: number) => `${value} Min`,
  },
  {
    key: "affected" as RadarMetricKey,
    label: "Betroffene Züge",
    description:
      "Anzahl der Züge, die durch die Handlung warten, neu eingeordnet werden oder Folgeprobleme erhalten",
    icon: Train,
    unit: "",
    higherIsBetter: false,
    format: (value: number) => value.toString(),
  },
];

type RadarSeriesKey = "chosen" | "alternative";

type ChartPoint = {
  x: number;
  y: number;
};

type TooltipState = {
  data: RadarDatum;
  point: ChartPoint;
  series: RadarSeriesKey;
};

type AxisLabelLine = {
  text: string;
  muted?: boolean;
};

const chartWidth = 440;
const chartHeight = 285;
const chartCenter = { x: 220, y: 142 };
const chartRadius = 90;
const axisAngles = [-90, 30, 150];
const gridValues = [25, 50, 75, 100];

function getPoint(axisIndex: number, value: number): ChartPoint {
  const angle = (axisAngles[axisIndex] * Math.PI) / 180;
  const distance = chartRadius * (clampScore(value) / 100);

  return {
    x: chartCenter.x + Math.cos(angle) * distance,
    y: chartCenter.y + Math.sin(angle) * distance,
  };
}

function pointsToString(points: ChartPoint[]) {
  return points.map((point) => `${point.x},${point.y}`).join(" ");
}

function getSeriesPoints(data: RadarDatum[], key: RadarSeriesKey) {
  return data.map((item, index) => getPoint(index, item[key]));
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

const normalizeLowDelay = (delay: number) =>
  clampScore(100 - (delay / 30) * 100);

const normalizeFewAffected = (affected: number) =>
  clampScore(100 - (affected / 20) * 100);

function formatDelta(value: number, unit: string) {
  if (value === 0) return `±0${unit}`;
  return `${value > 0 ? "+" : ""}${value}${unit}`;
}

function CustomRadarChart({ data }: { data: RadarDatum[] }) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const chosenPoints = getSeriesPoints(data, "chosen");
  const alternativePoints = getSeriesPoints(data, "alternative");
  const labelPositions = [
    {
      x: chartCenter.x,
      y: 8,
      anchor: "middle" as const,
      lines: [
        { text: "Anschlüsse" },
        { text: "(Anteil der Anschlüsse,", muted: true },
        { text: "die noch erreicht werden)", muted: true },
      ],
    },
    {
      x: 326,
      y: 204,
      anchor: "start" as const,
      lines: [
        { text: "Geringe" },
        { text: "Zusatzverspätung" },
        { text: "(durchschnittliche zusätzliche", muted: true },
        { text: "Verspätung pro betroffenem Zug)", muted: true },
      ],
    },
    {
      x: 114,
      y: 204,
      anchor: "end" as const,
      lines: [
        { text: "Wenige betroffene" },
        { text: "Züge" },
        { text: "(Anzahl der Züge, die durch", muted: true },
        { text: "die Handlung warten, neu", muted: true },
        { text: "eingeordnet werden oder", muted: true },
        { text: "Folgeprobleme erhalten)", muted: true },
      ],
    },
  ] satisfies Array<{
    x: number;
    y: number;
    anchor: "start" | "middle" | "end";
    lines: AxisLabelLine[];
  }>;

  const renderSeriesDots = (
    key: RadarSeriesKey,
    points: ChartPoint[],
    color: string
  ) =>
    points.map((point, index) => (
      <circle
        key={`${key}-${data[index].dimension}`}
        cx={point.x}
        cy={point.y}
        r="4"
        fill={color}
        stroke="#ffffff"
        strokeWidth="1.5"
        onMouseEnter={() =>
          setTooltip({
            data: data[index],
            point,
            series: key,
          })
        }
        onMouseLeave={() => setTooltip(null)}
      />
    ));

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="h-[19rem] w-full md:h-[20rem]"
        role="img"
        aria-label="Radarvergleich zwischen deiner Handlung und der alternativen Handlung; die äusserste Linie markiert das Optimum"
      >
        {gridValues.map((value) => (
          <polygon
            key={value}
            points={pointsToString(data.map((_, index) => getPoint(index, value)))}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />
        ))}

        {data.map((item, index) => {
          const outerPoint = getPoint(index, 100);
          const label = labelPositions[index];

          return (
            <g key={item.dimension}>
              <line
                x1={chartCenter.x}
                y1={chartCenter.y}
                x2={outerPoint.x}
                y2={outerPoint.y}
                stroke="#cbd5e1"
                strokeWidth="0.8"
              />
              <text
                x={label.x}
                y={label.y}
                textAnchor={label.anchor}
              >
                {label.lines.map((line, lineIndex) => (
                  <tspan
                    key={line.text}
                    x={label.x}
                    dy={lineIndex === 0 ? 0 : line.muted ? 12 : 16}
                    fill={line.muted ? "#64748b" : "#334155"}
                    fontSize={line.muted ? "9" : "12"}
                    fontWeight={line.muted ? "500" : "650"}
                  >
                    {line.text}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}

        <polygon
          points={pointsToString(chosenPoints)}
          fill="#2563eb"
          fillOpacity="0.14"
          stroke="#2563eb"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points={pointsToString(alternativePoints)}
          fill="#f59e0b"
          fillOpacity="0.14"
          stroke="#f59e0b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <g aria-hidden="true">
          <line
            x1="254"
            y1="112"
            x2="292"
            y2="93"
            stroke="#475569"
            strokeWidth="1.2"
          />
          <rect
            x="294"
            y="80"
            width="146"
            height="24"
            rx="8"
            fill="#ffffff"
            fillOpacity="0.95"
            stroke="#94a3b8"
            strokeWidth="0.8"
          />
          <text
            x="367"
            y="96"
            textAnchor="middle"
            fill="#334155"
            fontSize="10"
            fontWeight="750"
          >
            je weiter aussen, desto besser
          </text>
        </g>

        {renderSeriesDots("chosen", chosenPoints, "#2563eb")}
        {renderSeriesDots("alternative", alternativePoints, "#f59e0b")}
      </svg>

      <div className="mt-1 flex flex-wrap items-center justify-center gap-5 text-sm font-medium">
        <div className="flex items-center gap-2 text-blue-700">
          <span className="h-3 w-3 rounded-sm bg-blue-600" />
          Deine Handlung
        </div>
        <div className="flex items-center gap-2 text-[#f59e0b]">
          <span className="h-3 w-3 rounded-sm bg-amber-500" />
          Alternative Handlung
        </div>
      </div>

      {tooltip && (
        <div
          className="pointer-events-none absolute z-20 rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-xl"
          style={{
            left: `${(tooltip.point.x / chartWidth) * 100}%`,
            top: `${(tooltip.point.y / chartHeight) * 100}%`,
            transform: "translate(0.75rem, -50%)",
          }}
        >
          <div className="font-bold text-slate-900">{tooltip.data.dimension}</div>
          <div
            className={cn(
              "mt-1 font-semibold",
              tooltip.series === "chosen" ? "text-blue-700" : "text-[#f59e0b]"
            )}
          >
            {tooltip.series === "chosen"
              ? `Deine Handlung: ${tooltip.data.chosenRaw}`
              : `Alternative: ${tooltip.data.alternativeRaw}`}
          </div>
        </div>
      )}
    </div>
  );
}

export function RadarComparison({
  chosenMetrics,
  alternativeMetrics,
}: RadarComparisonProps) {
  const radarData: RadarDatum[] = [
    {
      dimension: "Anschlüsse",
      chosen: clampScore(chosenMetrics.connections),
      alternative: clampScore(alternativeMetrics.connections),
      chosenRaw: `${chosenMetrics.connections}%`,
      alternativeRaw: `${alternativeMetrics.connections}%`,
    },
    {
      dimension: "Geringe Zusatzverspätung",
      chosen: normalizeLowDelay(chosenMetrics.delay),
      alternative: normalizeLowDelay(alternativeMetrics.delay),
      chosenRaw: `${chosenMetrics.delay} Min`,
      alternativeRaw: `${alternativeMetrics.delay} Min`,
    },
    {
      dimension: "Wenige betroffene Züge",
      chosen: normalizeFewAffected(chosenMetrics.affected),
      alternative: normalizeFewAffected(alternativeMetrics.affected),
      chosenRaw: chosenMetrics.affected.toString(),
      alternativeRaw: alternativeMetrics.affected.toString(),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5">
        <CustomRadarChart data={radarData} />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {metricComparison.map((metric) => {
          const Icon = metric.icon;
          const chosenValue = chosenMetrics[metric.key];
          const alternativeValue = alternativeMetrics[metric.key];
          const delta = alternativeValue - chosenValue;

          return (
            <div
              key={metric.key}
              className="rounded-2xl border border-[#ead9c6] bg-[#fbf6ef] p-3 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-[#a9825d]" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  {metric.label}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {metric.description}
              </p>

              <div className="mt-2 flex flex-wrap items-baseline gap-2">
                <span className="text-xl font-extrabold text-blue-700">
                  {metric.format(chosenValue)}
                </span>
                <ArrowRight className="h-4 w-4 text-slate-950" />
                <span className="text-xl font-extrabold text-[#f59e0b]">
                  {metric.format(alternativeValue)}
                </span>
              </div>

              <div className="mt-1 text-sm font-extrabold text-slate-500">
                {formatDelta(delta, metric.unit)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
