import { useEffect, useRef, useState } from "react";
import { FileDown, Presentation } from "lucide-react";
import { useLanguage } from "../content/languageContext";
import { buildPresentationData } from "../export/presentationData";

type Busy = "pdf" | "ppt" | null;

export function ExportBar() {
  const { content } = useLanguage();
  const { ui } = content;
  const [busy, setBusy] = useState<Busy>(null);
  const [toast, setToast] = useState("");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 4200);
  };

  const data = () => buildPresentationData(content);

  const downloadPdf = async () => {
    if (busy) return;
    setBusy("pdf");
    try {
      const { printPresentation } = await import("../export/print");
      await printPresentation(data(), ui);
      showToast(ui.exportPdfSuccess);
    } catch {
      showToast(ui.exportError);
    } finally {
      setBusy(null);
    }
  };

  const downloadPpt = async () => {
    if (busy) return;
    setBusy("ppt");
    try {
      const { exportPowerPoint } = await import("../export/pptx");
      await exportPowerPoint(data(), ui);
      showToast(ui.exportPptSuccess);
    } catch (error) {
      const message = error instanceof Error && /PptxGenJS|load/i.test(error.message) ? ui.exportCdnError : ui.exportError;
      showToast(message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="export-bar" role="group" aria-label={ui.exportBarLabel}>
      <div className="export-bar__actions">
        <button
          type="button"
          className="export-button"
          onClick={downloadPdf}
          disabled={Boolean(busy)}
          aria-label={ui.exportPdf}
          aria-busy={busy === "pdf"}
          aria-describedby="export-pdf-note"
        >
          <FileDown size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>{busy === "pdf" ? ui.exportBusyPdf : ui.exportPdf}</span>
        </button>
        <button
          type="button"
          className="export-button"
          onClick={downloadPpt}
          disabled={Boolean(busy)}
          aria-label={ui.exportPpt}
          aria-busy={busy === "ppt"}
          aria-describedby="export-ppt-note"
        >
          <Presentation size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>{busy === "ppt" ? ui.exportBusyPpt : ui.exportPpt}</span>
        </button>
      </div>
      <p id="export-pdf-note" className="sr-only">{ui.exportPdfHint}</p>
      <p id="export-ppt-note" className="export-bar__note">{ui.exportPptHint}</p>
      <span className="toast" role="status" aria-live="polite">{toast}</span>
    </div>
  );
}
