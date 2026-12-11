import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { TrainTrackMap } from "./TrainTrackMap";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Cloud,
  CloudSnow,
  Route,
} from "lucide-react";

const WEATHER_WARNING_MS = 25000;
const BOTTLENECK_DETECTION_MS = 33000;
const AI_ASSISTANT_AVAILABLE_MS = 37000;
const WEATHER_WARNING_POPUP_MS = 12000;
const NOTIFICATION_DOCK_CLASS =
  "pointer-events-none absolute inset-x-0 bottom-40 z-[60] flex justify-center px-4";

function PilotDashboard({ stage }: { stage: number }) {
  const warningActive = stage >= 2;
  const bottleneckActive = stage >= 3;
  const systemState = bottleneckActive
    ? {
        label: "STÖRUNG",
        text: "text-red-600",
        dot: "bg-red-500",
      }
    : {
        label: "NORMALBETRIEB",
        text: "text-emerald-600",
        dot: "bg-emerald-500",
      };
  const weatherState = warningActive
    ? {
        label: "Schnee",
        region: "Region Olten",
        icon: CloudSnow,
      }
    : {
        label: "Bewölkt",
        region: "Sektor Basel",
        icon: Cloud,
      };
  const WeatherIcon = weatherState.icon;
  const dashboardItems = [
    {
      icon: Route,
      label: "Streckennetz",
      value: bottleneckActive ? "Engpass Olten" : "Normal",
      dot: bottleneckActive ? "bg-red-500" : "bg-emerald-500",
      text: bottleneckActive ? "text-red-600" : "text-emerald-600",
    },
    ...(warningActive
      ? [
          {
            icon: CloudSnow,
            label: "Wetterwarnung",
            value: "Starker Schneefall in Olten erhöht das Engpassrisiko.",
            dot: "bg-amber-500",
            text: "text-amber-600",
          },
        ]
      : []),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute inset-x-3 bottom-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-6xl overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white/95 p-2 text-left shadow-2xl shadow-slate-900/10 backdrop-blur-xl md:inset-x-6 md:bottom-5 md:p-3"
    >
      <div className="space-y-2">
        <section className="grid shrink-0 gap-2 rounded-2xl border border-slate-100 bg-white px-3 py-1.5 shadow-sm md:grid-cols-[1.15fr_0.9fr_auto_auto] md:items-center md:px-4">
          <div className="min-w-0">
            <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Sektor
            </div>
            <div className="text-base font-extrabold uppercase tracking-wide text-slate-950 md:text-lg">
              Sektor Basel
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold">
              <AlertCircle className={`h-4 w-4 ${systemState.text}`} />
              <span className={systemState.text}>
                Systemzustand: {systemState.label}
              </span>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2 border-t border-slate-100 pt-2 md:border-l md:border-t-0 md:pl-4 md:pt-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <WeatherIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-slate-950">
                {weatherState.label}
              </div>
              <div className="text-xs font-medium text-slate-500">
                {weatherState.region}
              </div>
            </div>
          </div>

          <div className="min-w-0 border-t border-slate-100 pt-2 md:border-l md:border-t-0 md:pl-4 md:pt-0">
            <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Zeit
            </div>
            <div className="font-mono text-base font-extrabold text-blue-600 md:text-lg">
              07:04
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Datum
            </div>
            <div className="font-mono text-base font-extrabold text-slate-950 md:text-lg">
              04.04.2026
            </div>
          </div>
        </section>

        <section className="grid shrink-0 gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm md:grid-cols-[0.85fr_1.65fr] md:items-center">
          {dashboardItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className={`flex min-w-0 items-center gap-3 ${
                  index === 0 ? "md:border-r md:border-slate-200 md:pr-4" : ""
                }`}
              >
                <div className={`h-3 w-3 shrink-0 rounded-full ${item.dot}`} />
                <Icon className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="min-w-0 text-xs">
                  <span className="font-bold text-slate-800">{item.label}: </span>
                  <span className={`font-bold ${item.text}`}>{item.value}</span>
                </div>
              </div>
            );
          })}

          {!warningActive && (
            <div
              aria-hidden="true"
              className="hidden min-h-6 md:block"
            />
          )}
        </section>
      </div>
    </motion.div>
  );
}

function WeatherWarningPopup({
  stage,
}: {
  stage: number;
}) {
  const [visible, setVisible] = useState(false);
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (stage < 2 || hasShownRef.current) return;

    hasShownRef.current = true;
    setVisible(true);

    const timeout = setTimeout(() => {
      setVisible(false);
    }, WEATHER_WARNING_POPUP_MS);

    return () => clearTimeout(timeout);
  }, [stage]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 90 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 90 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className={NOTIFICATION_DOCK_CLASS}
          role="alert"
          aria-labelledby="weather-warning-title"
        >
          <section className="pointer-events-auto w-full max-w-lg overflow-hidden rounded-2xl border border-amber-300 bg-white/95 text-left shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
            <div className="flex items-start gap-3 px-4 py-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <CloudSnow className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-700">
                  Wetterwarnung
                </div>
                <h2
                  id="weather-warning-title"
                  className="text-base font-black text-slate-950"
                >
                  Starker Schneefall in Olten
                </h2>
                <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-700">
                  Erhöhtes Engpassrisiko im Streckennetz.
                </p>
              </div>
            </div>
          </section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AIAssistantPrompt({
  stage,
  onInteract,
}: {
  stage: number;
  onInteract: () => void;
}) {
  const aiAvailable = stage >= 4;

  if (!aiAvailable) return null;

  return (
    <div className={NOTIFICATION_DOCK_CLASS}>
      <motion.section
        initial={{ opacity: 0, y: 90 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="pointer-events-auto w-full max-w-lg rounded-2xl border border-blue-200 bg-white/95 p-3 text-left shadow-2xl shadow-slate-950/20 backdrop-blur-xl"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Bot className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-blue-700">
              KI-Assistent verfügbar
            </div>
          </div>
        </div>

        <button
          onClick={onInteract}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-500 active:scale-95"
        >
          KI starten
          <ArrowRight className="h-4 w-4" />
        </button>
      </motion.section>
    </div>
  );
}

export function ImpactSimulation() {
  const [stage, setStage] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const t1 = setTimeout(() => setStage(2), WEATHER_WARNING_MS);
    const t2 = setTimeout(() => setStage(3), BOTTLENECK_DETECTION_MS);
    const t3 = setTimeout(() => setStage(4), AI_ASSISTANT_AVAILABLE_MS);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-50 font-sans">
      <PilotDashboard stage={stage} />
      <WeatherWarningPopup stage={stage} />
      <AIAssistantPrompt stage={stage} onInteract={() => navigate("/goal-selection")} />

      {/* Map Content */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <TrainTrackMap stage={stage} />
      </div>

    </div>
  );
}
