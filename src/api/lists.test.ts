import { createListsApi, ApiError } from './lists';

const list = {
  id: '7b73968a-4aa8-462a-83b7-10dfce0a8915',
  name: 'Compras da semana',
  shareToken: 'token',
  status: 'active',
  itemCount: 2,
  checkedCount: 1,
  totalCents: 450,
  checkedUnpricedCount: 0,
  finalTotalCents: null,
  createdAt: '2026-11-29T12:00:00.000Z',
  updatedAt: '2026-11-30T12:00:00.000Z',
  completedAt: null,
};

describe('createListsApi', () => {
  it('creates a guest once, stores its token, and loads validated lists', async () => {
    let savedToken: string | null = null;
    const tokenStore = {
      get: jest.fn(async () => savedToken),
      set: jest.fn(async (value: string) => { savedToken = value; }),
      remove: jest.fn(async () => { savedToken = null; }),
    };
    const fetch = jest.fn(async (input: RequestInfo | URL) => {
      const request = input as Request;
      if (request.url.endsWith('/auth/guest')) {
        return Response.json({ userId: 'guest', deviceToken: 'secret' });
      }
      expect(request.headers.get('Authorization')).toBe('Bearer secret');
      return Response.json([list]);
    });
    const api = createListsApi({ baseUrl: 'https://api.example.test', tokenStore, fetch });

    await expect(api.list()).resolves.toEqual([list]);
    await expect(api.list()).resolves.toEqual([list]);
    expect(tokenStore.set).toHaveBeenCalledWith('secret');
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('turns HTTP failures into typed errors', async () => {
    const api = createListsApi({
      baseUrl: 'https://api.example.test',
      tokenStore: { get: async () => 'secret', set: async () => {}, remove: async () => {} },
      fetch: async () => Response.json(
        { code: 'SERVER_UNREACHABLE', message: 'Tente novamente.' },
        { status: 503 },
      ),
    });

    await expect(api.list()).rejects.toMatchObject({
      name: 'ApiError', code: 'SERVER_UNREACHABLE', status: 503,
    } satisfies Partial<ApiError>);
  });

  it('rejects a malformed successful response', async () => {
    const api = createListsApi({
      baseUrl: 'https://api.example.test',
      tokenStore: { get: async () => 'secret', set: async () => {}, remove: async () => {} },
      fetch: async () => Response.json([{ id: 'wrong' }]),
    });

    await expect(api.list()).rejects.toMatchObject({ name: 'ApiError', code: 'INVALID_RESPONSE' });
  });

  it('creates a list and reads its detail using the guest token', async () => {
    const fetch = jest.fn(async (input: RequestInfo | URL) => {
      const request = input as Request;
      expect(request.headers.get('Authorization')).toBe('Bearer secret');
      if (request.method === 'POST') {
        expect(await request.json()).toEqual({ name: 'Feira' });
        return Response.json(list);
      }
      return Response.json({ ...list, items: [] });
    });
    const api = createListsApi({
      baseUrl: 'https://api.example.test',
      tokenStore: { get: async () => 'secret', set: async () => {}, remove: async () => {} },
      fetch,
    });

    await expect(api.create('Feira')).resolves.toEqual(list);
    await expect(api.get(list.id)).resolves.toMatchObject({ id: list.id, items: [] });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('clears an unauthorized guest token so retry can start a new session', async () => {
    const remove = jest.fn(async () => {});
    const api = createListsApi({
      baseUrl: 'https://api.example.test',
      tokenStore: { get: async () => 'expired', set: async () => {}, remove },
      fetch: async () => Response.json({ code: 'UNAUTHORIZED' }, { status: 401 }),
    });

    await expect(api.list()).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
