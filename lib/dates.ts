// El servidor corre en UTC: todas las fechas se muestran y se leen en hora
// argentina (UTC-3, sin horario de verano).
const TZ = "America/Argentina/Buenos_Aires";

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-AR", { timeZone: TZ, ...options }).format(date);

export const formatDay = (d: Date) => format(d, { weekday: "long", day: "numeric", month: "long" });
export const formatShort = (d: Date) => format(d, { day: "2-digit", month: "2-digit" });
export const formatTime = (d: Date) => format(d, { hour: "2-digit", minute: "2-digit", hour12: false });
export const formatDayTime = (d: Date) => `${formatDay(d)}, ${formatTime(d)} hs`;
export const monthShort = (d: Date) => format(d, { month: "short" }).replace(".", "");
export const dayNumber = (d: Date) => format(d, { day: "numeric" });

export function timeAgo(date: Date, now = new Date()) {
  const minutes = Math.max(0, Math.round((now.getTime() - date.getTime()) / 60_000));
  if (minutes < 1) return "recién";
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.round(hours / 24);
  return days === 1 ? "ayer" : `hace ${days} días`;
}

/** Valor de <input type="datetime-local"> (hora argentina) → Date. */
export function fromLocalInput(value: string) {
  return value ? new Date(`${value}:00-03:00`) : null;
}

export function toLocalInput(date: Date | null | undefined) {
  if (!date) return "";
  return new Date(date.getTime() - 3 * 3_600_000).toISOString().slice(0, 16);
}

export function startOfToday(now = new Date()) {
  const local = new Date(now.getTime() - 3 * 3_600_000).toISOString().slice(0, 10);
  return new Date(`${local}T00:00:00-03:00`);
}
