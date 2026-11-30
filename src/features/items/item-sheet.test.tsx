import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { ItemSheet } from './item-sheet';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

describe('ItemSheet', () => {
  test('starts with UN and Outros and validates required fields', async () => {
    const onSave = jest.fn(async () => {});
    await render(<ItemSheet onSave={onSave} onClose={jest.fn()} />);
    expect(screen.getByText('UN')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Outros' })).toHaveProp('accessibilityState', { selected: true });
    await fireEvent.press(screen.getByRole('button', { name: 'ADICIONAR' }));
    expect(screen.getByText('Informe o nome do item.')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  test('saves a valid item and previews its total', async () => {
    const onSave = jest.fn(async () => {});
    const onClose = jest.fn();
    await render(<ItemSheet onSave={onSave} onClose={onClose} />);
    await fireEvent.changeText(screen.getByLabelText('Nome do item'), 'Café');
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '2');
    await fireEvent.changeText(screen.getByLabelText('Preço unitário'), '12,50');
    expect(screen.getByText('R$ 25,00')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'ADICIONAR' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ name: 'Café', qtyMilli: 2000, unitPriceCents: 1250, category: 'outros' })));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  test('adds Queijo with a price per kilogram and shows the KG calculation', async () => {
    const onSave = jest.fn(async () => {});
    await render(<ItemSheet onSave={onSave} onClose={jest.fn()} />);

    await fireEvent.changeText(screen.getByLabelText('Nome do item'), 'Queijo Mussarela');
    await fireEvent.press(screen.getByRole('button', { name: 'KG' }));
    expect(screen.getByText('Preço por kg')).toBeTruthy();
    expect(screen.getByText('R$')).toBeTruthy();
    expect(screen.getByLabelText('Peso em kg')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Peso em kg'), '0,756');
    await fireEvent.changeText(screen.getByLabelText('Preço por kg'), '44,90');
    await fireEvent.press(screen.getByRole('button', { name: 'Laticínios' }));
    await fireEvent.changeText(screen.getByLabelText('Observações'), 'Marca Aurora');

    expect(screen.getByText('0,756 kg × R$ 44,90 =')).toBeTruthy();
    expect(screen.getByText('R$ 33,94')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'ADICIONAR' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({
      name: 'Queijo Mussarela', qtyMilli: 756, unit: 'KG', unitPriceCents: 4490,
      category: 'laticinios', notes: 'Marca Aurora',
    }));
  });

  test('rejects letters in quantity for UN and KG while allowing decimal weight', async () => {
    await render(<ItemSheet onSave={jest.fn(async () => {})} onClose={jest.fn()} />);

    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '2a');
    expect(screen.getByLabelText('Quantidade')).toHaveProp('value', '1');
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '2');
    expect(screen.getByLabelText('Quantidade')).toHaveProp('value', '2');

    await fireEvent.press(screen.getByRole('button', { name: 'KG' }));
    await fireEvent.changeText(screen.getByLabelText('Peso em kg'), '0,756kg');
    expect(screen.getByLabelText('Peso em kg')).toHaveProp('value', '2');
    await fireEvent.changeText(screen.getByLabelText('Peso em kg'), '0,756');
    expect(screen.getByLabelText('Peso em kg')).toHaveProp('value', '0,756');
  });

  test('continues after save and preserves entered values on failure', async () => {
    const onSave = jest.fn().mockRejectedValueOnce(new Error('Sem conexão')).mockResolvedValue(undefined);
    await render(<ItemSheet onSave={onSave} onClose={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText('Nome do item'), 'Pão');
    await fireEvent.changeText(screen.getByLabelText('Quantidade'), '1');
    await fireEvent.press(screen.getByRole('button', { name: 'ADICIONAR E CONTINUAR' }));
    await waitFor(() => expect(screen.getByText('Sem conexão')).toBeTruthy());
    expect(screen.getByLabelText('Nome do item')).toHaveProp('value', 'Pão');
    await fireEvent.press(screen.getByRole('button', { name: 'ADICIONAR E CONTINUAR' }));
    await waitFor(() => expect(screen.getByLabelText('Nome do item')).toHaveProp('value', ''));
  });

  test('prefills edit values and asks before discarding changes', async () => {
    const prompt = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const onClose = jest.fn();
    await render(<ItemSheet item={{
      id: 'item', listId: 'list', name: 'Queijo', qtyMilli: 756, unit: 'KG', unitPriceCents: 4490,
      category: 'laticinios', notes: 'Marca Aurora', checked: false,
      createdAt: '2026-11-30T12:00:00Z', updatedAt: '2026-11-30T12:00:00Z',
    }} onSave={jest.fn(async () => {})} onClose={onClose} />);
    expect(screen.getByLabelText('Peso em kg')).toHaveProp('value', '0,756');
    expect(screen.getByLabelText('Preço por kg')).toHaveProp('value', '44,90');
    await fireEvent.changeText(screen.getByLabelText('Nome do item'), 'Queijo mussarela');
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar formulário' }));
    expect(prompt).toHaveBeenCalledWith('Descartar alterações?', expect.any(String), expect.any(Array));
    expect(onClose).not.toHaveBeenCalled();
    prompt.mockRestore();
  });
});
