import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { FlaskConical, ArrowRight } from "lucide-react";

export function SandboxIntro() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-slate-50 p-4 text-center w-full md:p-5">
      <div className="flex w-full max-w-xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xl backdrop-blur-md md:p-6"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 md:h-16 md:w-16">
            <FlaskConical className="h-7 w-7 md:h-8 md:w-8" />
          </div>
          
          <div className="space-y-2.5 md:space-y-3">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
              Sandbox - Alternativen rückblickend vergleichen
            </h1>

            <p className="text-sm leading-relaxed text-slate-500 md:text-base">
              Die Lage hat sich nun wieder entspannt. Du hast jetzt Zeit, deine Entscheidung rückblickend zu betrachten.
            </p>

            <p className="text-sm leading-relaxed text-slate-500 md:text-base">
              In der Sandbox vergleichst du deine gewählte Handlung mit einer anderen möglichen Handlung. Die KI zeigt, wie sich diese Alternative vor dem Hintergrund der tatsächlich eingetretenen Lage ausgewirkt hätte.
            </p>

            <p className="text-sm leading-relaxed text-slate-500 md:text-base">
              Im Mittelpunkt steht hier die Frage, wie gut eine Handlung mit der Unsicherheit über die Dauer der Türstörung umgehen kann.
            </p>

            <p className="text-sm leading-relaxed text-slate-500 md:text-base">
              Dabei lernen beide Seiten: Du siehst, welche Faktoren die Folgen beeinflusst haben. Die KI nutzt den Vergleich zwischen Prognose und tatsächlichem Verlauf, um ihre Einschätzung beim nächsten Mal in einer ähnlichen Situation zu verbessern.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/sandbox-main")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xl shadow-amber-500/20 transition-colors hover:bg-amber-500 md:w-auto"
          >
            Sandbox starten
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
