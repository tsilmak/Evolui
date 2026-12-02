export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function updateById<T extends { id: string }>(
  list: T[],
  id: string,
  changes: Partial<T>
): T[] {
  return list.map((item) => (item.id === id ? { ...item, ...changes } : item));
}
