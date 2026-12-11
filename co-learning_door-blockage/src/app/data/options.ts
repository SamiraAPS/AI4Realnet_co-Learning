export type OptionKey = "A" | "B" | "C";

export type ActionMetrics = {
  connections: number;
  delay: number;
  affected: number;
};

export type ActionImpact = {
  label: string;
  summary: string;
  directEffect: string;
  sideEffects: string[];
  expectedMetrics: ActionMetrics;
  metrics: ActionMetrics;
  consequence: string;
};

export type ActionOption = {
  label: string;
  summary: string;
  expectedImpact: ActionMetrics;
  actualImpact: ActionMetrics;
  consequence: string;
};

export type OutcomeFactor = {
  title: string;
  summary: string;
  counterfactualSummary: string;
  optimisticAssumption: string;
  humanLearning: string;
  aiLearning: string;
};

export const optionsData: Record<OptionKey, ActionOption> = {
  A: {
    label: "Störung vor Ort beheben lassen",
    summary: "Zug bleibt am Perron, kann danach aber möglicherweise weiterfahren",
    expectedImpact: { connections: 74, delay: 10, affected: 5 },
    actualImpact: { connections: 68, delay: 14, affected: 8 },
    consequence:
      "Die Türstörung wurde vor Ort behoben. Im tatsächlichen Verlauf dauerte die Behebung länger als erwartet. Der Zug blieb dadurch länger am Perron stehen und das Gleis war länger blockiert als prognostiziert. Dadurch konnten 68% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 14 Minuten. 8 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  B: {
    label: "Zug vorübergehend aus der automatischen Planung nehmen",
    summary: "Unsichere Abfahrt wird aus der automatischen Planung genommen",
    expectedImpact: { connections: 66, delay: 10, affected: 11 },
    actualImpact: { connections: 62, delay: 12, affected: 14 },
    consequence:
      "Der Zug wurde vorübergehend aus der automatischen Planung genommen, damit das System nicht weiter mit einer unsicheren Abfahrt rechnet. Im tatsächlichen Verlauf blieb der Status des Zuges länger unklar. Dadurch musste der Betrieb rund um den stehenden Zug stärker manuell neu geordnet werden. 62% der Anschlüsse konnten gehalten werden. Die durchschnittliche Zusatzverspätung betrug 12 Minuten. 14 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  C: {
    label: "Nachfolgende Züge vor dem Bahnhof zurückhalten",
    summary: "Nachfolgende Züge warten vor dem Bahnhof, um den Bahnhof kurzfristig zu entlasten",
    expectedImpact: { connections: 55, delay: 8, affected: 14 },
    actualImpact: { connections: 48, delay: 10, affected: 18 },
    consequence:
      "Nachfolgende Züge wurden vor dem Bahnhof zurückgehalten. Dadurch wurde der Bahnhof zunächst entlastet. Im tatsächlichen Verlauf war das spätere Wiedereinfädeln der wartenden Züge schwieriger als erwartet. Deshalb entstanden neue Konflikte im dichten Fahrplan. 48% der Anschlüsse konnten gehalten werden. Die durchschnittliche Zusatzverspätung betrug 10 Minuten. 18 Züge waren dadurch von Folgeproblemen betroffen.",
  },
};

