import { useFonts } from 'expo-font';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ListSummary } from '@/api/list.types';
import { groupListsByStatus } from '@/domain/home-ordering';
import { colors, radius, spacing, touchTarget, typography } from '@/theme/tokens';

type HomeState = 'loading' | 'error' | 'success';

interface HomeViewProps {
  state: HomeState;
  lists: readonly ListSummary[];
  online: boolean;
  errorMessage?: string;
  onCreate(): void;
  onOpen(id: string): void;
  onRetry(): void;
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const date = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

function formatMoney(cents: number): string {
  return currency.format(cents / 100).replace(/\u00a0/g, ' ');
}

function formatDate(value: string): string {
  return date.format(new Date(value));
}

function ListCard({ list, onOpen }: { list: ListSummary; onOpen(id: string): void }) {
  const completed = list.status === 'completed';
  const progress = list.itemCount === 0 ? 0 : Math.round(list.checkedCount / list.itemCount * 100);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${list.name}, lista ${completed ? 'concluída' : 'ativa'}`}
      onPress={() => onOpen(list.id)}
      style={styles.card}>
      <View style={styles.cardHeading}>
        <Text style={styles.cardTitle}>{list.name}</Text>
        {completed && <Text style={styles.badge}>Concluída</Text>}
      </View>
      <Text style={styles.secondary}>{list.checkedCount} de {list.itemCount} itens marcados</Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.secondary}>{progress}% concluído</Text>
      <View style={styles.cardFooter}>
        <View style={styles.footerColumn}>
          <Text style={styles.secondary}>{completed ? 'Gasto' : 'Total estimado'}</Text>
          <Text style={styles.amount}>{formatMoney(completed ? (list.finalTotalCents ?? 0) : list.totalCents)}</Text>
        </View>
        <View style={styles.footerColumn}>
          <Text style={styles.secondary}>{completed ? 'Concluída em' : 'Atualizada em'}</Text>
          <Text style={styles.date}>{formatDate(completed ? (list.completedAt ?? list.updatedAt) : list.updatedAt)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function HomeView({ state, lists, online, errorMessage, onCreate, onOpen, onRetry }: HomeViewProps) {
  const [fontLoaded] = useFonts({ Lora_700Bold: require('@expo-google-fonts/lora/700Bold/Lora_700Bold.ttf') });
  const [offlineMessage, setOfflineMessage] = useState(false);
  const sections = groupListsByStatus(lists);

  function create() {
    if (!online) {
      setOfflineMessage(true);
      return;
    }
    setOfflineMessage(false);
    onCreate();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.brand, { fontFamily: fontLoaded ? typography.brand : 'serif' }]}>Cesta Duo</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="+ NOVA LISTA" onPress={create} style={styles.createButton}>
            <Text style={styles.createText}>+ NOVA LISTA</Text>
          </Pressable>
        </View>
        {offlineMessage && <Text accessibilityRole="alert" style={styles.notice}>Criar lista requer conexão.</Text>}

        {state === 'loading' && <Text style={styles.message}>Carregando listas…</Text>}
        {state === 'error' && (
          <View style={styles.stateBox}>
            <Text style={styles.message}>{errorMessage ?? 'Não foi possível carregar as listas.'}</Text>
            <Pressable accessibilityRole="button" onPress={onRetry} style={styles.secondaryButton}>
              <Text style={styles.buttonText}>Tentar novamente</Text>
            </Pressable>
          </View>
        )}
        {state === 'success' && sections.active.length === 0 && sections.completed.length === 0 && (
          <View style={styles.stateBox}>
            <Text style={styles.message}>Você ainda não tem listas.</Text>
            <Pressable accessibilityRole="button" onPress={create} style={styles.secondaryButton}>
              <Text style={styles.buttonText}>Criar primeira lista</Text>
            </Pressable>
          </View>
        )}
        {state === 'success' && sections.active.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Listas ativas</Text>
            {sections.active.map((list) => <ListCard key={list.id} list={list} onOpen={onOpen} />)}
          </View>
        )}
        {state === 'success' && sections.completed.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Concluídas</Text>
            {sections.completed.map((list) => <ListCard key={list.id} list={list} onOpen={onOpen} />)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl * 3, gap: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'space-between' },
  brand: { color: colors.accent, fontSize: 28, fontWeight: '700' },
  createButton: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.md, backgroundColor: colors.accentButton, borderRadius: radius.sm },
  createText: { color: colors.textOnAccent, fontFamily: typography.body, fontWeight: '700' },
  section: { gap: spacing.md },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.lg, gap: spacing.sm, minHeight: touchTarget },
  cardHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: spacing.sm },
  cardTitle: { color: colors.text, fontSize: 20, fontWeight: '700', flexShrink: 1 },
  badge: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  secondary: { color: colors.textSecondary, fontSize: 14 },
  progressTrack: { height: 8, borderRadius: radius.pill, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.accent },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.sm },
  footerColumn: { gap: spacing.xs },
  amount: { color: colors.accent, fontSize: 18, fontWeight: '700' },
  date: { color: colors.text, fontSize: 14 },
  stateBox: { alignItems: 'flex-start', gap: spacing.md, padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.card },
  message: { color: colors.text, fontSize: 16 },
  secondaryButton: { minHeight: touchTarget, justifyContent: 'center', backgroundColor: colors.accentButton, paddingHorizontal: spacing.md, borderRadius: radius.sm },
  buttonText: { color: colors.textOnAccent, fontWeight: '700' },
  notice: { color: colors.text, backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.sm },
});
