export function toDateTimeLocal(date: string | null | undefined): string {
  if (!date) return '';

  const parsedDate = new Date(date);

  const offset = parsedDate.getTimezoneOffset() * 60000;

  return new Date(parsedDate.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}