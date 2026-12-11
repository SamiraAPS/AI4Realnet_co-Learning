import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  ArrowRight,
  ChevronDown,
  Check,
  Train,
  Clock,
  Network,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

import { optionsData, OptionKey } from "../data/options";

type GoalKey = "connections" | "delay" | "affected";

const goalLabels: Record<GoalKey, string> = {
  connections: "Anschlüsse halten",
  delay: "Verspätung reduzieren",
  affected: "Folgeprobleme begrenzen",
};

export function ImpactAI() {
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const dispatcherGoal =
    (sessionStorage.getItem("dispatcherGoal") as GoalKey | null) || "connections";

  const sortedOptions = useMemo(() => {
    const keys = Object.keys(optionsData) as OptionKey[];

    return [...keys].sort((a, b) => {
      const aImpact = optionsData[a].expectedImpact;
      const bImpact = optionsData[b].expectedImpact;

      if (dispatcherGoal === "connections") {
        return bImpact.connections - aImpact.connections;
      }

      if (dispatcherGoal === "delay") {
        return aImpact.delay - bImpact.delay;
      }

      return aImpact.affected - bImpact.affected;
    });
  }, [dispatcherGoal]);

  const handleContinue = () => {
    if (selectedOption) {
      sessionStorage.setItem("originalChoice", selectedOption);
      navigate("/consequence", { state: { option: selectedOption } });
    }
  };

  const currentImpact = selectedOption
    ? optionsData[selectedOption].expectedImpact
    : { connections: 0, delay: 0, affected: 0 };

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-slate-50 p-4 w-full md:p-5">
      <div className="flex w-full max-w-6xl flex-col gap-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative w-full rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3 text-left shadow-lg backdrop-blur-md z-40 md:p-4"
        >
          <div className="mb-1.5 flex items-center gap-2 text-indigo-700">
            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-200 text-xs font-bold font-serif italic">
              i
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">
              Hinweis
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-800"> <span className="font-semibold text-slate-900">Als Bahndisponent:in </span>prüfst du nun die KI-Prognose dazu, welche Auswirkungen die möglichen Handlungsoptionen auf Anschlüsse, durchschnittliche Zusatzverspätung und Züge mit Folgeproblemen haben könnten.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xl backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Bot className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  KI-Assistent
                </h2>
                <p className="text-sm text-slate-500">Prognose vorbereitet</p>
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
              <p className="text-sm text-slate-700 leading-relaxed">Du hast diesen Schwerpunkt gesetzt: <span className="font-semibold text-slate-900">{goalLabels[dispatcherGoal]}</span></p>

              
            </div>

            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-slate-700">Wähle eine Handlungsoption aus. Danach siehst du, welche Auswirkungen die KI vor der Entscheidung für diese Handlung prognostiziert.</p>

              <div className="relative z-50">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white p-3 text-left text-slate-800 transition-colors hover:bg-slate-50"
                >
                  <span className="font-medium">
                    {selectedOption
                      ? optionsData[selectedOption].label
                      : "Handlungsoption auswählen – nach deinem Schwerpunkt sortiert..."}
                  </span>

                  <ChevronDown
                    className={cn(
                      "h-5 w-5 transition-transform",
                      dropdownOpen && "rotate-180"
                    )}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xl"
                    >
                      {sortedOptions.map((key, index) => (
                        <button
                          key={key}
                          onClick={() => {
                            setSelectedOption(key);
                            setDropdownOpen(false);
                          }}
                          className="flex w-full items-center justify-between p-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                        >
                          <div className="flex flex-col">
                            <span>{optionsData[key].label}</span>
                          </div>

                          {selectedOption === key && (
                            <Check className="h-4 w-4 text-blue-600" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-auto pt-1">
              <button
                disabled={!selectedOption}
                onClick={handleContinue}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white transition-all hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                Handlungsoption wählen
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xl backdrop-blur-sm">
            <h3 className="text-lg font-bold tracking-wide text-slate-800 uppercase">
              KI-Prognose der Auswirkungen
            </h3>

            <p className="text-sm text-slate-500">
              Wähle links eine Handlungsoption aus und prüfe auf der rechten Seite, welche Auswirkungen die KI vor der Entscheidung dafür erwartet. Du kannst die Optionen wechseln und die Prognosen direkt vergleichen.
            </p>

            <div className="mt-1 flex flex-col gap-3">
              <div
                className="space-y-2 rounded-xl border border-slate-900 bg-white p-2.5 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Network className="h-5 w-5 text-slate-900" />
                    <span className="font-medium">Anschlüsse</span>

                    {dispatcherGoal === "connections" && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        Dein Schwerpunkt
                      </span>
                    )}
                  </div>

                  <span className="font-mono font-bold text-blue-700">
                    {currentImpact.connections}%
                  </span>
                </div>
                <p className="pl-7 text-xs leading-relaxed text-slate-500">
                  Anteil der Anschlüsse, die noch erreicht werden.
                </p>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${currentImpact.connections}%` }}
                    transition={{ type: "spring", bounce: 0, duration: 1 }}
                    className="h-full bg-blue-600"
                  />
                </div>
              </div>

              <div
                className="space-y-2 rounded-xl border border-slate-900 bg-white p-2.5 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Clock className="h-5 w-5 text-slate-900" />
                    <span className="font-medium">Ø Zusatzverspätung</span>

                    {dispatcherGoal === "delay" && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        Dein Schwerpunkt
                      </span>
                    )}
                  </div>

                  <span className="font-mono font-bold text-blue-700">
                    {currentImpact.delay} Min
                  </span>
                </div>
                <p className="pl-7 text-xs leading-relaxed text-slate-500">
                  Durchschnittliche zusätzliche Verspätung pro betroffenem Zug.
                </p>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(
                        (currentImpact.delay / 30) * 100,
                        100
                      )}%`,
                    }}
                    transition={{ type: "spring", bounce: 0, duration: 1 }}
                    className="h-full bg-blue-600"
                  />
                </div>
              </div>

              <div
                className="space-y-2 rounded-xl border border-slate-900 bg-white p-2.5 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Train className="h-5 w-5 text-slate-900" />
                    <span className="font-medium">Züge mit Folgeproblemen</span>

                    {dispatcherGoal === "affected" && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        Dein Schwerpunkt
                      </span>
                    )}
                  </div>

                  <span className="font-mono font-bold text-blue-700">
                    {currentImpact.affected}
                  </span>
                </div>
                <p className="pl-7 text-xs leading-relaxed text-slate-500">
                  Anzahl der Züge, die durch die Handlung warten, neu eingeordnet
                  werden oder Folgeprobleme erhalten.
                </p>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(
                        (currentImpact.affected / 20) * 100,
                        100
                      )}%`,
                    }}
                    transition={{ type: "spring", bounce: 0, duration: 1 }}
                    className="h-full bg-blue-600"
                  />
                </div>
              </div>
            </div>

            {!selectedOption && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/60 backdrop-blur-sm">
                <span className="font-medium text-slate-700 text-center px-8">
                  Bitte wähle eine Handlungsoption aus, um die KI-Prognose der Auswirkungen zu sehen.
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
