export type ActId = "I" | "II" | "III" | "IV" | "V" | "VI" | "VII";

export type SlideLayout =
  | "opening"
  | "editorial"
  | "split"
  | "data"
  | "compare"
  | "case"
  | "framework"
  | "quote"
  | "closing"
  | "references";

export type VisualKind =
  | "orbit"
  | "threshold"
  | "splitfield"
  | "layers"
  | "network"
  | "compass"
  | "spiral"
  | "principles"
  | "balance"
  | "path"
  | "equity"
  | "rights"
  | "codex"
  | "loop"
  | "datastream"
  | "vault"
  | "consent"
  | "filter"
  | "panopticon"
  | "breach"
  | "casefile"
  | "sorting"
  | "biasloop"
  | "dataset"
  | "facegrid"
  | "domains"
  | "glassbox"
  | "humanloop"
  | "risk"
  | "access"
  | "inclusive"
  | "darkpattern"
  | "attention"
  | "wellbeing"
  | "autonomy"
  | "shield"
  | "safety"
  | "transparency"
  | "accountability"
  | "carbon"
  | "supply"
  | "framework"
  | "generative"
  | "deepfake"
  | "control"
  | "governance"
  | "engineer"
  | "checklist"
  | "horizon"
  | "archive";

export interface Point {
  term: string;
  text: string;
}

export interface Metric {
  value: string;
  label: string;
  detail?: string;
}

export interface Panel {
  label: string;
  title: string;
  text: string;
}

export interface Step {
  num: string;
  title: string;
  text: string;
}

export interface VisualSpec {
  kind: VisualKind;
  code: string;
  label: string;
  meta?: string;
  value?: string;
  caption: string;
}

export interface Slide {
  n: number;
  act: ActId;
  section: string;
  eyebrow: string;
  title: string;
  titleAccent?: string;
  thesis: string;
  body: string[];
  points?: Point[];
  metrics?: Metric[];
  panels?: Panel[];
  quote?: { text: string; attribution: string };
  note?: { label: string; title: string; text: string };
  steps?: Step[];
  question?: string;
  sources: string[];
  layout: SlideLayout;
  visual: VisualSpec;
}

export interface ActMeta {
  id: ActId;
  title: string;
  subtitle: string;
  range: string;
  accent: string;
  accentSoft: string;
  atmosphere: string;
}

export interface Reference {
  id: string;
  authors: string;
  year: string;
  title: string;
  publisher: string;
  url?: string;
  doi?: string;
  short: string;
  tags: ActId[];
  core?: boolean;
}
