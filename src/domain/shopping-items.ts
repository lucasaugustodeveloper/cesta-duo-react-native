export const categories = [
  { id: 'frutas', label: 'Frutas', emoji: '🍎' },
  { id: 'verduras', label: 'Verduras', emoji: '🥬' },
  { id: 'laticinios', label: 'Laticínios', emoji: '🧀' },
  { id: 'carnes', label: 'Carnes', emoji: '🥩' },
  { id: 'padaria', label: 'Padaria', emoji: '🍞' },
  { id: 'bebidas', label: 'Bebidas', emoji: '🥤' },
  { id: 'limpeza', label: 'Limpeza', emoji: '🧽' },
  { id: 'congelados', label: 'Congelados', emoji: '🧊' },
  { id: 'lanches', label: 'Lanches', emoji: '🍪' },
  { id: 'outros', label: 'Outros', emoji: '📦' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];
export type ItemUnit = 'UN' | 'KG';

export interface ItemDraft {
  name: string;
  quantity: string;
  unit: ItemUnit;
  price: string;
  category: CategoryId;
  notes: string;
}

export function parseQuantityMilli(input: string): number | null {
  const value = input.trim().replace(',', '.');
  if (!/^\d+(\.\d{0,3})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const result = Number(whole) * 1000 + Number(fraction.padEnd(3, '0'));
  return Number.isSafeInteger(result) ? result : null;
}

export function parsePriceCents(input: string): number | null {
  const value = input.trim().replace(/^R\$\s*/, '');
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split(',');
  const result = Number(whole.replaceAll('.', '')) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(result) ? result : null;
}

export function lineEstimateCents(qtyMilli: number, unitPriceCents: number | null): number | null {
  if (!Number.isSafeInteger(qtyMilli) || qtyMilli <= 0 || unitPriceCents === null || !Number.isSafeInteger(unitPriceCents) || unitPriceCents <= 0) return null;
  return Number((BigInt(qtyMilli) * BigInt(unitPriceCents) + 500n) / 1000n);
}

export function validateItemDraft(draft: ItemDraft):
  | { error: 'name' | 'quantity' | 'price' | 'notes' }
  | { name: string; qtyMilli: number; unit: ItemUnit; unitPriceCents: number | null; category: CategoryId; notes: string | null } {
  const name = draft.name.trim();
  if (!name || name.length > 80) return { error: 'name' };
  const qtyMilli = draft.unit === 'KG' && !draft.quantity.trim() ? 0 : parseQuantityMilli(draft.quantity);
  if (qtyMilli === null || (draft.unit === 'UN' && qtyMilli <= 0)) return { error: 'quantity' };
  const unitPriceCents = draft.price.trim() ? parsePriceCents(draft.price) : null;
  if (draft.price.trim() && (!unitPriceCents || unitPriceCents <= 0)) return { error: 'price' };
  const notes = draft.notes.trim();
  if (notes.length > 500) return { error: 'notes' };
  return { name, qtyMilli, unit: draft.unit, unitPriceCents, category: draft.category, notes: notes || null };
}

export function groupItemsByCategory<T extends { category: CategoryId; createdAt: string }>(items: readonly T[]) {
  return categories.map((category) => ({
    category,
    items: items.filter((item) => item.category === category.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  })).filter((group) => group.items.length > 0);
}

export const formatBRL = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
  .format(cents / 100).replace(/\u00a0/g, ' ');
