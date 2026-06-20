export const fmtDuration = (mins?: number) => {
  if (!mins) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
};

export const fmtTime = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
};

export const fmtRemaining = (positionSec: number, durationSec: number) => {
  const rem = Math.max(0, durationSec - positionSec);
  const m = Math.ceil(rem / 60);
  if (m < 60) return `${m}m left`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h}h ${mm}m left`;
};

export const cn = (...c: (string | false | null | undefined)[]) =>
  c.filter(Boolean).join(" ");
