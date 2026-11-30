export interface HomeItemAmount {
  qtyMilli: number;
  unitPriceCents: number | null;
  checked: boolean;
}

export interface HomeItemSummary {
  itemCount: number;
  checkedCount: number;
  progressPercent: number;
  estimatedTotalCents: number;
  spentTotalCents: number;
}

function lineTotalCents(item: HomeItemAmount): number {
  const { qtyMilli, unitPriceCents } = item;
  if (
    !Number.isSafeInteger(qtyMilli) || qtyMilli <= 0 ||
    !Number.isSafeInteger(unitPriceCents) || unitPriceCents === null || unitPriceCents <= 0
  ) {
    return 0;
  }

  return Number((BigInt(qtyMilli) * BigInt(unitPriceCents) + 500n) / 1000n);
}

export function summarizeItems(items: readonly HomeItemAmount[]): HomeItemSummary {
  let checkedCount = 0;
  let estimatedTotalCents = 0;
  let spentTotalCents = 0;

  for (const item of items) {
    const amount = lineTotalCents(item);
    estimatedTotalCents += amount;
    if (item.checked) {
      checkedCount += 1;
      spentTotalCents += amount;
    }
  }

  return {
    itemCount: items.length,
    checkedCount,
    progressPercent: items.length === 0 ? 0 : Math.round((checkedCount / items.length) * 100),
    estimatedTotalCents,
    spentTotalCents,
  };
}
