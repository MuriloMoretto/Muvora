import { useCallback, useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { DateForm } from '../components/DateForm';
import { DateRow } from '../components/DateRow';
import { Notice, noticeFromResult, type NoticeData } from '../components/Notice';
import { EmptyState, Fab, FilterBar, ScreenHeader, SearchBar } from '../components/ui';
import { colors, spacing } from '../constants/theme';
import { datesRepository } from '../db/datesRepository';
import { cancelReminder, syncDateReminder } from '../services/notifications';
import { quickAction } from '../services/quickAction';
import type { ImportantDate, NewImportantDate } from '../types';
import { daysUntil, nextOccurrence, parseISODate } from '../utils/date';

const NOTICE_MS = 6000;

type Filter = 'todas' | 'aniversarios' | 'outras';
type Row = { item: ImportantDate; next: Date | null; days: number };

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Datas() {
  const [items, setItems] = useState<ImportantDate[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ImportantDate | null>(null);
  const [notice, setNotice] = useState<NoticeData | null>(null);
  const [filter, setFilter] = useState<Filter>('todas');
  const [query, setQuery] = useState('');

  const load = useCallback(async () => setItems(await datesRepository.list()), []);
  useFocusEffect(
    useCallback(() => {
      load();
      if (quickAction.take('new-date')) { setEditing(null); setFormOpen(true); }
    }, [load]),
  );

  const rows = useMemo<Row[]>(
    () => items.map((item) => {
      const next = nextOccurrence(item.date, item.repeatsYearly);
      return { item, next, days: daysUntil(next ?? parseISODate(item.date)) };
    }),
    [items],
  );

  const counts = useMemo(() => ({
    todas: rows.length,
    aniversarios: rows.filter((r) => r.item.category === 'aniversario').length,
    outras: rows.filter((r) => r.item.category !== 'aniversario').length,
  }), [rows]);

  const sections = useMemo(() => {
    const q = norm(query.trim());
    const visible = rows.filter((r) => {
      if (q && !norm(`${r.item.title} ${r.item.notes ?? ''}`).includes(q)) return false;
      if (filter === 'aniversarios') return r.item.category === 'aniversario';
      if (filter === 'outras') return r.item.category !== 'aniversario';
      return true;
    });
    const upcoming = visible.filter((r) => r.next !== null).sort((a, b) => a.days - b.days);
    const past = visible.filter((r) => r.next === null).sort((a, b) => b.days - a.days);
    return [
      { title: 'Hoje', data: upcoming.filter((r) => r.days === 0) },
      { title: 'Próximos 30 dias', data: upcoming.filter((r) => r.days > 0 && r.days <= 30) },
      { title: 'Mais adiante', data: upcoming.filter((r) => r.days > 30) },
      { title: 'Já passaram', data: past },
    ].filter((s) => s.data.length > 0);
  }, [rows, filter, query]);

  function openNew() { setEditing(null); setFormOpen(true); }
  function openEdit(d: ImportantDate) { setEditing(d); setFormOpen(true); }

  function showNotice(n: NoticeData | null) {
    setNotice(n);
    if (n) setTimeout(() => setNotice(null), NOTICE_MS);
  }

  async function handleSave(data: NewImportantDate) {
    let id: number;
    if (editing) {
      id = editing.id;
      await datesRepository.update(id, data);
    } else {
      id = await datesRepository.create(data);
    }
    const saved = await datesRepository.get(id);
    setFormOpen(false);
    if (saved) showNotice(noticeFromResult(await syncDateReminder(saved)));
    await load();
  }

  async function handleDelete(d: ImportantDate) {
    const fresh = await datesRepository.get(d.id);
    await cancelReminder(fresh?.notificationId ?? null);
    await datesRepository.remove(d.id);
    setFormOpen(false);
    await load();
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Datas"
        subtitle={counts.todas === 1 ? '1 data cadastrada' : `${counts.todas} datas cadastradas`}
        bottomSpace={spacing.lg}
      />
      <SectionList
        sections={sections}
        keyExtractor={(r) => String(r.item.id)}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.controls}>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar data ou nome" />
            <FilterBar
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'todas', label: 'Todas', count: counts.todas },
                { value: 'aniversarios', label: 'Aniversários', count: counts.aniversarios },
                { value: 'outras', label: 'Outras datas', count: counts.outras },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="gift"
            title={items.length === 0 ? 'Nenhuma data ainda' : 'Nada por aqui'}
            text={
              items.length === 0
                ? 'Cadastre aniversários e datas importantes. O Muvora avisa você no dia, mesmo sem abrir o app.'
                : 'Nenhuma data encontrada com esse filtro.'
            }
            actionLabel={items.length === 0 ? 'Cadastrar data' : undefined}
            onAction={items.length === 0 ? openNew : undefined}
          />
        }
        renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <DateRow item={item.item} next={item.next} days={item.days} onPress={() => openEdit(item.item)} />
          </View>
        )}
      />

      {notice ? <View style={styles.noticeWrap}><Notice notice={notice} /></View> : null}
      <Fab onPress={openNew} label="Nova data" />

      <DateForm visible={formOpen} item={editing} onSave={handleSave} onDelete={handleDelete} onClose={() => setFormOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: 120 },
  controls: { gap: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: {
    fontSize: 13, fontWeight: '800', color: colors.muted, letterSpacing: 0.8, textTransform: 'uppercase',
    marginTop: spacing.md, marginBottom: spacing.sm,
  },
  item: { marginBottom: spacing.sm },
  noticeWrap: { position: 'absolute', left: spacing.md, right: spacing.md + 70, bottom: spacing.lg },
});
