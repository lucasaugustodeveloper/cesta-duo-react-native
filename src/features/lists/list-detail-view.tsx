import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ListDetail, ShoppingItem } from '@/api/list.types';
import { formatBRL, groupItemsByCategory, lineEstimateCents } from '@/domain/shopping-items';
import { colors, radius, spacing, touchTarget } from '@/theme/tokens';

interface Props {
  list: ListDetail;
  online: boolean;
  syncState: 'synced' | 'pending' | 'offline' | 'offline-pending';
  onBack(): void;
  onShare(): void;
  onAdd(): void;
  onEdit(item: ShoppingItem): void;
  onCheck(item: ShoppingItem): void;
  onDelete(item: ShoppingItem): void;
  onAdjustQuantity(item: ShoppingItem, deltaMilli: number): void;
  onQuickPrice(item: ShoppingItem): void;
  onFinalize(): void;
}

export function ListDetailView({ list, online, syncState, onBack, onShare, onAdd, onEdit, onCheck, onDelete, onAdjustQuantity, onQuickPrice, onFinalize }: Props) {
  const active = list.status === 'active';
  const progress = list.itemCount ? Math.round(list.checkedCount * 100 / list.itemCount) : 0;
  const spentCents = list.items.filter((item) => item.checked).reduce((sum, item) => sum + (lineEstimateCents(item.qtyMilli, item.unitPriceCents) ?? 0), 0);
  const groups = groupItemsByCategory(list.items);
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar à Home" onPress={onBack} style={styles.iconButton}><Text style={styles.text}>‹</Text></Pressable>
          <View style={styles.headerTitle}><Text style={styles.heading} numberOfLines={1}>{list.name}</Text><Text style={styles.status}>{syncState === 'offline-pending' ? '● Sem conexão · Alterações pendentes' : syncState === 'offline' ? '● Sem conexão' : syncState === 'pending' ? '● Sincronizando…' : '● Sincronizada'}</Text><Text style={styles.listState}>{list.status === 'completed' ? 'Concluída' : 'Lista ativa'}</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Compartilhar lista" onPress={onShare} style={styles.iconButton}><Text style={styles.text}>↗</Text></Pressable>
        </View>
        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>{active ? 'TOTAL ESTIMADO' : 'TOTAL GASTO'}</Text>
          <View style={styles.summaryLine}><Text style={styles.total}>{formatBRL(active ? list.totalCents : (list.finalTotalCents ?? 0))}</Text><Text style={styles.progressText}>{progress}% concluído</Text></View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress}%` }]} /></View>
          <Text style={styles.muted}>{list.checkedCount} de {list.itemCount} itens marcados</Text>
          {list.checkedUnpricedCount > 0 && <Text style={styles.muted}>{list.checkedUnpricedCount} sem preço</Text>}
        </View>
        {groups.length === 0 && <Text style={styles.empty}>{active ? 'Sua lista ainda não tem itens.' : 'Esta lista não tem itens.'}</Text>}
        {groups.map((group) => <View key={group.category.id} style={styles.group}>
          <Text style={styles.groupTitle}>{group.category.emoji} {group.category.label.toUpperCase()} · {group.items.length} {group.items.length === 1 ? 'ITEM' : 'ITENS'}</Text>
          {group.items.map((item) => {
            const line = lineEstimateCents(item.qtyMilli, item.unitPriceCents);
            return <View key={item.id} style={styles.itemCard}><View style={styles.item}>
              {active && <Pressable accessibilityRole="checkbox" accessibilityLabel={`${item.checked ? 'Desmarcar' : 'Marcar'} ${item.name}`} accessibilityState={{ checked: item.checked }} onPress={() => onCheck(item)} style={styles.check}><Text style={styles.text}>{item.checked ? '✓' : '○'}</Text></Pressable>}
              <Pressable accessibilityRole={active ? 'button' : undefined} accessibilityLabel={active ? `Editar ${item.name}` : item.name} onPress={active ? () => onEdit(item) : undefined} style={styles.itemBody}>
                <Text style={[styles.itemName, item.checked && styles.checked]}>{item.name}</Text>
                <Text style={styles.muted}>{new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(item.qtyMilli / 1000)} {item.unit === 'KG' ? 'kg' : 'un'} · {line === null ? 'Sem estimativa' : formatBRL(line)}</Text>
              </Pressable>
              {active && <Pressable accessibilityRole="button" accessibilityLabel={`Excluir ${item.name}`} onPress={() => onDelete(item)} style={styles.iconButton}><Text style={styles.muted}>⋮</Text></Pressable>}
            </View>{active && <View style={styles.quickRow}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Diminuir quantidade de ${item.name}`} disabled={item.qtyMilli <= (item.unit === 'UN' ? 1000 : 0)} onPress={() => onAdjustQuantity(item, item.unit === 'UN' ? -1000 : -100)} style={styles.quickButton}><Text style={styles.text}>−</Text></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Aumentar quantidade de ${item.name}`} onPress={() => onAdjustQuantity(item, item.unit === 'UN' ? 1000 : 100)} style={styles.quickButton}><Text style={styles.text}>＋</Text></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Ajustar preço de ${item.name}`} onPress={() => onQuickPrice(item)} style={styles.priceButton}><Text style={styles.text}>Preço</Text></Pressable>
            </View>}</View>;
          })}
        </View>)}
      </ScrollView>
      {active && <View style={styles.footer}>
        <Pressable accessibilityRole="button" accessibilityLabel="Finalizar compra" onPress={onFinalize} style={styles.finalize}><Text style={styles.finalizeText}>FINALIZAR COMPRA　—　{formatBRL(spentCents)}</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Adicionar item" onPress={onAdd} style={styles.add}><Text style={styles.addText}>＋</Text></Pressable>
        {!online && <Text style={styles.offlineNote}>Finalizar exige conexão.</Text>}
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { padding: spacing.md, paddingBottom: spacing.xl * 3, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, headerTitle: { flex: 1, alignItems: 'center' },
  heading: { color: colors.text, fontSize: 18, fontWeight: '700' }, text: { color: colors.text, fontSize: 16 }, muted: { color: colors.textSecondary, fontSize: 14 },
  status: { color: colors.accent, fontSize: 12, marginTop: spacing.xs }, listState: { color: colors.textSecondary, fontSize: 11 },
  iconButton: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  summary: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.card, gap: spacing.sm },
  summaryLabel: { color: colors.textSecondary, fontSize: 12, letterSpacing: 1.5 },
  summaryLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  total: { color: colors.text, fontSize: 30, fontWeight: '700' }, progressText: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  progressTrack: { height: 8, backgroundColor: colors.border, borderRadius: radius.pill, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.accent }, group: { gap: spacing.sm },
  groupTitle: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  itemCard: { backgroundColor: colors.surface, borderRadius: radius.sm, padding: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  quickRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing.sm },
  quickButton: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceInset, borderRadius: radius.pill },
  priceButton: { minHeight: touchTarget, minWidth: 72, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  check: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' }, itemBody: { flex: 1, minHeight: touchTarget, justifyContent: 'center' },
  itemName: { color: colors.text, fontSize: 16, fontWeight: '600' }, checked: { textDecorationLine: 'line-through', color: colors.textSecondary },
  empty: { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
  footer: { padding: spacing.md, backgroundColor: colors.surface, flexDirection: 'row', gap: spacing.md, alignItems: 'center', flexWrap: 'wrap' },
  finalize: { flex: 1, minHeight: touchTarget, borderRadius: radius.pill, backgroundColor: colors.accentButton, alignItems: 'center', justifyContent: 'center' },
  finalizeText: { color: colors.text, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  add: { width: 56, height: 56, backgroundColor: colors.accentButton, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  addText: { color: colors.text, fontSize: 28 }, offlineNote: { width: '100%', color: colors.textSecondary },
});
