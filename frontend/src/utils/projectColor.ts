import type { CSSProperties } from "react";
/** Keep user color intact as an accent; text remains on a theme surface. */
export function projectColorStyle(color?: string): CSSProperties {
  return { "--project-color": color && /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(color) ? color : "var(--color-primary)" } as CSSProperties;
}
