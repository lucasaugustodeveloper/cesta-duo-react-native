import { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ShoppingItem, CreateItemInput } from '@/api/list.types';
import { categories, formatBRL, lineEstimateCents, parsePriceCents, parseQuantityMilli, validateItemDraft, type CategoryId, type ItemDraft } from '@/domain/shopping-items';
import { colors, radius, spacing, touchTarget } from '@/theme/tokens';

type ItemValues = Omit<CreateItemInput, 'id'>;
interface ItemSheetProps {
  item?: ShoppingItem;
  onSave(values: ItemValues): Promise<void>;
  onClose(): void;
  onDirtyChange?(dirty: boolean): void;
}

function initialDraft(item?: ShoppingItem): ItemDraft {
  return {
    name: item?.name ?? '',
    quantity: item ? (item.unit === 'KG' && item.qtyMilli === 0 ? '' : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(item.qtyMilli / 1000)) : '1',
    unit: item?.unit ?? 'UN',
    price: item?.unitPriceCents == null ? '' : `${Math.floor(item.unitPriceCents / 100)},${String(item.unitPriceCents % 100).padStart(2, '0')}`,
    category: item?.category ?? 'outros',
    notes: item?.notes ?? '',
  };
}

export function ItemSheet({ item, onSave, onClose, onDirtyChange }: ItemSheetProps) {
  const insets = useSafeAreaInsets();
  const initial = useMemo(() => initialDraft(item), [item]);
  const [draft, setDraft] = useState<ItemDraft>(initial);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const quantity = parseQuantityMilli(draft.quantity);
  const price = parsePriceCents(draft.price);
  const preview = lineEstimateCents(quantity ?? 0, price);
  const isKilogram = draft.unit === 'KG';
  const quantityLabel = isKilogram ? 'Peso em kg' : 'Quantidade';
  const priceLabel = isKilogram ? 'Preço por kg' : 'Preço unitário';
  const kilogramCalculation = isKilogram && preview !== null && quantity !== null && price !== null
    ? `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(quantity / 1000)} kg × ${formatBRL(price)} =`
    : null;
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);

  function change<K extends keyof ItemDraft>(field: K, value: ItemDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError(null);
    setErrorField(null);
  }

  function close() {
    if (!dirty) { onClose(); return; }
    Alert.alert('Descartar alterações?', 'As alterações deste item não serão salvas.', [
      { text: 'Continuar editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: onClose },
    ]);
  }

  async function submit(continueAdding: boolean) {
    const values = validateItemDraft(draft);
    if ('error' in values) {
      setErrorField(values.error);
      setError({ name: 'Informe o nome do item.', quantity: 'Informe uma quantidade válida.', price: 'Informe um preço válido.', notes: 'As observações podem ter até 500 caracteres.' }[values.error]);
      return;
    }
    setSaving(true);
    setError(null);
    setErrorField(null);
    try {
      await onSave(values);
      if (continueAdding && !item) {
        setDraft({ ...draft, name: '', quantity: draft.unit === 'UN' ? '1' : '', price: '', notes: '' });
      } else onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar o item.');
    } finally { setSaving(false); }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.sheet}>
      <View style={styles.header}>
        <Text style={styles.title}>{item ? 'Editar item' : 'Adicionar item'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar formulário" onPress={close} style={styles.close}><Text style={styles.text}>✕</Text></Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll} contentContainerStyle={styles.fields}>
        <Text style={styles.label}>Nome do item</Text>
        <TextInput accessibilityLabel="Nome do item" accessibilityHint={errorField === 'name' ? error ?? undefined : undefined} value={draft.name} onChangeText={(value) => change('name', value)} placeholder="Ex.: Café" placeholderTextColor={colors.textSecondary} style={styles.input} maxLength={81} />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.label}>Quantidade</Text>
            <TextInput accessibilityLabel={quantityLabel} accessibilityHint={errorField === 'quantity' ? error ?? undefined : undefined} value={draft.quantity} onChangeText={(value) => change('quantity', /^\d*(?:[,.]\d{0,3})?$/.test(value) ? value : draft.quantity)} keyboardType="decimal-pad" style={styles.input} />
          </View>
          <View>
            <Text style={styles.label}>Unidade</Text>
            <View style={styles.unitGroup}>{(['UN', 'KG'] as const).map((unit) => <Pressable key={unit} accessibilityRole="button" accessibilityState={{ selected: draft.unit === unit }} onPress={() => change('unit', unit)} style={[styles.unit, draft.unit === unit && styles.selected]}><Text style={styles.text}>{unit}</Text></Pressable>)}</View>
          </View>
        </View>
        <Text style={styles.label}>{isKilogram ? priceLabel : 'Preço unitário (opcional)'}</Text>
        {isKilogram ? <View style={styles.priceField}>
          <Text style={styles.pricePrefix}>R$</Text>
          <TextInput accessibilityLabel={priceLabel} accessibilityHint={errorField === 'price' ? error ?? undefined : undefined} value={draft.price} onChangeText={(value) => change('price', value)} keyboardType="decimal-pad" placeholder="0,00" placeholderTextColor={colors.textSecondary} style={styles.priceInput} />
        </View> : <TextInput accessibilityLabel={priceLabel} accessibilityHint={errorField === 'price' ? error ?? undefined : undefined} value={draft.price} onChangeText={(value) => change('price', value)} keyboardType="decimal-pad" placeholder="0,00" placeholderTextColor={colors.textSecondary} style={styles.input} />}
        <View style={styles.preview}>{kilogramCalculation && preview !== null ? <View style={styles.kilogramPreview}><Text style={styles.muted}>{kilogramCalculation}</Text><Text style={styles.kilogramResult}>{formatBRL(preview)}</Text></View> : <><Text style={styles.muted}>Total estimado</Text><Text style={styles.amount}>{preview === null ? 'Indisponível' : formatBRL(preview)}</Text></>}</View>
        <Text style={styles.label}>Categoria</Text>
        <View style={styles.categories}>{categories.map((category) => <Pressable key={category.id} accessibilityRole="button" accessibilityState={{ selected: draft.category === category.id }} accessibilityLabel={category.label} onPress={() => change('category', category.id as CategoryId)} style={[styles.chip, draft.category === category.id && styles.selected]}><Text style={styles.text}>{category.emoji} {category.label}</Text></Pressable>)}</View>
        <Text style={styles.label}>Observações (opcional)</Text>
        <TextInput accessibilityLabel="Observações" accessibilityHint={errorField === 'notes' ? error ?? undefined : undefined} value={draft.notes} onChangeText={(value) => change('notes', value)} multiline placeholder="Alguma preferência?" placeholderTextColor={colors.textSecondary} style={[styles.input, styles.notes]} />
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      </ScrollView>
      <View style={[styles.actions, { paddingBottom: spacing.md + insets.bottom }]}>
        {!item && <Pressable accessibilityRole="button" accessibilityLabel="ADICIONAR E CONTINUAR" disabled={saving} onPress={() => { void submit(true); }} style={styles.outlineButton}><Text style={styles.text}>ADICIONAR E CONTINUAR</Text></Pressable>}
        <Pressable accessibilityRole="button" accessibilityLabel={item ? 'SALVAR' : 'ADICIONAR'} disabled={saving} onPress={() => { void submit(false); }} style={styles.saveButton}><Text style={styles.text}>{item ? 'SALVAR' : 'ADICIONAR'}</Text></Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '95%' },
  scroll: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  title: { color: colors.text, fontSize: 22, fontWeight: '700' },
  close: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  fields: { padding: spacing.lg, gap: spacing.sm },
  label: { color: colors.textSecondary, fontWeight: '600', fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', marginTop: spacing.sm },
  input: { color: colors.text, backgroundColor: colors.surfaceInset, borderRadius: radius.sm, minHeight: touchTarget, paddingHorizontal: spacing.md, fontSize: 16 },
  priceField: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceInset, borderRadius: radius.sm, paddingLeft: spacing.md },
  pricePrefix: { color: colors.textSecondary, fontSize: 16 },
  priceInput: { flex: 1, color: colors.text, minHeight: touchTarget, paddingHorizontal: spacing.sm, fontSize: 16 },
  notes: { minHeight: 84, textAlignVertical: 'top', paddingTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm }, flex: { flex: 1 },
  unitGroup: { flexDirection: 'row', gap: spacing.sm },
  unit: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surfaceInset },
  selected: { backgroundColor: colors.accentButton, borderColor: colors.accent, borderWidth: 1 },
  preview: { backgroundColor: colors.surfaceInset, borderRadius: radius.sm, padding: spacing.md, alignItems: 'center' },
  muted: { color: colors.textSecondary }, amount: { color: colors.accent, fontSize: 20, fontWeight: '700' },
  kilogramPreview: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  kilogramResult: { color: colors.accent, fontSize: 16, fontWeight: '700' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { minHeight: touchTarget, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  text: { color: colors.text }, error: { color: '#FCA5A5' },
  actions: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.sm, backgroundColor: colors.surface },
  outlineButton: { flex: 1, minHeight: touchTarget, borderWidth: 1, borderColor: colors.accent, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm },
  saveButton: { flex: 1, minHeight: touchTarget, backgroundColor: colors.accentButton, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm },
});
