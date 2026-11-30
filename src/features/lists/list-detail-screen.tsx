import NetInfo from '@react-native-community/netinfo';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listsApi } from '@/api/lists';
import type { CreateItemInput, ListSummary, ShoppingItem } from '@/api/list.types';
import { ItemSheet } from '@/features/items/item-sheet';
import { ListDetailView } from '@/features/lists/list-detail-view';
import { applyPendingOperations, type PendingItemOperation } from '@/domain/offline-list';
import { formatBRL, lineEstimateCents, parsePriceCents } from '@/domain/shopping-items';
import { enqueueOperation, readHomeSnapshot, readPending, readSnapshot, removeOperation, writeHomeSnapshot, writeSnapshot } from '@/storage/offline-lists';
import { replayPending } from '@/storage/replay-pending';
import { colors, spacing, touchTarget } from '@/theme/tokens';

export default function ListDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['list', id], queryFn: async () => {
    const connection = await NetInfo.fetch?.();
    if (connection?.isConnected === false || connection?.isInternetReachable === false) {
      const cached = await readSnapshot(id);
      if (cached) return applyPendingOperations(cached, await readPending(id));
    }
    try {
      const fresh = await listsApi.get(id);
      await writeSnapshot(fresh);
      return applyPendingOperations(fresh, await readPending(id));
    } catch (error) {
      const snapshot = await readSnapshot(id);
      if (!snapshot) throw error;
      return applyPendingOperations(snapshot, await readPending(id));
    }
  }, enabled: !!id, retry: false });
  const [online, setOnline] = useState(true);
  const [editing, setEditing] = useState<ShoppingItem | null | 'new'>(null);
  const [formDirty, setFormDirty] = useState(false);
  const [quickPrice, setQuickPrice] = useState<{ item: ShoppingItem; value: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const flushing = useRef<Promise<void> | null>(null);
  const list = query.data;

  useEffect(() => NetInfo.addEventListener((state) => {
    setOnline(state.isConnected !== false && state.isInternetReachable !== false);
  }), []);

  async function flushPending() {
    if (flushing.current) return flushing.current;
    const run = (async () => {
      setPending(true);
      try {
        const operations = await readPending(id);
        const fresh = await replayPending(id, operations, listsApi, writeSnapshot, removeOperation);
        const remaining = await readPending(id);
        setQueuedCount(remaining.length);
        const projected = applyPendingOperations(fresh, remaining);
        client.setQueryData(['list', id], projected);
        const summaries = await listsApi.list();
        const projectedSummaries = summaries.map((summary) => summary.id === id ? {
          ...summary, itemCount: projected.itemCount, checkedCount: projected.checkedCount,
          totalCents: projected.totalCents, checkedUnpricedCount: projected.checkedUnpricedCount,
        } : summary);
        await writeHomeSnapshot(projectedSummaries);
        client.setQueryData(['lists'], projectedSummaries);
      } catch (error) {
        setQueuedCount((await readPending(id)).length);
        setNotice(error instanceof Error ? error.message : 'Não foi possível sincronizar.');
      } finally {
        setPending(false);
      }
    })();
    flushing.current = run;
    try { await run; } finally { flushing.current = null; }
  }

  useEffect(() => {
    if (online && list) { void flushPending(); }
    // Running on connectivity change or first load is sufficient; new writes call flush directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, id, !!list]);

  useEffect(() => { void readPending(id).then((operations) => setQueuedCount(operations.length)); }, [id]);

  async function queue(operation: PendingItemOperation) {
    if (!list) throw new Error('A lista ainda não carregou.');
    await enqueueOperation(operation);
    setQueuedCount((count) => count + 1);
    const projected = applyPendingOperations(client.getQueryData<typeof list>(['list', id]) ?? list, [operation]);
    client.setQueryData(['list', id], projected);
    const home = client.getQueryData<ListSummary[]>(['lists']) ?? await readHomeSnapshot();
    if (home) {
      const nextHome = home.map((summary) => summary.id === id ? {
        ...summary, itemCount: projected.itemCount, checkedCount: projected.checkedCount,
        totalCents: projected.totalCents, checkedUnpricedCount: projected.checkedUnpricedCount,
      } : summary);
      await writeHomeSnapshot(nextHome);
      client.setQueryData(['lists'], nextHome);
    }
    if (online) {
      const inFlight = flushing.current;
      if (inFlight) void inFlight.then(() => flushPending());
      else void flushPending();
    }
  }

  async function save(values: Omit<CreateItemInput, 'id'>) {
    if (!list) throw new Error('A lista ainda não carregou.');
    const now = new Date().toISOString();
    const operation: PendingItemOperation = editing && editing !== 'new'
      ? { id: Crypto.randomUUID(), listId: id, kind: 'update', itemId: editing.id, payload: values, createdAt: now }
      : { id: Crypto.randomUUID(), listId: id, kind: 'create', itemId: Crypto.randomUUID(), payload: { ...values, id: '' }, createdAt: now };
    if (operation.kind === 'create') operation.payload.id = operation.itemId;
    await queue(operation);
  }

  function check(item: ShoppingItem) {
    void queue({ id: Crypto.randomUUID(), listId: id, kind: 'update', itemId: item.id, payload: { checked: !item.checked }, createdAt: new Date().toISOString() })
      .then(() => {
        if (!item.checked && (item.unitPriceCents === null || (item.unit === 'KG' && item.qtyMilli === 0))) {
          Alert.alert('Completar dados do item?', `${item.name} está sem ${item.unitPriceCents === null ? 'preço' : 'peso'}.`, [
            { text: 'Pular' }, { text: 'Preencher', onPress: () => setEditing(item) },
          ]);
        }
      }).catch((error: Error) => setNotice(error.message));
  }

  function deleteItem(item: ShoppingItem) {
    Alert.alert('Excluir item?', item.name, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => { void queue({ id: Crypto.randomUUID(), listId: id, kind: 'delete', itemId: item.id, payload: null, createdAt: new Date().toISOString() }).catch((error: Error) => setNotice(error.message)); } },
    ]);
  }

  function adjustQuantity(item: ShoppingItem, deltaMilli: number) {
    const qtyMilli = Math.max(item.unit === 'UN' ? 1000 : 0, item.qtyMilli + deltaMilli);
    void queue({ id: Crypto.randomUUID(), listId: id, kind: 'update', itemId: item.id, payload: { qtyMilli }, createdAt: new Date().toISOString() })
      .catch((error: Error) => setNotice(error.message));
  }

  function saveQuickPrice() {
    if (!quickPrice) return;
    const unitPriceCents = quickPrice.value.trim() ? parsePriceCents(quickPrice.value) : null;
    if (quickPrice.value.trim() && (!unitPriceCents || unitPriceCents <= 0)) { setNotice('Informe um preço válido.'); return; }
    void queue({ id: Crypto.randomUUID(), listId: id, kind: 'update', itemId: quickPrice.item.id, payload: { unitPriceCents }, createdAt: new Date().toISOString() })
      .then(() => setQuickPrice(null)).catch((error: Error) => setNotice(error.message));
  }

  function finish() {
    if (!online) { setNotice('Finalizar compra requer conexão.'); return; }
    if (!list) return;
    const spent = list.items.filter((item) => item.checked).reduce((total, item) => total + (lineEstimateCents(item.qtyMilli, item.unitPriceCents) ?? 0), 0);
    Alert.alert('Finalizar compra?', `${list.checkedCount} marcados · ${list.itemCount - list.checkedCount} não marcados\nGasto: ${formatBRL(spent)}`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Finalizar', onPress: () => { void (async () => {
        await flushPending();
        if ((await readPending(id)).length > 0) { setNotice('Há alterações aguardando sincronização. Tente novamente quando forem enviadas.'); return; }
        await listsApi.finalize(id);
        await client.invalidateQueries({ queryKey: ['list', id] });
        const summaries = await listsApi.list();
        await writeHomeSnapshot(summaries);
        client.setQueryData(['lists'], summaries);
      })().catch((error: Error) => setNotice(error.message)); } },
    ]);
  }

  function closeItemSheet() {
    if (!formDirty) { setEditing(null); return; }
    Alert.alert('Descartar alterações?', 'As alterações deste item não serão salvas.', [
      { text: 'Continuar editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => setEditing(null) },
    ]);
  }

  return <SafeAreaView style={styles.screen}>
    {query.isPending && <Text style={styles.message}>Carregando lista…</Text>}
    {query.isError && !list && <View style={styles.error}><Text style={styles.message}>Não foi possível carregar a lista.</Text><Pressable accessibilityRole="button" onPress={() => { void query.refetch(); }} style={styles.retry}><Text style={styles.message}>Tentar novamente</Text></Pressable></View>}
    {list && <ListDetailView list={list} online={online} syncState={!online ? (queuedCount ? 'offline-pending' : 'offline') : pending || queuedCount ? 'pending' : 'synced'} onBack={() => router.dismissTo('/')} onShare={() => { void Share.share({ message: list.shareToken }); }} onAdd={() => setEditing('new')} onEdit={setEditing} onCheck={check} onDelete={deleteItem} onAdjustQuantity={adjustQuantity} onQuickPrice={(item) => setQuickPrice({ item, value: item.unitPriceCents === null ? '' : `${Math.floor(item.unitPriceCents / 100)},${String(item.unitPriceCents % 100).padStart(2, '0')}` })} onFinalize={finish} />}
    {notice && <Pressable accessibilityRole="button" accessibilityLabel="Fechar aviso" onPress={() => setNotice(null)} style={styles.notice}><Text style={styles.message}>{notice}</Text></Pressable>}
    <Modal visible={editing !== null} animationType="slide" transparent onRequestClose={closeItemSheet}>
      <View style={styles.overlay}><ItemSheet key={editing === 'new' ? 'new' : editing?.id ?? 'none'} item={editing && editing !== 'new' ? editing : undefined} onDirtyChange={setFormDirty} onClose={() => setEditing(null)} onSave={save} /></View>
    </Modal>
    <Modal visible={quickPrice !== null} animationType="slide" transparent onRequestClose={() => setQuickPrice(null)}>
      <View style={styles.overlay}><View style={styles.quickSheet}>
        <Text style={styles.message}>Preço de {quickPrice?.item.name}</Text>
        <TextInput accessibilityLabel="Preço unitário" keyboardType="decimal-pad" value={quickPrice?.value ?? ''} onChangeText={(value) => setQuickPrice((current) => current ? { ...current, value } : null)} style={styles.quickInput} />
        <Pressable accessibilityRole="button" accessibilityLabel="Salvar preço" onPress={saveQuickPrice} style={styles.retry}><Text style={styles.message}>Salvar preço</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Cancelar preço" onPress={() => setQuickPrice(null)} style={styles.retry}><Text style={styles.message}>Cancelar</Text></Pressable>
      </View></View>
    </Modal>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  message: { color: colors.text, fontSize: 16 },
  error: { padding: spacing.lg, gap: spacing.md },
  retry: { minHeight: touchTarget, justifyContent: 'center' },
  notice: { padding: spacing.md, backgroundColor: colors.surface },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#0009' },
  quickSheet: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  quickInput: { minHeight: touchTarget, borderWidth: 1, borderColor: colors.border, color: colors.text, paddingHorizontal: spacing.md },
});
