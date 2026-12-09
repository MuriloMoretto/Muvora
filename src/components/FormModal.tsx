import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { colors, radius, shadow, spacing } from '../constants/theme';
import { timeToDate, toTimeString } from '../utils/date';
import { Gradient } from './ui';

/** Moldura dos formulários: cabeçalho em degradê com Cancelar/Salvar e corpo rolável. */
export function FormModal({
  visible, title, onClose, onSave, children,
}: { visible: boolean; title: string; onClose: () => void; onSave: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Gradient style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.action}>Cancelar</Text>
          </Pressable>
          <Text style={styles.title}>{title}</Text>
          <Pressable onPress={onSave} hitSlop={12}>
            <Text style={[styles.action, styles.bold]}>Salvar</Text>
          </Pressable>
        </Gradient>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Grupo do formulário: rótulo + conteúdo. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

/** Seletor de horário "HH:MM": diálogo no Android, seletor embutido no iOS. */
export function TimeField({ value, onChange }: { value: string; onChange: (hhmm: string) => void }) {
  const [iosOpen, setIosOpen] = useState(false);
  function open() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: timeToDate(value),
        mode: 'time',
        is24Hour: true,
        onChange: (e, date) => {
          if (e.type === 'set' && date) onChange(toTimeString(date));
        },
      });
    } else {
      setIosOpen((v) => !v);
    }
  }
  return (
    <>
      <Pressable style={styles.selectBox} onPress={open}>
        <Text style={styles.selectText}>{value}</Text>
      </Pressable>
      {Platform.OS === 'ios' && iosOpen && (
        <DateTimePicker value={timeToDate(value)} mode="time" onChange={(_, d) => d && onChange(toTimeString(d))} />
      )}
    </>
  );
}

export const formStyles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 16, color: colors.text,
  },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switchCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface,
    borderRadius: radius.md, padding: spacing.md, ...shadow,
  },
  switchTitle: { fontSize: 16, color: colors.text, fontWeight: '600' },
  switchHint: { fontSize: 13, color: colors.muted, marginTop: 2 },
  remove: { color: colors.danger, fontSize: 14, fontWeight: '600' },
});

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingTop: Platform.OS === 'ios' ? 56 : 44, paddingBottom: spacing.md,
  },
  title: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  action: { fontSize: 16, color: '#E0E7FF' },
  bold: { fontWeight: '800', color: '#FFFFFF' },
  body: { padding: spacing.md, paddingBottom: spacing.xl * 2 },
  field: { marginTop: spacing.md },
  label: { fontSize: 13, fontWeight: '700', color: colors.muted, marginBottom: spacing.sm, letterSpacing: 0.3 },
  hint: { fontSize: 13, color: colors.muted, marginTop: spacing.sm },
  selectBox: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 12, alignSelf: 'flex-start', minWidth: 110,
  },
  selectText: { fontSize: 16, color: colors.text, fontWeight: '600' },
});
