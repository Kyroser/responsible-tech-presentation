import { HelpPanel, Overview, ReferenceArchive, ReferenceModal } from "./Overlays";

interface OverlayHostProps {
  overviewOpen: boolean;
  helpOpen: boolean;
  archiveOpen: boolean;
  archiveFocus: string | null;
  activeReference: string | null;
  currentIndex: number;
  lightMode: boolean;
  onCloseOverview: () => void;
  onCloseHelp: () => void;
  onCloseArchive: () => void;
  onCloseReference: () => void;
  onSelectSlide: (index: number) => void;
  onOpenArchive: (focusId?: string | null) => void;
  onLightMode: () => void;
}

export default function OverlayHost({
  overviewOpen,
  helpOpen,
  archiveOpen,
  archiveFocus,
  activeReference,
  currentIndex,
  lightMode,
  onCloseOverview,
  onCloseHelp,
  onCloseArchive,
  onCloseReference,
  onSelectSlide,
  onOpenArchive,
  onLightMode,
}: OverlayHostProps) {
  return (
    <>
      <Overview open={overviewOpen} currentIndex={currentIndex} onClose={onCloseOverview} onSelect={onSelectSlide} />
      <ReferenceArchive
        key={archiveOpen ? archiveFocus ?? "all" : "closed"}
        open={archiveOpen}
        onClose={onCloseArchive}
        initialFocus={archiveFocus}
      />
      <ReferenceModal
        referenceId={activeReference}
        onClose={onCloseReference}
        onOpenArchive={() => onOpenArchive(activeReference)}
      />
      <HelpPanel
        open={helpOpen}
        onClose={onCloseHelp}
        lightMode={lightMode}
        onToggleLightMode={onLightMode}
      />
    </>
  );
}
