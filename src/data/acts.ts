import type { ActId, ActMeta } from "../types";

export const ACTS: Record<ActId, ActMeta> = {
  I: {
    id: "I",
    title: "The Technology We Create",
    subtitle: "Power, intention and the myth of neutral code",
    range: "01—07",
    accent: "#ff5c35",
    accentSoft: "rgba(255, 92, 53, 0.16)",
    atmosphere: "Ember",
  },
  II: {
    id: "II",
    title: "The Foundations of Ethical Design",
    subtitle: "Principles for judging what a system does",
    range: "08—14",
    accent: "#e8b56b",
    accentSoft: "rgba(232, 181, 107, 0.16)",
    atmosphere: "Brass",
  },
  III: {
    id: "III",
    title: "Privacy, Data and Surveillance",
    subtitle: "The human consequences of datafication",
    range: "15—21",
    accent: "#82cbdc",
    accentSoft: "rgba(130, 203, 220, 0.16)",
    atmosphere: "Cold Water",
  },
  IV: {
    id: "IV",
    title: "AI, Algorithms and Fairness",
    subtitle: "How automated judgment distributes harm",
    range: "22—29",
    accent: "#c7ed5b",
    accentSoft: "rgba(199, 237, 91, 0.14)",
    atmosphere: "Signal Green",
  },
  V: {
    id: "V",
    title: "Human-Centered and Inclusive Software",
    subtitle: "Attention, dignity and the design of choice",
    range: "30—35",
    accent: "#ff8f9f",
    accentSoft: "rgba(255, 143, 159, 0.15)",
    atmosphere: "Flesh & Neon",
  },
  VI: {
    id: "VI",
    title: "Responsible Engineering",
    subtitle: "Safety, security, accountability and limits",
    range: "36—42",
    accent: "#85a9ff",
    accentSoft: "rgba(133, 169, 255, 0.15)",
    atmosphere: "Blueprint",
  },
  VII: {
    id: "VII",
    title: "The Future and Our Responsibility",
    subtitle: "Synthetic media, governance and the choice ahead",
    range: "43—50",
    accent: "#c0a1ff",
    accentSoft: "rgba(192, 161, 255, 0.15)",
    atmosphere: "Violet Hour",
  },
};

export const ACT_ORDER: ActId[] = ["I", "II", "III", "IV", "V", "VI", "VII"];
