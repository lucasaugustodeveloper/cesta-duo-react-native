import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import type { ListDetail, ListSummary } from '@/api/list.types';
import type { PendingItemOperation } from '@/domain/offline-list';

type Db = Awaited<ReturnType<typeof SQLite.openDatabaseAsync>>;
let database: Promise<Db> | undefined;

async function db() {
  database ??= SQLite.openDatabaseAsync('cesta-duo-lists.db').then(async (opened) => {
    await opened.execAsync('CREATE TABLE IF NOT EXISTS list_snapshots (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS home_snapshot (id INTEGER PRIMARY KEY NOT NULL, data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS item_outbox (sequence INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, list_id TEXT NOT NULL, data TEXT NOT NULL);');
    return opened;
  });
  return database;
}

export async function readHomeSnapshot(): Promise<ListSummary[] | null> {
  if (Platform.OS === 'web') return webRead<ListSummary[]>('cesta:home');
  const row = await (await db()).getFirstAsync<{ data: string }>('SELECT data FROM home_snapshot WHERE id = 1');
  if (!row) return null;
  try { return JSON.parse(row.data) as ListSummary[]; } catch { return null; }
}

export async function writeHomeSnapshot(lists: readonly ListSummary[]): Promise<void> {
  if (Platform.OS === 'web') { globalThis.localStorage?.setItem('cesta:home', JSON.stringify(lists)); return; }
  await (await db()).runAsync('INSERT OR REPLACE INTO home_snapshot (id, data) VALUES (1, ?)', JSON.stringify(lists));
}

function webRead<T>(key: string): T | null {
  const raw = globalThis.localStorage?.getItem(key);
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

export async function readSnapshot(listId: string): Promise<ListDetail | null> {
  if (Platform.OS === 'web') return webRead<ListDetail>(`cesta:snapshot:${listId}`);
  const row = await (await db()).getFirstAsync<{ data: string }>('SELECT data FROM list_snapshots WHERE id = ?', listId);
  if (!row) return null;
  try { return JSON.parse(row.data) as ListDetail; } catch { return null; }
}

export async function writeSnapshot(list: ListDetail): Promise<void> {
  if (Platform.OS === 'web') { globalThis.localStorage?.setItem(`cesta:snapshot:${list.id}`, JSON.stringify(list)); return; }
  await (await db()).runAsync('INSERT OR REPLACE INTO list_snapshots (id, data) VALUES (?, ?)', list.id, JSON.stringify(list));
}

export async function readPending(listId: string): Promise<PendingItemOperation[]> {
  if (Platform.OS === 'web') return webRead<PendingItemOperation[]>(`cesta:outbox:${listId}`) ?? [];
  const rows = await (await db()).getAllAsync<{ data: string }>('SELECT data FROM item_outbox WHERE list_id = ? ORDER BY sequence', listId);
  return rows.flatMap((row) => { try { return [JSON.parse(row.data) as PendingItemOperation]; } catch { return []; } });
}

export async function enqueueOperation(operation: PendingItemOperation): Promise<void> {
  if (Platform.OS === 'web') {
    const queued = await readPending(operation.listId);
    globalThis.localStorage?.setItem(`cesta:outbox:${operation.listId}`, JSON.stringify([...queued, operation]));
    return;
  }
  await (await db()).runAsync('INSERT OR IGNORE INTO item_outbox (id, list_id, data) VALUES (?, ?, ?)', operation.id, operation.listId, JSON.stringify(operation));
}

export async function removeOperation(operation: PendingItemOperation): Promise<void> {
  if (Platform.OS === 'web') {
    const queued = await readPending(operation.listId);
    globalThis.localStorage?.setItem(`cesta:outbox:${operation.listId}`, JSON.stringify(queued.filter((entry) => entry.id !== operation.id)));
    return;
  }
  await (await db()).runAsync('DELETE FROM item_outbox WHERE id = ?', operation.id);
}
