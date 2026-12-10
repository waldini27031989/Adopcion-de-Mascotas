const formatter = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** "9 dic 2026, 14:05": date and time of an ISO timestamp in the user's locale. */
export function formatDateTime(iso: string): string {
  return formatter.format(new Date(iso));
}
