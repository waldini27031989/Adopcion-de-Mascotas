/** Lowercase, accent-free text used to compare and search (e.g. "Urkupiña" -> "urkupina"). */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

const LOWERCASE_WORDS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y']);

/** "VILLA DE LA CRUZ" -> "Villa de la Cruz": readable form of the upper-case zone names. */
export function toTitleCase(text: string): string {
  return text
    .toLocaleLowerCase('es')
    .split(/\s+/)
    .map((word, index) =>
      index > 0 && LOWERCASE_WORDS.has(word) ? word : word.charAt(0).toLocaleUpperCase('es') + word.slice(1),
    )
    .join(' ');
}
