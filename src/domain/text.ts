/** Lowercase, accent-free text used to compare and search (e.g. "Urkupiña" -> "urkupina"). */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}
