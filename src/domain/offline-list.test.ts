import type { ListDetail } from '@/api/list.types';
import { applyPendingOperations, type PendingItemOperation } from './offline-list';

const list: ListDetail = {
  id: 'list', name: 'Feira', shareToken: 'token', status: 'active', itemCount: 1, checkedCount: 0,
  totalCents: 500, checkedUnpricedCount: 0, finalTotalCents: null, createdAt: '2026-11-30T09:00:00Z', updatedAt: '2026-11-30T09:00:00Z', completedAt: null,
  items: [{ id: 'one', listId: 'list', name: 'Pão', qtyMilli: 1000, unit: 'UN', unitPriceCents: 500, category: 'padaria', notes: null, checked: false, createdAt: '2026-11-30T09:00:00Z', updatedAt: '2026-11-30T09:00:00Z' }],
};

test('applies queued creates, updates and deletes in order without changing category position', () => {
  const operations: PendingItemOperation[] = [
    { id: 'op1', listId: 'list', kind: 'create', itemId: 'two', payload: { id: 'two', name: 'Leite', qtyMilli: 1000, unit: 'UN', unitPriceCents: 200, category: 'laticinios', notes: null }, createdAt: '2026-11-30T10:00:00Z' },
    { id: 'op2', listId: 'list', kind: 'update', itemId: 'one', payload: { checked: true }, createdAt: '2026-11-30T10:01:00Z' },
    { id: 'op3', listId: 'list', kind: 'delete', itemId: 'two', payload: null, createdAt: '2026-11-30T10:02:00Z' },
  ];
  const result = applyPendingOperations(list, operations);
  expect(result.items.map((item) => item.id)).toEqual(['one']);
  expect(result.items[0].checked).toBe(true);
  expect(result.checkedCount).toBe(1);
  expect(result.totalCents).toBe(500);
});

test('keeps unknown prices out of totals after an offline update', () => {
  const result = applyPendingOperations(list, [{ id: 'op', listId: 'list', kind: 'update', itemId: 'one', payload: { unitPriceCents: null, checked: true }, createdAt: '2026-11-30T10:00:00Z' }]);
  expect(result.totalCents).toBe(0);
  expect(result.checkedUnpricedCount).toBe(1);
});
