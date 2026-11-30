import { categories, groupItemsByCategory, lineEstimateCents, parsePriceCents, parseQuantityMilli, validateItemDraft } from './shopping-items';

describe('shopping item rules', () => {
  test('parses pt-BR price and quantity without losing milli-unit precision', () => {
    expect(parsePriceCents('1.234,56')).toBe(123456);
    expect(parsePriceCents('0,01')).toBe(1);
    expect(parseQuantityMilli('0,756')).toBe(756);
    expect(parseQuantityMilli('2')).toBe(2000);
    expect(parseQuantityMilli('1,2345')).toBeNull();
  });

  test('rounds the line total to the nearest cent and leaves unknown estimates unavailable', () => {
    expect(lineEstimateCents(1500, 101)).toBe(152);
    expect(lineEstimateCents(500, 1)).toBe(1);
    expect(lineEstimateCents(0, 100)).toBeNull();
    expect(lineEstimateCents(1000, null)).toBeNull();
  });

  test('validates name and unit-specific quantity while allowing unknown KG weight', () => {
    const draft = { name: '  Café  ', quantity: '2', unit: 'UN' as const, price: '', category: 'outros' as const, notes: '' };
    expect(validateItemDraft(draft)).toMatchObject({ name: 'Café', qtyMilli: 2000, unitPriceCents: null });
    expect(validateItemDraft({ ...draft, name: '  ' })).toMatchObject({ error: 'name' });
    expect(validateItemDraft({ ...draft, name: 'a'.repeat(81) })).toMatchObject({ error: 'name' });
    expect(validateItemDraft({ ...draft, quantity: '0' })).toMatchObject({ error: 'quantity' });
    expect(validateItemDraft({ ...draft, unit: 'KG', quantity: '' })).toMatchObject({ qtyMilli: 0 });
    expect(validateItemDraft({ ...draft, price: '0,00' })).toMatchObject({ error: 'price' });
  });

  test('groups by fixed category order and keeps creation order within each group', () => {
    const items = [
      { id: 'late', category: 'padaria', createdAt: '2026-11-30T12:00:00Z' },
      { id: 'other', category: 'outros', createdAt: '2026-11-30T09:00:00Z' },
      { id: 'early', category: 'padaria', createdAt: '2026-11-30T08:00:00Z' },
      { id: 'fruit', category: 'frutas', createdAt: '2026-11-30T10:00:00Z' },
    ] as const;
    expect(groupItemsByCategory(items).map((group) => [group.category.id, group.items.map((item) => item.id)]))
      .toEqual([['frutas', ['fruit']], ['padaria', ['early', 'late']], ['outros', ['other']]]);
    expect(categories.at(-1)?.id).toBe('outros');
  });
});
