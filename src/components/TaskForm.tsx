import { useEffect, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { CATEGORIES } from '../constants/categories';
import { REMINDER_OPTIONS } from '../constants/reminders';
import { colors, spacing } from '../constants/theme';
import type { Category, NewTask, Task } from '../types';
import { formatDateTime } from '../utils/date';

type Props = {
  visible: boolean;
  /** Tarefa em edição; null para criar uma nova. */
  task: Task | null;
  onSave: (data: NewTask) => void;
  onDelete: (task: Task) => void;
  onClose: () => void;
};

export function TaskForm({ visible, task, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('pessoal');
  const [categoryOther, setCategoryOther] = useState('');
  const [due, setDue] = useState<Date | null>(null);
  const [remind, setRemind] = useState(30);
  const [showIosPicker, setShowIosPicker] = useState(false);

  // Preenche o formulário toda vez que ele é aberto.
  useEffect(() => {
    if (!visible) return;
    setTitle(task?.title ?? '');
    setDescription(task?.description ?? '');
    setCategory(task?.category ?? 'pessoal');
    setCategoryOther(task?.categoryOther ?? '');
    setDue(task?.dueAt ? new Date(task.dueAt) : null);
    setRemind(task?.remindMinutesBefore ?? 30);
    setShowIosPicker(false);
  }, [visible, task]);

  function pickDueDate() {
    const base = due ?? new Date();
    if (Platform.OS === 'android') {
      // O Android escolhe data e hora em duas etapas.
      DateTimePickerAndroid.open({
        value: base,
        mode: 'date',
        onChange: (e, date) => {
          if (e.type !== 'set' || !date) return;
          DateTimePickerAndroid.open({
            value: date,
            mode: 'time',
            is24Hour: true,
            onChange: (e2, dateTime) => {
              if (e2.type === 'set' && dateTime) setDue(dateTime);
            },
          });
        },
      });
    } else {
      setShowIosPicker((v) => !v);
    }
  }

  function handleSave() {
    const trimmed = title.trim();
    if (!trimmed) {
      Alert.alert('Título obrigatório', 'Dê um nome para a tarefa.');
      return;
    }
    onSave({
      title: trimmed,
      description: description.trim() || null,
      category,
      categoryOther: category === 'outros' ? categoryOther.trim() || null : null,
      dueAt: due ? due.toISOString() : null,
      remindMinutesBefore: remind,
    });
  }

  function handleDelete() {
    if (!task) return;
    Alert.alert('Excluir tarefa', `Excluir "${task.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => onDelete(task) },
    ]);
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.headerAction}>Cancelar</Text>
          </Pressable>
          <Text style={styles.headerTitle}>{task ? 'Editar tarefa' : 'Nova tarefa'}</Text>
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
            placeholder="Ex.: Pagar a conta de luz"
            placeholderTextColor={colors.muted}
          />

          <Text style={styles.label}>Descrição</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={description}
            onChangeText={setDescription}
            placeholder="Detalhes (opcional)"
            placeholderTextColor={colors.muted}
            multiline
          />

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
              placeholder="Especifique a categoria (ex.: Mercado, Estudos)"
              placeholderTextColor={colors.muted}
              maxLength={40}
            />
          )}

          <Text style={styles.label}>Prazo</Text>
          <View style={styles.row}>
            <Pressable style={styles.dueButton} onPress={pickDueDate}>
              <Text style={styles.dueText}>{due ? formatDateTime(due.toISOString()) : 'Definir data e hora'}</Text>
            </Pressable>
            {due && (
              <Pressable onPress={() => { setDue(null); setShowIosPicker(false); }} hitSlop={12}>
                <Text style={styles.remove}>Remover</Text>
              </Pressable>
            )}
          </View>
          {Platform.OS === 'ios' && showIosPicker && (
            <DateTimePicker
              value={due ?? new Date()}
              mode="datetime"
              onChange={(_, date) => date && setDue(date)}
            />
          )}

          {due && (
            <>
              <Text style={styles.label}>Lembrete</Text>
              <View style={styles.chips}>
                {REMINDER_OPTIONS.map((o) => (
                  <Chip key={o.value} label={o.label} active={remind === o.value} onPress={() => setRemind(o.value)} />
                ))}
              </View>
            </>
          )}

          {task && (
            <Pressable style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteText}>Excluir tarefa</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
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
  chip: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: 14 },
  chipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dueButton: {
    flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: spacing.md, paddingVertical: 12,
  },
  dueText: { fontSize: 16, color: colors.text },
  remove: { color: colors.danger, fontSize: 14 },
  deleteButton: {
    marginTop: spacing.lg, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1, borderColor: colors.danger, alignItems: 'center',
  },
  deleteText: { color: colors.danger, fontSize: 16, fontWeight: '600' },
});
