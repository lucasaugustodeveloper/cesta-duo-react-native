import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useState } from 'react';
import { Text } from 'react-native';

import HomeScreen from '@/app/index';
import type { ListSummary } from '@/api/list.types';
import ListDetailScreen from '@/features/lists/list-detail-screen';
import NewListScreen from '@/features/lists/new-list-screen';

const mockList = jest.fn();
const mockCreate = jest.fn();
const mockGet = jest.fn();
jest.mock('@/api/lists', () => ({ listsApi: {
  list: () => mockList(),
  create: (name: string) => mockCreate(name),
  get: (id: string) => mockGet(id),
} }));
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true, default: { addEventListener: () => () => {} },
}));
jest.mock('@/storage/offline-lists', () => ({
  readSnapshot: async () => null,
  writeSnapshot: async () => {},
  readPending: async () => [],
  enqueueOperation: async () => {},
  removeOperation: async () => {},
  readHomeSnapshot: async () => null,
  writeHomeSnapshot: async () => {},
}));

const active: ListSummary = {
  id: '7b73968a-4aa8-462a-83b7-10dfce0a8915', name: 'Feira', shareToken: 'a',
  status: 'active', itemCount: 1, checkedCount: 0, totalCents: 100,
  checkedUnpricedCount: 0, finalTotalCents: null,
  createdAt: '2026-11-28T12:00:00.000Z', updatedAt: '2026-11-30T12:00:00.000Z',
  completedAt: null,
};

function TestLayout() {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return <QueryClientProvider client={client}><Stack screenOptions={{ headerShown: false }} /></QueryClientProvider>;
}

beforeEach(() => {
  mockList.mockReset();
  mockCreate.mockReset();
  mockGet.mockReset();
});

it('navigates from Home to the new-list flow', async () => {
  mockList.mockResolvedValue([]);
  await renderRouter({ _layout: TestLayout, index: HomeScreen, 'list/new': () => <Text>Nova lista</Text> });
  await fireEvent.press(screen.getByRole('button', { name: '+ NOVA LISTA' }));
  await waitFor(() => expect(screen).toHavePathname('/list/new'));
});

it.each(['active', 'completed'] as const)('opens a %s list detail', async (status) => {
  mockList.mockResolvedValue([{ ...active, status, name: status === 'active' ? 'Feira' : 'Feira concluída' }]);
  await renderRouter({ _layout: TestLayout, index: HomeScreen, 'list/[id]': () => <Text>Detalhe</Text> });
  const label = status === 'active' ? /Feira, lista ativa/ : /Feira concluída, lista concluída/;
  await fireEvent.press(await screen.findByRole('button', { name: label }));
  await waitFor(() => expect(screen).toHavePathname(`/list/${active.id}`));
});

it('moves from loading to an error and succeeds after retry', async () => {
  let rejectFirst: (error: Error) => void = () => {};
  mockList
    .mockImplementationOnce(() => new Promise((_, reject) => { rejectFirst = reject; }))
    .mockResolvedValueOnce([]);

  await renderRouter({ _layout: TestLayout, index: HomeScreen });
  expect(screen.getByText('Carregando listas…')).toBeTruthy();
  rejectFirst(new Error('offline'));
  await screen.findByText('offline');
  expect(screen.queryByText('Você ainda não tem listas.')).toBeNull();

  await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  await screen.findByText('Você ainda não tem listas.');
  expect(mockList).toHaveBeenCalledTimes(2);
});

it('creates a list, opens its detail, and shows it on returning Home', async () => {
  mockList.mockResolvedValueOnce([]).mockResolvedValue([active]);
  mockCreate.mockResolvedValue(active);
  mockGet.mockResolvedValue({ ...active, items: [] });
  await renderRouter({
    _layout: TestLayout, index: HomeScreen,
    'list/new': NewListScreen, 'list/[id]': ListDetailScreen,
  });

  await fireEvent.press(screen.getByRole('button', { name: '+ NOVA LISTA' }));
  await waitFor(() => expect(screen).toHavePathname('/list/new'));
  await fireEvent.changeText(screen.getByLabelText('Nome da lista'), 'Feira');
  await fireEvent.press(screen.getByRole('button', { name: 'Criar lista' }));
  await waitFor(() => expect(screen).toHavePathname(`/list/${active.id}`));
  await screen.findByText('Lista ativa');
  await fireEvent.press(screen.getByRole('button', { name: 'Voltar à Home' }));
  await waitFor(() => expect(screen).toHavePathname('/'));
  await screen.findByText('Feira');
  expect(mockCreate).toHaveBeenCalledWith('Feira');
});
