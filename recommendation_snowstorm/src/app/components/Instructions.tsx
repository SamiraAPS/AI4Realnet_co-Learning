import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { ArrowRight, Lightbulb } from "lucide-react";

export function Instructions() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-y-auto p-4 text-center sm:p-5">
      <div className="flex w-full max-w-xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-4 sm:space-y-5"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 md:h-16 md:w-16">
            <Lightbulb className="h-7 w-7 md:h-8 md:w-8" />
          </div>
          
          <div className="space-y-4">
            <ul className="mx-auto max-w-md space-y-3 rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm md:p-5">
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-bold mt-0.5">1</span>
                <span className="pt-0.5 text-base leading-snug text-slate-700">Beobachte als erstes die Situation.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-bold mt-0.5">2</span>
                <span className="pt-0.5 text-base leading-snug text-slate-700">Lies die Hinweisboxen.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-bold mt-0.5">3</span>
                <span className="pt-0.5 text-base leading-snug text-slate-700">Triff eine Entscheidung.</span>
              </li>
            </ul>

            <p className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm leading-relaxed text-amber-900 shadow-sm">
              <span className="font-bold">Hinweis:</span> Die Simulation ist
              vereinfacht. Es kann daher vorkommen, dass einzelne Szenen
              unrealistisch wirken, zum Beispiel sehr nahe aneinanderfahrende
              Züge. Diese Darstellungen sind Teil des Prototyps und nicht als
              realistische Bahnsituation zu verstehen.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/simulation")}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xl shadow-blue-500/20 transition-colors hover:bg-blue-500 md:w-auto"
          >
            Simulation starten
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
