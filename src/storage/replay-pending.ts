import type { ListDetail } from '@/api/list.types';
import type { listsApi } from '@/api/lists';
import type { PendingItemOperation } from '@/domain/offline-list';

type ReplayApi = Pick<typeof listsApi, 'createItem' | 'updateItem' | 'deleteItem' | 'get'>;

export async function replayPending(
  listId: string,
  operations: readonly PendingItemOperation[],
  api: ReplayApi,
  writeSnapshot: (list: ListDetail) => Promise<void>,
  removeOperation: (operation: PendingItemOperation) => Promise<void>,
): Promise<ListDetail> {
  for (const operation of operations) {
    if (operation.kind === 'create') await api.createItem(listId, operation.payload);
    else if (operation.kind === 'update') await api.updateItem(listId, operation.itemId, operation.payload);
    else await api.deleteItem(listId, operation.itemId);
  }
  const fresh = await api.get(listId);
  await writeSnapshot(fresh);
  for (const operation of operations) await removeOperation(operation);
  return fresh;
}
