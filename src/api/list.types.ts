import { z } from 'zod';
import type { CategoryId, ItemUnit } from '@/domain/shopping-items';
import type { TokenStore } from '@/utils/secure-token';

export const categorySchema = z.enum(['frutas', 'verduras', 'laticinios', 'carnes', 'padaria', 'bebidas', 'limpeza', 'congelados', 'lanches', 'outros']);

export const itemSchema = z.object({
  id: z.uuid(), listId: z.uuid(), name: z.string(), qtyMilli: z.number().int().nonnegative(),
  unit: z.enum(['UN', 'KG']), unitPriceCents: z.number().int().positive().nullable(),
  category: categorySchema, notes: z.string().nullable(), checked: z.boolean(),
  createdAt: z.iso.datetime(), updatedAt: z.iso.datetime(),
});

export const listSummarySchema = z.object({
  id: z.uuid(), name: z.string(), shareToken: z.string(),
  status: z.enum(['active', 'completed']), itemCount: z.number().int().nonnegative(),
  checkedCount: z.number().int().nonnegative(), totalCents: z.number().int().nonnegative(),
  checkedUnpricedCount: z.number().int().nonnegative(), finalTotalCents: z.number().int().nonnegative().nullable(),
  createdAt: z.iso.datetime(), updatedAt: z.iso.datetime(), completedAt: z.iso.datetime().nullable(),
});

export const listDetailSchema = listSummarySchema.extend({ items: z.array(itemSchema) });
export const guestSchema = z.object({ userId: z.string(), deviceToken: z.string().min(1) });

export type ShoppingItem = z.infer<typeof itemSchema>;
export interface CreateItemInput {
  id: string; name: string; qtyMilli: number; unit: ItemUnit;
  unitPriceCents: number | null; category: CategoryId; notes: string | null;
}
export type UpdateItemInput = Partial<Omit<CreateItemInput, 'id'>> & { checked?: boolean };
export type ListSummary = z.infer<typeof listSummarySchema>;
export type ListDetail = z.infer<typeof listDetailSchema>;

export interface ListsApiOptions {
  baseUrl?: string;
  tokenStore?: TokenStore;
  fetch?: typeof globalThis.fetch;
}

