import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TrainTrackMap } from "./TrainTrackMap";
import { RadarComparison } from "./RadarComparison";
import {
  actionImpactsData,
  outcomeFactorsData,
  optionsData,
  type ActionImpact,
  type OptionKey,
} from "../data/options";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  GitBranch,
  Home,
  Info,
  Scale,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

const knownActionOrder = Object.keys(optionsData) as OptionKey[];

const actionExplanationByKey: Record<OptionKey, string> = {
  A: "Der Zug bleibt am Perron. Das kann die Störung direkt lösen, blockiert aber das Gleis.",
  B: "Der Zug wird aus der automatischen Planung genommen. Das reduziert unsichere Annahmen, erhöht aber Koordination.",
  C: "Nachfolgende Züge warten vor dem Bahnhof. Das entlastet zunächst, erschwert aber später das Wiedereinfädeln.",
};

const learningEffectByComparison: Partial<Record<`${OptionKey}-${OptionKey}`, string>> = {
  "A-B": "Weniger Planungsunsicherheit kann mehr Koordination auslösen.",
  "A-C": "Kurzfristige Entlastung kann Anschlüsse kosten.",
  "B-A": "Direkte Behebung kann Anschlüsse sichern, wenn sie schnell gelingt.",
  "B-C": "Bahnhofsentlastung verschiebt Konflikte oft nach hinten.",
  "C-A": "Direkte Behebung kann den Bahnhof stabilisieren, wenn die Dauer realistisch eingeschätzt ist.",
  "C-B": "Klare Planungsannahmen können weniger riskant sein als spätes Wiedereinfädeln.",
};

function getDifferenceExplanation(chosenKey: OptionKey, alternativeKey: OptionKey) {
  const chosenFactor = outcomeFactorsData[chosenKey];
  const alternativeFactor = outcomeFactorsData[alternativeKey];

  return {
    chosen: `${actionExplanationByKey[chosenKey]} Sichtbar wird: ${chosenFactor.title.toLowerCase()}.`,
    alternative: `${actionExplanationByKey[alternativeKey]} Relevant wäre hier: ${alternativeFactor.title.toLowerCase()}.`,
    learningEffect:
      learningEffectByComparison[`${chosenKey}-${alternativeKey}`] ??
      "Jede Handlung verschiebt den Konflikt anders im Netz.",
  };
}

function DifferenceExplanation({
  chosenKey,
  alternativeKey,
  chosenAction,
  alternativeAction,
}: {
  chosenKey: OptionKey;
  alternativeKey: OptionKey;
  chosenAction: ActionImpact;
  alternativeAction: ActionImpact;
}) {
  const explanation = getDifferenceExplanation(chosenKey, alternativeKey);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
          <GitBranch className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-slate-950">
            Warum?
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Die Handlungen setzen an unterschiedlichen Stellen an.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <article
          aria-label={`Deine Handlung: ${chosenAction.label}`}
          className="rounded-xl border border-blue-200 bg-blue-50/70 p-3"
        >
          <h3 className="text-base font-extrabold text-blue-700">
            Deine Handlung
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {explanation.chosen}
          </p>
        </article>

        <article
          aria-label={`Alternative Handlung: ${alternativeAction.label}`}
          className="rounded-xl border border-[#f59e0b]/40 bg-[#f59e0b]/10 p-3"
        >
          <h3 className="text-base font-extrabold text-[#f59e0b]">
            Alternative
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {explanation.alternative}
          </p>
        </article>
      </div>

      <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm leading-relaxed text-slate-700">
        <span className="font-bold text-slate-950">Was sichtbar wird: </span>
        {explanation.learningEffect}
      </p>
    </section>
  );
}

