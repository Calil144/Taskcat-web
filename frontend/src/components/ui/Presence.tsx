import { useContext, useEffect, useState, type ReactNode } from "react";
import { PresenceContext } from "../../contexts/PresenceContext";
import { motionDuration } from "../../utils/motion";

/** Retain the last open render until the CSS exit motion has completed. */
export default function Presence({ children }: { children: ReactNode }) {
  const parentClosing = useContext(PresenceContext);
  const [retained, setRetained] = useState(children);
  if (children && children !== retained) setRetained(children);
  const closing = !children || parentClosing;
  useEffect(() => {
    if (children) return;
    const timer = setTimeout(() => setRetained(null), motionDuration());
    return () => clearTimeout(timer);
  }, [children]);
  return retained ? <PresenceContext.Provider value={closing}>{children || retained}</PresenceContext.Provider> : null;
}
