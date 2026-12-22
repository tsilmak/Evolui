export function sortByIds<T extends { id: string }>(list: T[], ids: string[]): T[] {
  return [...list].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

export function updateById<T extends { id: string }>(
  list: T[],
  id: string,
  changes: Partial<T>
): T[] {
  return list.map((item) => (item.id === id ? { ...item, ...changes } : item));
}