export function SandboxMain() {
  const [originalOption, setOriginalOption] = useState<OptionKey | null>(null);
  const [alternativeOption, setAlternativeOption] = useState<OptionKey | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showReturnHint, setShowReturnHint] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("originalChoice") as OptionKey;
    if (saved && actionImpactsData[saved]) {
      setOriginalOption(saved);
    } else {
      setOriginalOption("A");
    }
  }, []);

  const availableAlternativeOptions = useMemo(
    () => knownActionOrder.filter((key) => key !== originalOption),
    [originalOption]
  );

  if (!originalOption) return null;

  const chosenAction = actionImpactsData[originalOption];
  const alternativeAction = alternativeOption
    ? actionImpactsData[alternativeOption]
    : null;

  const handleSelectAlternative = (key: OptionKey) => {
    if (key === originalOption) return;
    setAlternativeOption(key);
    setDropdownOpen(false);
    setShowReturnHint(false);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-50 font-sans">
      <div
        className={cn(
          "absolute inset-0 z-0 transition-opacity duration-1000",
          alternativeAction ? "opacity-65" : "opacity-35"
        )}
      >
        <TrainTrackMap stage={alternativeAction ? 3 : 1} />
      </div>

      <div className="absolute inset-0 z-10 bg-slate-50/85 backdrop-blur-[2px]" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute inset-x-3 bottom-3 top-3 z-30 mx-auto flex max-w-6xl flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-xl md:inset-x-4 md:bottom-4 md:top-4 md:p-5"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-indigo-600">
                <Bot className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  KI-gestützte Simulation
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 md:text-3xl">
                Handlungen im Vergleich
              </h1>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.85fr)]">
            <section className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-blue-700">
                  Deine gewählte Handlung
                </h2>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  Vergleichsbasis
                </span>
              </div>

              <h3 className="mt-3 text-base font-extrabold leading-snug text-blue-700">
                {chosenAction.label}
              </h3>

              <div className="mt-3 rounded-xl border border-white/80 bg-white/80 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Eingetretener Verlauf
                </div>
                <p className="mt-1 max-h-28 overflow-y-auto pr-1 text-sm leading-relaxed text-slate-700">
                  {chosenAction.consequence}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-[#f59e0b]/40 bg-white p-4 shadow-sm">
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-[#f59e0b]">
                  Andere Handlung vergleichen
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  Wähle eine andere Handlung aus, die in der
                  Entscheidungssituation ebenfalls möglich war. Die KI simuliert,
                  wie sich diese Handlung unter den nun bekannten Umständen
                  ausgewirkt hätte.
                </p>
              </div>

              <div
                id="sandbox-alternative-label"
                className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Alternative Handlung auswählen
              </div>

              <div className="relative mt-2">
                <button
                  type="button"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="listbox"
                  aria-labelledby="sandbox-alternative-label"
                  onClick={() => setDropdownOpen((open) => !open)}
                  className={cn(
                    "flex min-h-[4.75rem] w-full items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2.5 text-left shadow-sm transition-all",
                    dropdownOpen || alternativeAction
                      ? "border-[#f59e0b] ring-2 ring-[#f59e0b]/15"
                      : "border-slate-200 hover:border-[#f59e0b]/70 hover:bg-[#f59e0b]/5"
                  )}
                >
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-sm font-bold leading-snug",
                        alternativeAction ? "text-[#f59e0b]" : "text-slate-500"
                      )}
                    >
                      {alternativeAction
                        ? alternativeAction.label
                        : "Wähle eine andere Handlung …"}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                      {alternativeAction
                        ? alternativeAction.summary
                        : "Es werden nur bekannte Handlungen aus der ursprünglichen Situation angezeigt."}
                    </span>
                  </span>

                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-[#f59e0b] transition-transform",
                      dropdownOpen && "rotate-180"
                    )}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-amber-200 bg-white shadow-2xl shadow-slate-900/15"
                      role="listbox"
                      aria-labelledby="sandbox-alternative-label"
                    >
                      {availableAlternativeOptions.map((key) => {
                        const action = actionImpactsData[key];
                        const selected = alternativeOption === key;

                        return (
                          <button
                            key={key}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => handleSelectAlternative(key)}
                            className={cn(
                              "flex w-full items-start justify-between gap-3 border-b border-slate-100 px-3 py-3 text-left transition-colors last:border-b-0",
                              selected
                                ? "bg-[#f59e0b]/10 text-[#f59e0b]"
                                : "bg-white text-slate-800 hover:bg-[#f59e0b]/5"
                            )}
                          >
                            <span className="min-w-0">
                              <span className="block text-sm font-bold leading-snug">
                                {action.label}
                              </span>
                              <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                                {action.summary}
                              </span>
                            </span>

                            <CheckCircle2
                              className={cn(
                                "mt-0.5 h-4 w-4 shrink-0",
                                selected ? "text-emerald-600" : "text-transparent"
                              )}
                            />
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-1 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="flex items-center gap-2 text-indigo-700">
                  <Scale className="h-5 w-5" />
                  <h2 className="text-lg font-extrabold text-slate-950">
                    Wirkungsprofil im Vergleich
                  </h2>
                </div>
              </div>
            </div>

            {alternativeAction ? (
              <div className="mt-4">
                <RadarComparison
                  chosenMetrics={chosenAction.metrics}
                  alternativeMetrics={alternativeAction.metrics}
                />
              </div>
            ) : (
              <div className="mt-4 min-h-[28rem] rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex min-h-[20rem] flex-col items-center justify-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                    <Info className="h-6 w-6" />
                  </div>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Wähle eine alternative Handlung aus, um das Wirkungsprofil
                    zu vergleichen.
                  </p>
                </div>
              </div>
            )}

          </section>

          {alternativeOption && alternativeAction && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <DifferenceExplanation
                chosenKey={originalOption}
                alternativeKey={alternativeOption}
                chosenAction={chosenAction}
                alternativeAction={alternativeAction}
              />

              <div className="flex justify-center pt-1">
                <button
                  onClick={() => setShowReturnHint(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-xl shadow-indigo-500/20 transition-all hover:scale-105 hover:bg-indigo-500"
                >
                  Simulation beenden
                  <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {showReturnHint && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-amber-100/95 p-5"
        >
          <div className="w-full max-w-2xl py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100">
              <Home className="h-8 w-8 text-amber-600" />
            </div>

            <div className="mt-4 text-center">
              <h2 className="text-2xl font-extrabold leading-tight text-slate-900 md:text-3xl">
                Kehre nun bitte zur
                <br />
                Umfrage zurück
              </h2>
            </div>

            <div className="mt-5 space-y-3 text-left">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-sm font-semibold text-amber-700">
                  1
                </div>
                <p className="text-sm leading-6 text-slate-800 md:text-base">
                  Wechsle zurück zum noch geöffneten Tab mit der Umfrage.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-sm font-semibold text-amber-700">
                  2
                </div>
                <p className="text-sm leading-6 text-slate-800 md:text-base">
                  Klicke dort auf{" "}
                  <span className="font-semibold">„Weiter“</span>.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-sm font-semibold text-amber-700">
                  3
                </div>
                <p className="text-sm leading-6 text-slate-800 md:text-base">
                  Danach setzt du die Bearbeitung direkt im Fragebogen fort.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setShowReturnHint(false)}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-600/20 bg-transparent px-6 py-2.5 text-sm font-bold text-amber-800 transition-all hover:bg-amber-600/10"
              >
                <ArrowLeft className="h-4 w-4 md:h-5 md:w-5" />
                Zurück zur Simulation
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
