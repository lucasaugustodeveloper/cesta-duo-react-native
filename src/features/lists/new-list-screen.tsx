import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listsApi } from '@/api/lists';
import { colors, radius, spacing, touchTarget } from '@/theme/tokens';

export default function NewListScreen() {
  const [name, setName] = useState('');
  const queryClient = useQueryClient();
  const create = useMutation({
    mutationFn: (value: string) => listsApi.create(value),
    onSuccess: async (list) => {
      await queryClient.invalidateQueries({ queryKey: ['lists'] });
      router.replace({ pathname: '/list/[id]', params: { id: list.id } });
    },
  });

  return (
    <SafeAreaView style={styles.screen}>
      <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/')} style={styles.back}>
        <Text style={styles.text}>Voltar</Text>
      </Pressable>
      <Text style={styles.heading}>Nova lista</Text>
      <Text style={styles.text}>Nome da lista</Text>
      <TextInput
        accessibilityLabel="Nome da lista"
        autoFocus
        maxLength={80}
        onChangeText={setName}
        placeholder="Ex.: Compras da semana"
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
        value={name}
      />
      {create.isError && <Text accessibilityRole="alert" style={styles.text}>
        {create.error instanceof Error ? create.error.message : 'Não foi possível criar a lista. Tente novamente.'}
      </Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !name.trim() || create.isPending }}
        disabled={!name.trim() || create.isPending}
        onPress={() => create.mutate(name.trim())}
        style={styles.button}>
        <Text style={styles.text}>{create.isPending ? 'Criando…' : 'Criar lista'}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.md, gap: spacing.md },
  back: { minHeight: touchTarget, justifyContent: 'center' },
  heading: { color: colors.text, fontSize: 28, fontWeight: '700', marginBottom: spacing.md },
  text: { color: colors.text, fontSize: 16 },
  input: { minHeight: touchTarget, color: colors.text, backgroundColor: colors.surface, borderRadius: radius.sm, paddingHorizontal: spacing.md, fontSize: 16 },
  button: { minHeight: touchTarget, backgroundColor: colors.accentButton, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md },
});
