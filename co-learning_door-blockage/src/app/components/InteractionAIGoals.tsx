import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Bot, ArrowRight } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

type GoalKey = "connections" | "delay" | "affected";

const goalOptions: {
  key: GoalKey;
  label: string;
  description: string;
}[] = [
  {
    key: "connections",
    label: "Anschlüsse halten",
    description: "Anteil der Anschlüsse, die noch erreicht werden.",
  },
  {
    key: "delay",
    label: "Verspätung reduzieren",
    description: "Durchschnittliche zusätzliche Verspätung pro betroffenem Zug.",
  },
  {
    key: "affected",
    label: "Folgeprobleme begrenzen",
    description:
      "Anzahl der Züge, die durch die Handlung warten, neu eingeordnet werden oder Folgeprobleme erhalten.",
  },
];

export function InteractionAIGoals() {
  const [selectedGoal, setSelectedGoal] = useState<GoalKey | null>(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (!selectedGoal) return;
    sessionStorage.setItem("dispatcherGoal", selectedGoal);
    navigate("/ai-interaction");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-slate-50 p-4 md:p-6 w-full">
      <div className="flex w-full max-w-5xl flex-col gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-xl backdrop-blur-md md:p-5"
        >
          <div className="flex items-start gap-3 md:gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Bot className="h-5 w-5" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
                Schwerpunkt setzen
              </h1>

              <p className="text-sm leading-relaxed text-slate-600 md:text-base">
                Bevor ich dir die möglichen Auswirkungen der Handlungsoptionen
                zeige, möchte ich wissen, welcher Schwerpunkt in dieser
                Situation für dich am wichtigsten ist. Vor dem Hintergrund der
                morgendlichen Hauptverkehrszeit kann die Lage unterschiedlich
                bewertet werden.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {goalOptions.map((goal, idx) => (
            <motion.button
              key={goal.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * idx }}
              onClick={() => setSelectedGoal(goal.key)}
              className={cn(
                "w-full rounded-2xl border p-4 text-left transition-all shadow-sm",
                "hover:shadow-md hover:border-blue-300",
                selectedGoal === goal.key
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 bg-white"
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                    selectedGoal === goal.key
                      ? "border-blue-500"
                      : "border-slate-300"
                  )}
                >
                  {selectedGoal === goal.key && (
                    <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-base font-semibold text-slate-900">
                    {goal.label}
                  </div>
                  <div className="text-sm leading-relaxed text-slate-600">
                    {goal.description}
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            disabled={!selectedGoal}
            onClick={handleContinue}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white transition-all hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 md:w-auto"
          >
            Weiter zur Analyse
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
