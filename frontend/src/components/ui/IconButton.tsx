import type { LucideIcon } from "lucide-react";
import "../../styles/IconButton.css";

interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  tooltip?: string | false;
  text?: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "default" | "destructive";
}

export default function IconButton({ icon: Icon, label, tooltip = label, text, onClick, disabled = false, variant = "default" }: IconButtonProps) {
  return <span className="icon-button-wrap">
    <button type="button" className={`icon-button icon-button-${variant}`} aria-label={label} onClick={onClick} disabled={disabled}>
      <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
      {text && <span className="icon-button-text">{text}</span>}
    </button>
    {tooltip !== false && <span className="icon-button-tooltip" role="tooltip">{tooltip}</span>}
  </span>;
}
