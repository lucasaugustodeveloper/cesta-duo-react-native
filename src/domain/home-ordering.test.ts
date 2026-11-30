import { groupListsByStatus } from './home-ordering';

describe('groupListsByStatus', () => {
  it('separates active and completed lists and sorts each by latest update', () => {
    const lists = [
      { id: 'old-active', status: 'active' as const, updatedAt: '2026-11-01T00:00:00Z' },
      { id: 'new-completed', status: 'completed' as const, updatedAt: '2026-11-29T00:00:00Z' },
      { id: 'new-active', status: 'active' as const, updatedAt: '2026-11-30T00:00:00Z' },
      { id: 'old-completed', status: 'completed' as const, updatedAt: '2026-11-02T00:00:00Z' },
    ];

    const result = groupListsByStatus(lists);

    expect(result.active.map((list) => list.id)).toEqual(['new-active', 'old-active']);
    expect(result.completed.map((list) => list.id)).toEqual(['new-completed', 'old-completed']);
    expect(lists.map((list) => list.id)).toEqual([
      'old-active', 'new-completed', 'new-active', 'old-completed',
    ]);
  });

  it('preserves the input order when update times are equal', () => {
    const lists = [
      { id: 'first', status: 'active' as const, updatedAt: '2026-11-30T00:00:00Z' },
      { id: 'second', status: 'active' as const, updatedAt: '2026-11-30T00:00:00Z' },
    ];

    expect(groupListsByStatus(lists).active.map((list) => list.id)).toEqual(['first', 'second']);
  });
});
