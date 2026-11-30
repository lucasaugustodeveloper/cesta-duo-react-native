import NetInfo from '@react-native-community/netinfo';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { listsApi } from '@/api/lists';
import { HomeView } from '@/features/home/home-view';
import { readHomeSnapshot, writeHomeSnapshot } from '@/storage/offline-lists';

export default function HomeScreen() {
  const query = useQuery({ queryKey: ['lists'], queryFn: async () => {
    const connection = await NetInfo.fetch?.();
    if (connection?.isConnected === false || connection?.isInternetReachable === false) {
      const cached = await readHomeSnapshot();
      if (cached) return cached;
    }
    try {
      const lists = await listsApi.list();
      await writeHomeSnapshot(lists);
      return lists;
    } catch (error) {
      const cached = await readHomeSnapshot();
      if (cached) return cached;
      throw error;
    }
  }, retry: false });
  const [online, setOnline] = useState(true);

  useEffect(() => NetInfo.addEventListener((state) => {
    setOnline(state.isConnected !== false && state.isInternetReachable !== false);
  }), []);

  return (
    <HomeView
      state={query.data ? 'success' : query.isPending ? 'loading' : 'error'}
      lists={query.data ?? []}
      online={online}
      errorMessage={query.error instanceof Error ? query.error.message : undefined}
      onCreate={() => router.push('/list/new')}
      onOpen={(id) => router.push({ pathname: '/list/[id]', params: { id } })}
      onRetry={() => { void query.refetch(); }}
    />
  );
}
