/**
 * The address with one filter changed, or null if nothing would change.
 * Callers must not navigate on null, or the page can reload itself endlessly.
 */
export const searchUrl = (
  pathname: string,
  current: string,
  key: string,
  value: string,
): string | null => {
  const params = new URLSearchParams(current);
  if ((params.get(key) ?? "") === value) return null;

  if (value) params.set(key, value);
  else params.delete(key);

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
};

/**
 * A Supabase `or` filter that finds the text in any of the columns. The text is
 * quoted because a comma or bracket would otherwise be read as filter syntax.
 */
export const matchesAny = (columns: string[], text: string): string => {
  const quoted = `"%${text.replace(/[\\"]/g, "\\$&")}%"`;
  return columns.map((column) => `${column}.ilike.${quoted}`).join(",");
};
