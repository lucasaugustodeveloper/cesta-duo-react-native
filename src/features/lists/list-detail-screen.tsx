import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listsApi } from '@/api/lists';
import { colors, radius, spacing, touchTarget } from '@/theme/tokens';

export default function ListDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['list', id], queryFn: () => listsApi.get(id), enabled: !!id, retry: false });
  const list = query.data;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/')} style={styles.back}>
          <Text style={styles.text}>Voltar à Home</Text>
        </Pressable>
        {query.isPending && <Text style={styles.text}>Carregando lista…</Text>}
        {query.isError && (
          <View style={styles.card}>
            <Text style={styles.text}>Não foi possível carregar a lista.</Text>
            <Pressable accessibilityRole="button" onPress={() => { void query.refetch(); }} style={styles.back}>
              <Text style={styles.text}>Tentar novamente</Text>
            </Pressable>
          </View>
        )}
        {list && (
          <>
            <Text style={styles.heading}>{list.name}</Text>
            <Text style={styles.text}>{list.status === 'completed' ? 'Concluída' : 'Lista ativa'}</Text>
            <Text style={styles.text}>{list.checkedCount} de {list.itemCount} itens marcados</Text>
            {list.items.map((item) => (
              <View key={item.id} style={styles.card}>
                <Text style={styles.text}>{item.checked ? '✓ ' : ''}{item.name}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  back: { minHeight: touchTarget, justifyContent: 'center' },
  heading: { color: colors.text, fontSize: 28, fontWeight: '700' },
  text: { color: colors.text, fontSize: 16 },
  card: { padding: spacing.md, borderRadius: radius.card, backgroundColor: colors.surface, gap: spacing.sm },
});
