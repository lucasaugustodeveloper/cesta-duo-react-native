import { fireEvent, render, screen } from '@testing-library/react-native';

import type { ListSummary } from '@/api/list.types';
import { HomeView } from './home-view';

const active: ListSummary = {
  id: '7b73968a-4aa8-462a-83b7-10dfce0a8915', name: 'Feira', shareToken: 'a',
  status: 'active', itemCount: 3, checkedCount: 1, totalCents: 123456,
  checkedUnpricedCount: 0, finalTotalCents: null,
  createdAt: '2026-11-28T12:00:00.000Z', updatedAt: '2026-11-30T12:00:00.000Z',
  completedAt: null,
};
const completed: ListSummary = {
  ...active, id: '7035a659-efbb-4dbe-8060-4a4a492ef195', name: 'Mês passado',
  status: 'completed', checkedCount: 3, totalCents: 8000, finalTotalCents: 8000,
  completedAt: '2026-11-29T12:00:00.000Z',
};

const actions = {
  onCreate: jest.fn(), onOpen: jest.fn(), onRetry: jest.fn(),
};

beforeEach(() => jest.clearAllMocks());

describe('HomeView', () => {
  it('shows active and completed summaries and opens either list', async () => {
    await render(<HomeView state="success" lists={[completed, active]} online {...actions} />);

    expect(screen.getByText('Listas ativas')).toBeTruthy();
    expect(screen.getByText('Concluídas')).toBeTruthy();
    expect(screen.getByText('R$ 1.234,56')).toBeTruthy();
    expect(screen.getByText('R$ 80,00')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /Feira.*ativa/i }));
    await fireEvent.press(screen.getByRole('button', { name: /Mês passado.*concluída/i }));
    expect(actions.onOpen).toHaveBeenNthCalledWith(1, active.id);
    expect(actions.onOpen).toHaveBeenNthCalledWith(2, completed.id);
  });

  it('omits empty section headings and offers creation on a successful empty result', async () => {
    const { rerender } = await render(<HomeView state="success" lists={[active]} online {...actions} />);
    expect(screen.queryByText('Concluídas')).toBeNull();

    await rerender(<HomeView state="success" lists={[]} online {...actions} />);
    expect(screen.getByText('Você ainda não tem listas.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Criar primeira lista' }));
    expect(actions.onCreate).toHaveBeenCalledTimes(1);
  });

  it('keeps loading distinct from empty and retries a recoverable error', async () => {
    const { rerender } = await render(<HomeView state="loading" lists={[]} online {...actions} />);
    expect(screen.getByText('Carregando listas…')).toBeTruthy();
    expect(screen.queryByText('Você ainda não tem listas.')).toBeNull();

    await rerender(<HomeView state="error" lists={[]} online {...actions} />);
    expect(screen.getByText('Não foi possível carregar as listas.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(actions.onRetry).toHaveBeenCalledTimes(1);
  });

  it('explains offline creation and does not start the flow', async () => {
    await render(<HomeView state="success" lists={[]} online={false} {...actions} />);
    await fireEvent.press(screen.getByRole('button', { name: '+ NOVA LISTA' }));
    expect(actions.onCreate).not.toHaveBeenCalled();
    expect(screen.getByText('Criar lista requer conexão.')).toBeTruthy();
  });

  it('shows zero progress and total for an empty active list', async () => {
    await render(<HomeView state="success" lists={[{
      ...active, itemCount: 0, checkedCount: 0, totalCents: 0,
    }]} online {...actions} />);

    expect(screen.getByText('0 de 0 itens marcados')).toBeTruthy();
    expect(screen.getByText('0% concluído')).toBeTruthy();
    expect(screen.getByText('R$ 0,00')).toBeTruthy();
  });
});
