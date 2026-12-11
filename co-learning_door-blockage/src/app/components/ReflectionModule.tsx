import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { Bot, ArrowRight, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

type Question = {
  id: number;
  text: string;
  type: "text" | "radio" | "checkbox";
  options?: string[];
  placeholder?: string;
};

const questions: Question[] = [
  {
    id: 1,
    text: "Welche Faktoren hast du schlussendlich für deine finale Entscheidung berücksichtigt?",
    type: "checkbox",
    options: ["gehaltene Anschlüsse", "Ø Zusatzverspätung", "Anzahl Züge mit Folgeproblemen"],
  },
  {
    id: 2,
    text: "Weshalb hast du dich für diese(n) Faktor(en) entschieden?",
    type: "text",
    placeholder: "Beispielpunkte:\n- Die Türe, die sich nicht mehr schliessen liess, erforderte eine schnelle Räumung des Bahnhofs\n- Anschlüsse in Basel waren besonders wichtig für die Reisenden\n- Eine längere Blockade hätte weitere Gleise und Züge belastet\n...",
  },
];

const factorOptionDescriptions: Record<string, string> = {
  "gehaltene Anschlüsse": "Anteil der Anschlüsse, die noch erreicht werden.",
  "Ø Zusatzverspätung":
    "Durchschnittliche zusätzliche Verspätung pro betroffenem Zug.",
  "Anzahl Züge mit Folgeproblemen":
    "Anzahl der Züge, die durch die Handlung warten, neu eingeordnet werden oder Folgeprobleme erhalten.",
};

export function ReflectionModule() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const navigate = useNavigate();

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion.id] || (currentQuestion.type === "checkbox" ? [] : "");

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  if (isCompleted) {
    return (
      <div className="flex min-h-0 flex-1 w-full flex-col items-center justify-center overflow-y-auto bg-slate-50 p-4 text-center md:p-5">
        <div className="flex w-full max-w-xl flex-col items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex w-full flex-col items-center space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xl backdrop-blur-md md:p-6"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 md:h-16 md:w-16">
              <CheckCircle2 className="h-7 w-7 md:h-8 md:w-8" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">Reflexion abgeschlossen</h2>
            <p className="text-sm md:text-base text-slate-500"></p>
            <button
              onClick={() => navigate("/sandbox-intro")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-blue-500 md:w-auto"
            >Weiter</button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 w-full flex-col items-center overflow-y-auto bg-slate-50 p-4 md:p-5">
      <div className="flex w-full max-w-2xl flex-col py-2">
        <div className="mb-3 flex w-full flex-col gap-2">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">Reflexion</h1>
          <div className="flex items-center gap-2 text-xs md:text-sm text-slate-500">
            <span>Frage {currentQuestionIndex + 1} von {questions.length}</span>
            <div className="flex flex-1 gap-1 ml-2 md:ml-4">
              {questions.map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "h-1 md:h-1.5 flex-1 rounded-full transition-colors duration-300",
                    idx <= currentQuestionIndex ? "bg-blue-500" : "bg-slate-200"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {currentQuestionIndex === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3 relative w-full rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3 text-left shadow-lg backdrop-blur-md"
          >
            <div className="mb-1.5 flex items-center gap-2 text-indigo-700">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-200 text-xs font-bold font-serif italic">
                i
              </div>
              <span className="text-xs font-bold uppercase tracking-wider">
                Hinweis
              </span>
            </div>
            <div className="flex items-start gap-3">
              
              <p className="text-sm leading-relaxed text-slate-800">Der KI-Assistent hilft dir, deine eigenen Regeln und Muster bei Entscheidungen zu erkennen. So kannst du in Zukunft noch besser vorgehen, wenn du in einer ähnlichen Situation bist.</p>
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-xl backdrop-blur-md"
          >
            <div className="flex flex-col gap-3 md:flex-row md:gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Bot className="h-5 w-5" />
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="text-xs md:text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                    KI-Assistent
                  </h3>
                  <p className="text-base md:text-lg font-medium text-slate-900 leading-relaxed">
                    {currentQuestion.text}
                  </p>
                </div>

                <div className="pt-1">
                  {currentQuestion.type === "text" ? (
                    <textarea
                      value={currentAnswer as string}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: e.target.value,
                        }))
                      }
                      placeholder={currentQuestion.placeholder || "Ihre Antwort hier eingeben..."}
                      className="min-h-[118px] w-full resize-y rounded-xl border border-slate-300 bg-white p-3 text-sm md:text-base text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  ) : (
                    <div className="flex flex-col gap-2">
                      {currentQuestion.options?.map((option) => {
                        const isSelected = currentQuestion.type === "checkbox" 
                          ? (currentAnswer as string[]).includes(option)
                          : currentAnswer === option;

                        return (
                        <label
                          key={option}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-xl border border-slate-300 bg-white/50 p-3 transition-colors hover:bg-slate-50",
                            isSelected && "border-blue-500 bg-blue-50"
                          )}
                        >
                          <div
                            className={cn(
                              "flex h-4 w-4 md:h-5 md:w-5 items-center justify-center shrink-0",
                              currentQuestion.type === "checkbox" ? "rounded" : "rounded-full",
                              "border-2",
                              isSelected ? "border-blue-500" : "border-slate-300",
                              isSelected && currentQuestion.type === "checkbox" && "bg-blue-500"
                            )}
                          >
                            {isSelected && currentQuestion.type === "radio" && (
                              <div className="h-2 w-2 md:h-2.5 md:w-2.5 rounded-full bg-blue-500" />
                            )}
                            {isSelected && currentQuestion.type === "checkbox" && (
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className="min-w-0 text-sm md:text-base text-slate-800">
                            <span className="block capitalize">{option}</span>
                            {factorOptionDescriptions[option] && (
                              <span className="mt-1 block text-xs leading-relaxed text-slate-500 normal-case">
                                {factorOptionDescriptions[option]}
                              </span>
                            )}
                          </span>
                          <input
                            type={currentQuestion.type}
                            name={`question-${currentQuestion.id}`}
                            value={option}
                            checked={isSelected}
                            onChange={(e) => {
                              if (currentQuestion.type === "checkbox") {
                                setAnswers((prev) => {
                                  const current = (prev[currentQuestion.id] as string[]) || [];
                                  if (e.target.checked) {
                                    return { ...prev, [currentQuestion.id]: [...current, option] };
                                  } else {
                                    return { ...prev, [currentQuestion.id]: current.filter((val) => val !== option) };
                                  }
                                });
                              } else {
                                setAnswers((prev) => ({
                                  ...prev,
                                  [currentQuestion.id]: e.target.value,
                                }));
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      )})}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                disabled={
                  currentQuestion.type === "checkbox"
                    ? (currentAnswer as string[]).length === 0
                    : (currentAnswer as string).trim().length === 0
                }
                onClick={handleNext}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white transition-all hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 md:w-auto"
              >
                Weiter
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
