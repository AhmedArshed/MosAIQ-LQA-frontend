import type { Framework } from "@/interfaces/quality";

// Props for NewFrameworkModal component
export type Props = {
  isOpen: boolean;
  onClose: () => void;
  frameworks: Framework[];
  onSave?: (fw: Framework) => void;
  initial?: Framework | null;
};
