import { summarizeItems } from './home-summary';

describe('summarizeItems', () => {
  it('returns zero counts, progress, and totals for an empty list', () => {
    expect(summarizeItems([])).toEqual({
      itemCount: 0,
      checkedCount: 0,
      progressPercent: 0,
      estimatedTotalCents: 0,
      spentTotalCents: 0,
    });
  });

  it('counts items without price or weight but excludes them from totals', () => {
    expect(summarizeItems([
      { qtyMilli: 1000, unitPriceCents: 250, checked: true },
      { qtyMilli: 0, unitPriceCents: 500, checked: true },
      { qtyMilli: 2000, unitPriceCents: null, checked: false },
      { qtyMilli: 1000, unitPriceCents: Number.NaN, checked: false },
    ])).toEqual({
      itemCount: 4,
      checkedCount: 2,
      progressPercent: 50,
      estimatedTotalCents: 250,
      spentTotalCents: 250,
    });
  });

  it('rounds each valid line to cents before summing', () => {
    expect(summarizeItems([
      { qtyMilli: 500, unitPriceCents: 101, checked: true },
      { qtyMilli: 500, unitPriceCents: 101, checked: false },
      { qtyMilli: 1000, unitPriceCents: 100, checked: true },
    ])).toMatchObject({
      estimatedTotalCents: 202,
      spentTotalCents: 151,
      progressPercent: 67,
    });
  });
});
