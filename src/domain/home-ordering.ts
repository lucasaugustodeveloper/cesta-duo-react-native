export interface HomeListOrder {
  id: string;
  status: 'active' | 'completed';
  updatedAt: string;
}

export function groupListsByStatus<T extends HomeListOrder>(lists: readonly T[]): {
  active: T[];
  completed: T[];
} {
  const active: T[] = [];
  const completed: T[] = [];

  for (const list of lists) {
    (list.status === 'active' ? active : completed).push(list);
  }

  const newestFirst = (left: T, right: T) =>
    Date.parse(right.updatedAt) - Date.parse(left.updatedAt);

  active.sort(newestFirst);
  completed.sort(newestFirst);

  return { active, completed };
}
