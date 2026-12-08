import { useEffect, useRef, useState, type PointerEvent } from "react";
import { updateBoardColor } from "../../services/kanbanService";
import { useToast } from "../../hooks/useToast";
import type { Board } from "../../types/kanban";
import Modal from "../ui/Modal";
import modalCat from "../../assets/cats/modal-cat.svg";

function hsvToHex(h: number, s: number, v: number) {
  const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
  const sectors = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${sectors.map(channel => Math.round((channel + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}

function hexToHsv(hex: string): [number, number, number] | null {
  const normalized = hex.replace(/^#/, "");
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(normalized)) return null;
  const full = normalized.length === 3 ? normalized.split("").map(value => value + value).join("") : normalized;
  const [r, g, b] = [0, 2, 4].map(index => parseInt(full.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  let hue = 0;
  if (delta) hue = max === r ? 60 * (((g - b) / delta) % 6) : max === g ? 60 * ((b - r) / delta + 2) : 60 * ((r - g) / delta + 4);
  if (hue < 0) hue += 360;
  return [hue, max === 0 ? 0 : delta / max, max];
}

function drawWheel(canvas: HTMLCanvasElement, value: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width, center = size / 2, radius = center - 1;
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - center, dy = y - center, distance = Math.hypot(dx, dy), index = (y * size + x) * 4;
    if (distance > radius) continue;
    const color = hsvToHex((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, Math.min(distance / radius, 1), value);
    image.data[index] = parseInt(color.slice(1, 3), 16);
    image.data[index + 1] = parseInt(color.slice(3, 5), 16);
    image.data[index + 2] = parseInt(color.slice(5, 7), 16);
    image.data[index + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

export default function BoardColorPicker({ board, token, onClose, onSaved }: { board: Board; token: string; onClose: () => void; onSaved: (color: string) => void }) {
  const toast = useToast();
  const [color, setColor] = useState(() => board.colorHex || getComputedStyle(document.documentElement).getPropertyValue("--color-board-default").trim());
  const [brightness, setBrightness] = useState(() => hexToHsv(color)?.[2] ?? 1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (canvasRef.current) drawWheel(canvasRef.current, brightness); }, [brightness]);

  function pickColor(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width) - canvas.width / 2;
    const y = (event.clientY - rect.top) * (canvas.height / rect.height) - canvas.height / 2;
    const radius = canvas.width / 2 - 1;
    if (Math.hypot(x, y) > radius) return;
    const hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
    setColor(hsvToHex(hue, Math.min(Math.hypot(x, y) / radius, 1), brightness));
  }

  function changeHex(value: string) {
    setColor(value);
    setError("");
    const hsv = hexToHsv(value);
    if (hsv) setBrightness(hsv[2]);
  }

  function handleWheelKey(event: React.KeyboardEvent<HTMLCanvasElement>) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const hsv = hexToHsv(color) ?? [0, 1, brightness];
    const [hue, saturation] = hsv;
    const nextHue = (hue + (event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1) * 5 + 360) % 360;
    setColor(hsvToHex(nextHue, saturation, brightness));
  }

  async function save() {
    if (!/^#[\da-f]{6}$/i.test(color)) { setError("Informe uma cor hexadecimal válida, por exemplo #bd5adb."); return; }
    if (saving) return;
    setSaving(true); setError("");
    try {
      await updateBoardColor(token, board.id, color);
      onSaved(color);
      toast.success("Cor do quadro atualizada.");
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Não foi possível alterar a cor do quadro.";
      setError(message); toast.error(message);
    } finally { setSaving(false); }
  }

  return <Modal open onClose={() => { if (!saving) onClose(); }} title="Editar Cor" className="workspace-color-dialog">
    <div className="workspace-color-picker">
      <canvas ref={canvasRef} width={220} height={220} className="workspace-color-wheel" role="slider" tabIndex={0} aria-label="Roda de cores" aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.round(hexToHsv(color)?.[0] ?? 0)} aria-valuetext={color} onKeyDown={handleWheelKey} onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); pickColor(event); }} onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) pickColor(event); }} />
      <div className="workspace-color-controls"><label htmlFor={`board-color-${board.id}`}>Hexadecimal</label><div className="workspace-color-hex"><span style={{ backgroundColor: /^#[\da-f]{6}$/i.test(color) ? color : board.colorHex }} /><input id={`board-color-${board.id}`} value={color} onChange={event => changeHex(event.target.value)} placeholder="Ex.: #bd5adb" aria-invalid={Boolean(error)} /></div><label htmlFor={`board-brightness-${board.id}`}>Brilho</label><input id={`board-brightness-${board.id}`} type="range" min="0.15" max="1" step="0.01" value={brightness} onChange={event => { const next = Number(event.target.value); setBrightness(next); const hsv = hexToHsv(color); if (hsv) setColor(hsvToHex(hsv[0], hsv[1], next)); }} /><p className="workspace-color-preview" style={{ backgroundColor: /^#[\da-f]{6}$/i.test(color) ? color : "transparent" }} aria-label={`Prévia ${color}`} /></div>
      {error && <p className="workspace-color-error" role="alert">{error}</p>}
      <img className="workspace-modal-cat" src={modalCat} alt="" aria-hidden="true" />
      <button type="button" className="workspace-modal-submit" disabled={saving} onClick={() => void save()}>{saving ? "Salvando..." : "Confirmar"}</button>
    </div>
  </Modal>;
}
