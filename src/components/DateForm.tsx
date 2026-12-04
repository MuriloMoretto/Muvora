import { useEffect, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Switch, Text, TextInput, View,
} from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { CATEGORIES } from '../constants/categories';
import { DATE_REMINDER_OPTIONS } from '../constants/reminders';
import { colors, spacing } from '../constants/theme';
import type { Category, ImportantDate, NewImportantDate } from '../types';
import { formatFullDate, parseISODate, toISODate } from '../utils/date';
import { Chip } from './Chip';

type Props = {
  visible: boolean;
  /** Data em edição; null para criar uma nova. */
  item: ImportantDate | null;
  onSave: (data: NewImportantDate) => void;
  onDelete: (item: ImportantDate) => void;
  onClose: () => void;
};

export function DateForm({ visible, item, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date());
  const [category, setCategory] = useState<Category>('pessoal');
  const [categoryOther, setCategoryOther] = useState('');
  const [notes, setNotes] = useState('');
  const [repeatsYearly, setRepeatsYearly] = useState(false);
  const [remind, setRemind] = useState(1);
  const [showIosPicker, setShowIosPicker] = useState(false);

  // Preenche o formulário toda vez que ele é aberto.
  useEffect(() => {
    if (!visible) return;
    setTitle(item?.title ?? '');
    setDate(item ? parseISODate(item.date) : new Date());
    setCategory(item?.category ?? 'pessoal');
    setCategoryOther(item?.categoryOther ?? '');
    setNotes(item?.notes ?? '');
    setRepeatsYearly(item?.repeatsYearly ?? false);
    setRemind(item?.remindDaysBefore ?? 1);
    setShowIosPicker(false);
  }, [visible, item]);

  function pickDate() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: date,
        mode: 'date',
        onChange: (e, picked) => {
          if (e.type === 'set' && picked) setDate(picked);
        },
      });
    } else {
      setShowIosPicker((v) => !v);
    }
  }

  function handleSave() {
    const trimmed = title.trim();
    if (!trimmed) {
      Alert.alert('Título obrigatório', 'Dê um nome para a data. Ex.: Aniversário da Maria.');
      return;
    }
    onSave({
      title: trimmed,
      date: toISODate(date),
      category,
      categoryOther: category === 'outros' ? categoryOther.trim() || null : null,
      notes: notes.trim() || null,
      repeatsYearly,
      remindDaysBefore: remind,
    });
  }

  function handleDelete() {
    if (!item) return;
    Alert.alert('Excluir data', `Excluir "${item.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => onDelete(item) },
    ]);
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.headerAction}>Cancelar</Text>
          </Pressable>
          <Text style={styles.headerTitle}>{item ? 'Editar data' : 'Nova data'}</Text>
          <Pressable onPress={handleSave} hitSlop={12}>
            <Text style={[styles.headerAction, styles.bold]}>Salvar</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Título *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Ex.: Aniversário da Maria"
            placeholderTextColor={colors.muted}
          />

          <Text style={styles.label}>Data</Text>
          <Pressable style={styles.dateButton} onPress={pickDate}>
            <Text style={styles.dateText}>{formatFullDate(date)}</Text>
          </Pressable>
          {Platform.OS === 'ios' && showIosPicker && (
            <DateTimePicker value={date} mode="date" onChange={(_, picked) => picked && setDate(picked)} />
          )}

          <View style={styles.switchRow}>
            <View style={styles.flex}>
              <Text style={styles.switchTitle}>Repete todo ano</Text>
              <Text style={styles.hint}>Ideal para aniversários e datas comemorativas.</Text>
            </View>
            <Switch
              value={repeatsYearly}
              onValueChange={setRepeatsYearly}
              trackColor={{ true: colors.primary, false: colors.border }}
            />
          </View>

          <Text style={styles.label}>Categoria</Text>
          <View style={styles.chips}>
            {CATEGORIES.map((c) => (
              <Chip key={c.value} label={c.label} active={category === c.value} onPress={() => setCategory(c.value)} />
            ))}
          </View>
          {category === 'outros' && (
            <TextInput
              style={[styles.input, styles.otherInput]}
              value={categoryOther}
              onChangeText={setCategoryOther}
              placeholder="Especifique a categoria (ex.: Escola, Igreja)"
              placeholderTextColor={colors.muted}
              maxLength={40}
            />
          )}

          <Text style={styles.label}>Observações</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Detalhes (opcional)"
            placeholderTextColor={colors.muted}
            multiline
          />

          <Text style={styles.label}>Lembrete</Text>
          <View style={styles.chips}>
            {DATE_REMINDER_OPTIONS.map((o) => (
              <Chip key={o.value} label={o.label} active={remind === o.value} onPress={() => setRemind(o.value)} />
            ))}
          </View>
          {remind >= 0 && <Text style={[styles.hint, styles.hintSpaced]}>O aviso chega às 9h.</Text>}

          {item && (
            <Pressable style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteText}>Excluir data</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingTop: Platform.OS === 'ios' ? 56 : 40, paddingBottom: spacing.md,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  headerAction: { fontSize: 16, color: colors.primary },
  bold: { fontWeight: '700' },
  body: { padding: spacing.md, paddingBottom: spacing.lg * 2 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginTop: spacing.md, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 16, color: colors.text,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  otherInput: { marginTop: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  dateButton: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: spacing.md, paddingVertical: 12,
  },
  dateText: { fontSize: 16, color: colors.text },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  switchTitle: { fontSize: 16, color: colors.text, fontWeight: '500' },
  hint: { fontSize: 13, color: colors.muted, marginTop: 2 },
  hintSpaced: { marginTop: spacing.sm },
  deleteButton: {
    marginTop: spacing.lg, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1, borderColor: colors.danger, alignItems: 'center',
  },
  deleteText: { color: colors.danger, fontSize: 16, fontWeight: '600' },
});
