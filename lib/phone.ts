// Seguro para usar en cliente y servidor.

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

/** Número argentino como lo espera wa.me (549 + característica + número). */
export function toWhatsAppNumber(value: string) {
  let d = digitsOnly(value);
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("54")) return d.startsWith("549") ? d : `549${d.slice(2)}`;
  d = d.replace(/^0/, "");
  // "15 xxxx-xxxx" sin característica: se asume Buenos Aires.
  if (d.length === 10 && d.startsWith("15")) d = `11${d.slice(2)}`;
  if (d.length === 8) d = `11${d}`;
  return `549${d}`;
}

export function whatsappLink(phone: string, text?: string) {
  const base = `https://wa.me/${toWhatsAppNumber(phone)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Enlace para llamar: los fijos sin característica son de Buenos Aires (11). */
export function telLink(value: string) {
  return `tel:+${toWhatsAppNumber(value).replace(/^549/, "54")}`;
}

export function isValidPhone(value: string) {
  const d = digitsOnly(value);
  return d.length >= 8 && d.length <= 15;
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
