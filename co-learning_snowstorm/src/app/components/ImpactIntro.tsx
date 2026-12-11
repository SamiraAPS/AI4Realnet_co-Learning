import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { ArrowRight, Activity } from "lucide-react";

export function ImpactIntro() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-y-auto p-4 text-center sm:p-5">
      <div className="flex w-full max-w-2xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-4 sm:space-y-5"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 md:h-16 md:w-16">
            <Activity className="h-7 w-7 md:h-8 md:w-8" />
          </div>
          
          <div className="space-y-2.5 md:space-y-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Willkommen im Sektor Basel!</h1>
            <p className="text-sm leading-relaxed text-slate-600 md:text-base">Du übernimmst jetzt die Rolle einer <span className="font-bold">Bahndisponent:in</span>. Im Netz zeichnet sich eine kritische Situation ab: Im Sektor Basel drohen Störungen und Folgeprobleme.</p>
            <p className="text-sm leading-relaxed text-slate-600 md:text-base">Deine Aufgabe ist es, den Bahnbetrieb möglichst stabil zu halten und möglichst negative Auswirkungen auf Reisende und andere Züge gering zu halten. Dafür steht dir eine KI zur Verfügung.</p>
            <p className="text-sm leading-relaxed text-slate-600 md:text-base"><span className="font-bold">Das Szenario beginnt mit einer Überwachungsaufgabe. Du musst noch nichts aktiv machen.</span> Anschliessend erscheinen Popups mit wichtigen Hinweisen zur Situation.</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/instructions")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xl shadow-blue-500/20 transition-colors hover:bg-blue-500 md:w-auto"
          >
            Weiter
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
