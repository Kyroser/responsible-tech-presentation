interface PresentationExportSlide {
  kind: "content" | "divider";
  section: string;
  title: string;
  bullets: string[];
  body: string;
  notes: string;
}

interface PresentationExportData {
  title: string;
  subtitle: string;
  slides: PresentationExportSlide[];
}

interface Window {
  __PRESENTATION__?: PresentationExportData;
  PptxGenJS?: new () => any;
}
