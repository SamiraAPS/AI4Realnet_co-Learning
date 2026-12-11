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
    label: "Störung vor Ort beheben lassen",
    summary: "Zug bleibt am Perron, kann danach aber möglicherweise weiterfahren",
    impact: { connections: 68, delay: 14, affected: 8 },
    consequence:
      "Die Türstörung wurde vor Ort behoben. Im tatsächlichen Verlauf dauerte die Behebung länger als erwartet. Der Zug blieb dadurch länger am Perron stehen und das Gleis war länger blockiert als prognostiziert. Dadurch konnten 68% der Anschlüsse gehalten werden. Die durchschnittliche Zusatzverspätung betrug 14 Minuten. 8 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  B: {
    label: "Zug vorübergehend aus der automatischen Planung nehmen",
    summary: "Unsichere Abfahrt wird aus der automatischen Planung genommen",
    impact: { connections: 62, delay: 12, affected: 14 },
    consequence:
      "Der Zug wurde vorübergehend aus der automatischen Planung genommen, damit das System nicht weiter mit einer unsicheren Abfahrt rechnet. Im tatsächlichen Verlauf blieb der Status des Zuges länger unklar. Dadurch musste der Betrieb rund um den stehenden Zug stärker manuell neu geordnet werden. 62% der Anschlüsse konnten gehalten werden. Die durchschnittliche Zusatzverspätung betrug 12 Minuten. 14 Züge waren dadurch von Folgeproblemen betroffen.",
  },
  C: {
    label: "Nachfolgende Züge vor dem Bahnhof zurückhalten",
    summary: "Nachfolgende Züge warten vor dem Bahnhof, um den Bahnhof kurzfristig zu entlasten",
    impact: { connections: 48, delay: 10, affected: 18 },
    consequence:
      "Nachfolgende Züge wurden vor dem Bahnhof zurückgehalten. Dadurch wurde der Bahnhof zunächst entlastet. Im tatsächlichen Verlauf war das spätere Wiedereinfädeln der wartenden Züge schwieriger als erwartet. Deshalb entstanden neue Konflikte im dichten Fahrplan. 48% der Anschlüsse konnten gehalten werden. Die durchschnittliche Zusatzverspätung betrug 10 Minuten. 18 Züge waren dadurch von Folgeproblemen betroffen.",
  },
};
