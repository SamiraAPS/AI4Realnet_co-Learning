export type OptionKey = "A" | "B" | "C";

export const optionsData: Record<
  OptionKey,
  {
    label: string;
    summary: string;
    impact: {
      connections: number;
      delay: number;
      affected: number;
    };
    consequence: string;
  }
> = {
  A: {
    label: "InterCity von Olten nach Basel via Läufelfingen umleiten",
    summary: "Hohe Anschlussquote, längere Zusatzverspätung",
    impact: { connections: 68, delay: 22, affected: 6 },
    consequence: "Die Nebenstrecke wurde erfolgreich als Umleitung genutzt. Aufgrund der reduzierten Geschwindigkeit dauerte die Fahrt jedoch länger als geplant. Dadurch konnten 68% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 22 Minuten. 6 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  B: {
    label: "Schnellzug von Zürich nach Basel priorisieren",
    summary: "Geringe Zusatzverspätung, viele Züge mit Folgeproblemen",
    impact: { connections: 60, delay: 5, affected: 17 },
    consequence: "Der Schnellzug wurde erfolgreich priorisiert und konnte wichtige internationale Verbindungen erreichen. Dies brachte jedoch den Fahrplan des Regionalverkehrs durcheinander. Dadurch konnten 60% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 5 Minuten. 17 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  C: {
    label: "Interregio von Basel nach Olten 10' zurückhalten",
    summary: "Wenige Züge mit Folgeproblemen, mittlere Zusatzverspätung",
    impact: { connections: 45, delay: 18, affected: 4 },
    consequence: "Der Zug wurde erfolgreich um 10 Minuten zurückgehalten. Dadurch wurde der belastete Abschnitt zunächst entlastet. Im weiteren Verlauf verlor der Zug jedoch sein geplantes Zeitfenster und musste sich hinter langsameren Zügen einreihen. Dadurch konnten 45% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 18 Minuten. 4 Züge waren von Folgeproblemen betroffen.",
  },
};