export const outcomeFactorsData: Record<OptionKey, OutcomeFactor> = {
  A: {
    title: "Behebungsdauer der Türstörung unterschätzt",
    summary:
      "Die Tür liess sich nicht so schnell beheben wie angenommen. Der Zug blieb dadurch länger am Perron stehen und das Gleis war länger blockiert als prognostiziert.",
    counterfactualSummary:
      "Bei dieser Alternative wäre die Vor-Ort-Behebung möglich gewesen, hätte wegen längerer Behebungsdauer aber mehr Gleisblockade ausgelöst als prognostiziert.",
    optimisticAssumption:
      "Die Prognose war zu optimistisch darin, wie schnell die Türstörung vor Ort behoben werden kann.",
    humanLearning:
      "Eine lokale Lösung ist nur dann stabil, wenn die Störung tatsächlich schnell behoben werden kann.",
    aiLearning:
      "Die KI leitet ab, die erwartete Behebungsdauer und die Gleisblockade stärker zu gewichten.",
  },
  B: {
    title: "Unklarer Zugstatus unterschätzt",
    summary:
      "Es blieb länger als erwartet unklar, ob und wann der Zug wieder fahrbereit sein würde.",
    counterfactualSummary:
      "Bei dieser Alternative wäre der Zug aus der automatischen Planung genommen worden, der länger unklare Status hätte aber mehr manuelle Neuordnung ausgelöst als prognostiziert.",
    optimisticAssumption:
      "Die Prognose war zu optimistisch darin, wie schnell der Status des Zuges wieder verlässlich eingeschätzt werden kann.",
    humanLearning:
      "Wenn der Status eines Zuges unsicher bleibt, reduziert das Herausnehmen falsche Annahmen, erzeugt aber zusätzlichen Koordinationsaufwand.",
    aiLearning:
      "Die KI leitet ab, Unsicherheit über die Fahrbereitschaft stärker in die Einschätzung einzubeziehen.",
  },
  C: {
    title: "Wiedereinfädeln zurückgehaltener Züge unterschätzt",
    summary:
      "Die zurückgehaltenen Züge konnten später nicht so einfach wieder in den Fahrplan eingefügt werden wie angenommen.",
    counterfactualSummary:
      "Bei dieser Alternative hätte das Zurückhalten den Bahnhof zunächst entlastet, das spätere Wiedereinfädeln wäre aber schwieriger gewesen als prognostiziert.",
    optimisticAssumption:
      "Die Prognose war zu optimistisch darin, dass wartende Züge später ohne neue Konflikte wieder eingefädelt werden können.",
    humanLearning:
      "Das Zurückhalten kann einen Bahnhof kurzfristig entlasten, verschiebt das Problem aber teilweise nach hinten.",
    aiLearning:
      "Die KI leitet ab, das spätere Wiedereinfädeln zurückgehaltener Züge stärker in die Prognose einzubeziehen.",
  },
};

export const actionImpactsData: Record<OptionKey, ActionImpact> = {
  A: {
    label: optionsData.A.label,
    summary: "Der Zug bleibt am Perron, damit die Türstörung direkt behoben werden kann.",
    directEffect:
      "Die Vor-Ort-Behebung hält den Zug am Perron, damit die Störung direkt gelöst werden kann.",
    sideEffects: [
      "Das Gleis bleibt während der Reparatur blockiert.",
      "Nachfolgende Züge müssen warten oder auf andere Gleise ausweichen.",
      "Wenn die Behebung gelingt, kann der Zug anschliessend weiterfahren.",
    ],
    expectedMetrics: optionsData.A.expectedImpact,
    metrics: optionsData.A.actualImpact,
    consequence: optionsData.A.consequence,
  },
  B: {
    label: optionsData.B.label,
    summary: "Der Zug wird aus der automatischen Planung genommen, solange seine Abfahrt unsicher ist.",
    directEffect:
      "Das System plant nicht weiter mit einer unsicheren Abfahrt.",
    sideEffects: [
      "Der Betrieb rund um den stehenden Zug muss manuell neu geordnet werden.",
      "Bei länger unklarem Status steigt der Koordinationsaufwand.",
      "Andere Zugläufe erhalten verlässlichere Planungsannahmen.",
    ],
    expectedMetrics: optionsData.B.expectedImpact,
    metrics: optionsData.B.actualImpact,
    consequence: optionsData.B.consequence,
  },
  C: {
    label: optionsData.C.label,
    summary: "Nachfolgende Züge warten vor dem Bahnhof, um den Bahnhof kurzfristig zu entlasten.",
    directEffect:
      "Der Bahnhof wird kurzfristig entlastet, weil weniger Züge gleichzeitig einfahren.",
    sideEffects: [
      "Wartende Züge müssen später wieder in den dichten Fahrplan eingefädelt werden.",
      "Dadurch können neue Konflikte ausserhalb des Bahnhofs entstehen.",
      "Anschlüsse für Reisende in den zurückgehaltenen Zügen werden knapper.",
    ],
    expectedMetrics: optionsData.C.expectedImpact,
    metrics: optionsData.C.actualImpact,
    consequence: optionsData.C.consequence,
  },
};
