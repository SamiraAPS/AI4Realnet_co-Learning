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
    label: "InterCity von Olten nach Basel via Läufelfingen umleiten",
    summary: "Hohe Anschlussquote, längere Zusatzverspätung",
    expectedImpact: { connections: 74, delay: 16, affected: 5 },
    actualImpact: { connections: 68, delay: 22, affected: 6 },
    consequence: "Die Nebenstrecke wurde erfolgreich als Umleitung genutzt. Aufgrund der reduzierten Geschwindigkeit dauerte die Fahrt jedoch länger als geplant. Dadurch konnten 68% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 22 Minuten. 6 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  B: {
    label: "Schnellzug von Zürich nach Basel priorisieren",
    summary: "Geringe Zusatzverspätung, viele Züge mit Folgeproblemen",
    expectedImpact: { connections: 62, delay: 5, affected: 14 },
    actualImpact: { connections: 60, delay: 5, affected: 17 },
    consequence: "Der Schnellzug wurde erfolgreich priorisiert und konnte wichtige internationale Verbindungen erreichen. Dies brachte jedoch den Fahrplan des Regionalverkehrs durcheinander. Dadurch konnten 60% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 5 Minuten. 17 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  C: {
    label: "Interregio von Basel nach Olten 10' zurückhalten",
    summary: "Wenige Züge mit Folgeproblemen, mittlere Zusatzverspätung",
    expectedImpact: { connections: 52, delay: 12, affected: 4 },
    actualImpact: { connections: 45, delay: 18, affected: 4 },
    consequence: "Der Zug wurde erfolgreich um 10 Minuten zurückgehalten. Dadurch wurde der belastete Abschnitt zunächst entlastet. Im weiteren Verlauf verlor der Zug jedoch sein geplantes Zeitfenster und musste sich hinter langsameren Zügen einreihen. Dadurch konnten 45% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 18 Minuten. 4 Züge waren von Folgeproblemen betroffen.",
  },
};

export const outcomeFactorsData: Record<OptionKey, OutcomeFactor> = {
  A: {
    title: "Fahrzeit auf der Nebenstrecke unterschätzt",
    summary:
      "Die Umleitung über Läufelfingen war betrieblich möglich, dauerte wegen reduzierter Geschwindigkeit aber länger als die KI vor der Entscheidung erwartet hatte.",
    counterfactualSummary:
      "Bei dieser Alternative wäre die Umleitung über Läufelfingen betrieblich möglich gewesen, hätte wegen reduzierter Geschwindigkeit aber länger gedauert als prognostiziert.",
    optimisticAssumption:
      "Die Prognose war zu optimistisch darin, wie schnell der InterCity über die Nebenstrecke wieder in den Takt kommt.",
    humanLearning:
      "Der Mensch erkennt, dass eine Umleitung nicht nur Kapazität schafft, sondern auch realistische Fahrzeitpuffer braucht.",
    aiLearning:
      "Die KI leitet ab, Nebenstrecken-Geschwindigkeit und Fahrzeitreserven stärker zu gewichten.",
  },
  B: {
    title: "Folgeprobleme für andere Züge unterschätzt",
    summary:
      "Der Schnellzug kam wie erwartet schnell durch, aber die Zurückstellung anderer Züge löste mehr Folgeprobleme aus als prognostiziert.",
    counterfactualSummary:
      "Bei dieser Alternative wäre der Schnellzug schnell durchgekommen, hätte aber mehr Folgeprobleme für zurückgestellte und nachfolgende Züge ausgelöst als prognostiziert.",
    optimisticAssumption:
      "Die Prognose war zu optimistisch darin, wie schnell der Regionalverkehr nach der Priorisierung wieder eingefädelt werden kann.",
    humanLearning:
      "Der Mensch erkennt, dass geringe Zusatzverspätung beim priorisierten Zug verdeckte Kosten im übrigen Netz erzeugen kann.",
    aiLearning:
      "Die KI leitet ab, Kaskadeneffekte auf nachfolgende und zurückgestellte Züge stärker zu berücksichtigen.",
  },
  C: {
    title: "Verlust des Zeitfensters unterschätzt",
    summary:
      "Das Zurückhalten entlastete den Engpass zunächst, danach verlor der Interregio aber sein geplantes Zeitfenster und musste sich später einreihen.",
    counterfactualSummary:
      "Bei dieser Alternative hätte das Zurückhalten den Engpass zunächst entlastet, der Interregio hätte danach aber sein geplantes Zeitfenster verloren.",
    optimisticAssumption:
      "Die Prognose war zu optimistisch darin, dass der Zug nach zehn Minuten Wartezeit ohne grössere Folgekonflikte weiterfahren kann.",
    humanLearning:
      "Der Mensch erkennt, dass kurzfristige Entlastung später neue Einfädelkonflikte auslösen kann.",
    aiLearning:
      "Die KI leitet ab, Zeitfensterverluste und spätere Einreihungen stärker in die Prognose einzubeziehen.",
  },
};

export const actionImpactsData: Record<OptionKey, ActionImpact> = {
  A: {
    label: optionsData.A.label,
    summary: "Der InterCity fährt nicht über die blockierte Hauptstrecke, sondern über die Nebenstrecke.",
    directEffect:
      "Der InterCity kann weiterfahren, obwohl die direkte Strecke stark belastet ist.",
    sideEffects: [
      "Die Fahrt über die Nebenstrecke dauert länger.",
      "Die Nebenstrecke hat weniger Kapazität für weitere Züge.",
      "Andere Zugläufe müssen zeitlich angepasst werden.",
    ],
    expectedMetrics: optionsData.A.expectedImpact,
    metrics: optionsData.A.actualImpact,
    consequence: optionsData.A.consequence,
  },
  B: {
    label: optionsData.B.label,
    summary: "Der Schnellzug erhält Vorrang, damit wichtige Verbindungen möglichst schnell weiterlaufen.",
    directEffect:
      "Der Schnellzug nutzt das nächste freie Zeitfenster und fährt vor anderen Zügen weiter.",
    sideEffects: [
      "Regionalzüge werden zurückgestellt und müssen später wieder in den Fahrplan eingefädelt werden.",
      "Einzelne Anschlüsse im Nahverkehr werden dadurch knapper.",
      "Nachfolgende Züge können sich an mehreren Stellen aufstauen.",
    ],
    expectedMetrics: optionsData.B.expectedImpact,
    metrics: optionsData.B.actualImpact,
    consequence: optionsData.B.consequence,
  },
  C: {
    label: optionsData.C.label,
    summary: "Der Interregio wartet kurz, damit der Engpass nicht zusätzlich belastet wird.",
    directEffect:
      "Der Konflikt am Engpass wird entschärft, weil ein Zug bewusst später weiterfährt.",
    sideEffects: [
      "Der zurückgehaltene Zug verliert sein geplantes Zeitfenster.",
      "Reisende in diesem Zug erreichen knappe Anschlüsse seltener.",
      "Der Zug muss sich später wieder in den dichten Fahrplan einordnen.",
    ],
    expectedMetrics: optionsData.C.expectedImpact,
    metrics: optionsData.C.actualImpact,
    consequence: optionsData.C.consequence,
  },
};
