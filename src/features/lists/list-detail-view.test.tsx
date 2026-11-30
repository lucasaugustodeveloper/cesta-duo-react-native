import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ListDetail } from '@/api/list.types';
import { ListDetailView } from './list-detail-view';

const list: ListDetail = {
  id: '7b73968a-4aa8-462a-83b7-10dfce0a8915', name: 'Feira', shareToken: 'token', status: 'active',
  itemCount: 2, checkedCount: 1, totalCents: 625, checkedUnpricedCount: 0, finalTotalCents: null,
  createdAt: '2026-11-29T12:00:00.000Z', updatedAt: '2026-11-30T12:00:00.000Z', completedAt: null,
  items: [
    { id: 'a850fb88-964f-4efe-9ba2-4c8a3610b01c', listId: '7b73968a-4aa8-462a-83b7-10dfce0a8915', name: 'Pão', qtyMilli: 1000, unit: 'UN', unitPriceCents: 350, category: 'padaria', notes: null, checked: false, createdAt: '2026-11-29T13:00:00.000Z', updatedAt: '2026-11-29T13:00:00.000Z' },
    { id: 'b850fb88-964f-4efe-9ba2-4c8a3610b01c', listId: '7b73968a-4aa8-462a-83b7-10dfce0a8915', name: 'Maçã', qtyMilli: 1000, unit: 'KG', unitPriceCents: 275, category: 'frutas', notes: null, checked: true, createdAt: '2026-11-29T14:00:00.000Z', updatedAt: '2026-11-29T14:00:00.000Z' },
  ],
};
const actions = { onBack: jest.fn(), onAdd: jest.fn(), onEdit: jest.fn(), onCheck: jest.fn(), onDelete: jest.fn(), onFinalize: jest.fn(), onShare: jest.fn(), onAdjustQuantity: jest.fn(), onQuickPrice: jest.fn() };

test('active list shows summary and ordered categories with item actions', async () => {
  await render(<ListDetailView list={list} online syncState="synced" {...actions} />);
  expect(screen.getByText('Feira')).toBeTruthy();
  expect(screen.getByText('R$ 6,25')).toBeTruthy();
  expect(screen.getByText('50% concluído')).toBeTruthy();
  expect(screen.getAllByText(/Frutas|Padaria/i).length).toBe(2);
  await fireEvent.press(screen.getByRole('button', { name: 'Adicionar item' }));
  expect(actions.onAdd).toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Aumentar quantidade de Pão' }));
  expect(actions.onAdjustQuantity).toHaveBeenCalledWith(list.items[0], 1000);
  await fireEvent.press(screen.getByRole('button', { name: 'Ajustar preço de Pão' }));
  expect(actions.onQuickPrice).toHaveBeenCalledWith(list.items[0]);
});

test('completed list keeps items read-only', async () => {
  await render(<ListDetailView list={{ ...list, status: 'completed', finalTotalCents: 275 }} online syncState="synced" {...actions} />);
  expect(screen.getByText('Concluída')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Adicionar item' })).toBeNull();
  expect(screen.queryByRole('button', { name: /Marcar Pão/ })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Finalizar compra' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Ajustar preço de Pão' })).toBeNull();
});

test('offline pending state remains visible while edits can be queued', async () => {
  await render(<ListDetailView list={list} online={false} syncState="offline-pending" {...actions} />);
  expect(screen.getByText('● Sem conexão · Alterações pendentes')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Adicionar item' })).toBeTruthy();
  expect(screen.getByText('Finalizar exige conexão.')).toBeTruthy();
});
