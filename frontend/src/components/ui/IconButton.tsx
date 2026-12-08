import { useId } from "react";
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
  const tooltipId = useId();
  return <span className="icon-button-wrap">
    <button type="button" className={`icon-button icon-button-${variant}`} aria-label={label} aria-describedby={tooltip !== false ? tooltipId : undefined} onClick={onClick} disabled={disabled}>
      <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
      {text && <span className="icon-button-text">{text}</span>}
    </button>
    {tooltip !== false && <span id={tooltipId} className="icon-button-tooltip" role="tooltip">{tooltip}</span>}
  </span>;
}
