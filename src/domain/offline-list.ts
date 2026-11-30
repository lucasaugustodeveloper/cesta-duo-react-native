import type { CreateItemInput, ListDetail, ShoppingItem, UpdateItemInput } from '@/api/list.types';
import { lineEstimateCents } from './shopping-items';

export type PendingItemOperation =
  | { id: string; listId: string; kind: 'create'; itemId: string; payload: CreateItemInput; createdAt: string }
  | { id: string; listId: string; kind: 'update'; itemId: string; payload: UpdateItemInput; createdAt: string }
  | { id: string; listId: string; kind: 'delete'; itemId: string; payload: null; createdAt: string };

export function applyPendingOperations(base: ListDetail, operations: readonly PendingItemOperation[]): ListDetail {
  const items = [...base.items];
  for (const operation of operations) {
    if (operation.listId !== base.id) continue;
    const index = items.findIndex((item) => item.id === operation.itemId);
    if (operation.kind === 'create' && index < 0) {
      items.push({ ...operation.payload, listId: base.id, checked: false, createdAt: operation.createdAt, updatedAt: operation.createdAt });
    } else if (operation.kind === 'update' && index >= 0) {
      items[index] = { ...items[index], ...operation.payload, updatedAt: operation.createdAt } as ShoppingItem;
    } else if (operation.kind === 'delete' && index >= 0) {
      items.splice(index, 1);
    }
  }
  return {
    ...base, items, itemCount: items.length, checkedCount: items.filter((item) => item.checked).length,
    checkedUnpricedCount: items.filter((item) => item.checked && item.unitPriceCents === null).length,
    totalCents: items.reduce((sum, item) => sum + (lineEstimateCents(item.qtyMilli, item.unitPriceCents) ?? 0), 0),
  };
}
