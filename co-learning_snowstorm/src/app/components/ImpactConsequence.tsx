import { useLocation, useNavigate } from "react-router";
import { motion } from "motion/react";
import { CheckCircle2, Home } from "lucide-react";

import { optionsData, OptionKey } from "../data/options";

export function ImpactConsequence() {
  const location = useLocation();
  const navigate = useNavigate();
  const option = location.state?.option as OptionKey | undefined;

  // Wenn keine Option gewählt wurde (z.B. Direktaufruf), zurück zum Start
  if (!option || !optionsData[option]) {
    return (
      <div className="flex min-h-0 flex-1 w-full flex-col items-center justify-center overflow-y-auto bg-slate-50 p-6 text-center">
        <h2 className="text-xl text-slate-500">Keine Daten gefunden. Bitte starten Sie neu.</h2>
        <button
          onClick={() => navigate("/")}
          className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white"
        >
          <Home className="h-5 w-5" /> Zurück zum Start
        </button>
      </div>
    );
  }

  const result = optionsData[option];

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-slate-50 p-4 text-center w-full md:p-5">
      <div className="flex w-full max-w-2xl flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", bounce: 0, duration: 0.6 }}
          className="w-full space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xl backdrop-blur-md md:p-6"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", bounce: 0.5 }}
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 md:h-16 md:w-16"
          >
            <CheckCircle2 className="h-7 w-7 md:h-8 md:w-8" />
          </motion.div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
              Auswirkung der Entscheidung
            </h1>
            <p className="text-sm text-slate-500 md:text-base">
              Deine Entscheidung:{" "}
              <span className="font-semibold text-slate-700">
                {result.label}
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-left border border-slate-200 md:p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Eingetretener Verlauf
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 md:text-base">
              {result.consequence}
            </p>
          </div>

          <div className="pt-1">
            <button
              onClick={() => navigate("/reflection")}
              className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white shadow-xl shadow-blue-500/20 transition-colors hover:bg-blue-500"
            >
              Weiter
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
