import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

import { optionsData, OptionKey } from "../data/options";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

const recommendedOption: OptionKey = "C";
const optionOrder: OptionKey[] = ["C", "A", "B"];

export function ImpactAI() {
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (!selectedOption) return;

    sessionStorage.setItem("originalChoice", selectedOption);
    navigate("/consequence", { state: { option: selectedOption } });
  };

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

          <p className="text-sm leading-relaxed text-slate-800">
            <span className="font-semibold text-slate-900">
              Als Bahndisponent:in{" "}
            </span>
            erhältst du nun einen KI-Vorschlag für die Situation mit der Türe,
            die sich bei Zug IC 815 im Sektor Basel nicht mehr schliessen lässt.
            Bitte wähle eine der berechneten Lösungsstrategien.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex w-full justify-center"
        >
          <div className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xl backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Bot className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  KI-Assistent
                </h2>
                <p className="text-sm text-slate-500">Analyse abgeschlossen</p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-slate-700">
                Wähle eine mögliche Handlung aus. Die KI-Empfehlung steht
                zuoberst.
              </p>

              <div className="relative z-50">
                <button
                  onClick={() => setDropdownOpen((open) => !open)}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white p-3 text-left text-slate-800 transition-colors hover:bg-slate-50"
                >
                  <span className="font-medium">
                    {selectedOption
                      ? optionsData[selectedOption].label
                      : "Strategie auswählen - KI-Empfehlung zuerst..."}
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
                      {optionOrder.map((key) => {
                        const option = optionsData[key];
                        const isRecommended = key === recommendedOption;
                        const isSelected = selectedOption === key;

                        return (
                          <button
                            key={key}
                            onClick={() => {
                              setSelectedOption(key);
                              setDropdownOpen(false);
                            }}
                            className={cn(
                              "flex w-full items-center justify-between gap-3 p-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900",
                              isRecommended && "bg-blue-50 hover:bg-blue-50"
                            )}
                          >
                            <div className="flex flex-col gap-1">
                              {isRecommended && (
                                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-blue-600">
                                  <Sparkles className="h-3.5 w-3.5" />
                                  KI-Empfehlung
                                </span>
                              )}
                              <span>{option.label}</span>
                              <span className="text-xs leading-relaxed text-slate-500">
                                {option.summary}
                              </span>
                            </div>

                            {isSelected && (
                              <Check className="h-4 w-4 shrink-0 text-blue-600" />
                            )}
                          </button>
                        );
                      })}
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
                Lösung anwenden
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
