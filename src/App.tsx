import { Presentation } from "./components/Presentation";
import { LanguageProvider } from "./content/LanguageContext";

export default function App() {
  return (
    <LanguageProvider>
      <Presentation />
    </LanguageProvider>
  );
}
