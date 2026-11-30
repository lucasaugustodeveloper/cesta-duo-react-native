import type { ListDetail } from '@/api/list.types';
import type { PendingItemOperation } from '@/domain/offline-list';
import { replayPending } from './replay-pending';

const list = { id: 'list', items: [] } as unknown as ListDetail;
const operation: PendingItemOperation = {
  id: 'op', listId: 'list', kind: 'create', itemId: 'item',
  payload: { id: 'item', name: 'Pão', qtyMilli: 1000, unit: 'UN', unitPriceCents: 500, category: 'padaria', notes: null },
  createdAt: '2026-11-30T12:00:00Z',
};

test('removes queued operations only after a fresh snapshot is durable', async () => {
  const sequence: string[] = [];
  const api = {
    createItem: jest.fn(async () => { sequence.push('create'); return {} as never; }),
    updateItem: jest.fn(), deleteItem: jest.fn(),
    get: jest.fn(async () => { sequence.push('fetch'); return list; }),
  };
  await replayPending('list', [operation], api, async () => { sequence.push('snapshot'); }, async () => { sequence.push('remove'); });
  expect(sequence).toEqual(['create', 'fetch', 'snapshot', 'remove']);
});

test('keeps the operation queued if snapshot persistence fails', async () => {
  const api = { createItem: jest.fn(async () => ({} as never)), updateItem: jest.fn(), deleteItem: jest.fn(), get: jest.fn(async () => list) };
  const remove = jest.fn();
  await expect(replayPending('list', [operation], api, async () => { throw new Error('disk full'); }, remove)).rejects.toThrow('disk full');
  expect(remove).not.toHaveBeenCalled();
});
