import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Switch, Text, TextInput, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { DATE_CATEGORIES } from '../constants/categories';
import { DATE_REMINDER_OPTIONS } from '../constants/reminders';
import { colors } from '../constants/theme';
import { getDefaultDateTime } from '../services/settings';
import type { Category, ImportantDate, NewImportantDate } from '../types';
import { formatFullDate, parseISODate, toISODate } from '../utils/date';
import { Chip } from './Chip';
import { Field, FormModal, TimeField, formStyles } from './FormModal';
import { Button } from './ui';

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
  const [category, setCategory] = useState<Category>('aniversario');
  const [categoryOther, setCategoryOther] = useState('');
  const [notes, setNotes] = useState('');
  const [repeatsYearly, setRepeatsYearly] = useState(true);
  const [remind, setRemind] = useState(1);
  const [remindTime, setRemindTime] = useState('09:00');
  const [showIosPicker, setShowIosPicker] = useState(false);

  // Preenche o formulário toda vez que ele é aberto.
  useEffect(() => {
    if (!visible) return;
    setTitle(item?.title ?? '');
    setDate(item ? parseISODate(item.date) : new Date());
    setCategory(item?.category ?? 'aniversario');
    setCategoryOther(item?.categoryOther ?? '');
    setNotes(item?.notes ?? '');
    setRepeatsYearly(item?.repeatsYearly ?? true);
    setRemind(item?.remindDaysBefore ?? 1);
    setShowIosPicker(false);
    if (item) setRemindTime(item.remindTime);
    else getDefaultDateTime().then(setRemindTime);
  }, [visible, item]);

  function pickCategory(c: Category) {
    setCategory(c);
    // Aniversários repetem todo ano.
    if (c === 'aniversario') setRepeatsYearly(true);
  }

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
      Alert.alert('Título obrigatório', 'Dê um nome para a data. Ex.: Maria.');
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
      remindTime,
    });
  }

  function handleDelete() {
    if (!item) return;
    Alert.alert('Excluir data', `Excluir "${item.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => onDelete(item) },
    ]);
  }

  const isBirthday = category === 'aniversario';

  return (
    <FormModal visible={visible} title={item ? 'Editar data' : 'Nova data'} onClose={onClose} onSave={handleSave}>
      <Field label="Categoria">
        <View style={formStyles.chips}>
          {DATE_CATEGORIES.map((c) => (
            <Chip key={c.value} label={c.label} active={category === c.value} onPress={() => pickCategory(c.value)} />
          ))}
        </View>
        {category === 'outros' && (
          <TextInput
            style={[formStyles.input, { marginTop: 8 }]}
            value={categoryOther}
            onChangeText={setCategoryOther}
            placeholder="Especifique a categoria (ex.: Escola, Igreja)"
            placeholderTextColor={colors.faint}
            maxLength={40}
          />
        )}
      </Field>

      <Field label={isBirthday ? 'Nome' : 'Título'}>
        <TextInput
          style={formStyles.input}
          value={title}
          onChangeText={setTitle}
          placeholder={isBirthday ? 'Ex.: Maria' : 'Ex.: Vencimento do seguro'}
          placeholderTextColor={colors.faint}
        />
      </Field>

      <Field
        label={isBirthday ? 'Data de nascimento' : 'Data'}
        hint={isBirthday ? 'Com o ano de nascimento certo, o aviso mostra a idade.' : undefined}
      >
        <Pressable style={formStyles.input} onPress={pickDate}>
          <Text style={{ fontSize: 16, color: colors.text }}>{formatFullDate(date)}</Text>
        </Pressable>
        {Platform.OS === 'ios' && showIosPicker && (
          <DateTimePicker value={date} mode="date" onChange={(_, picked) => picked && setDate(picked)} />
        )}
      </Field>

      <View style={[formStyles.switchCard, { marginTop: 16 }]}>
        <View style={{ flex: 1 }}>
          <Text style={formStyles.switchTitle}>Repete todo ano</Text>
          <Text style={formStyles.switchHint}>Ideal para aniversários e datas comemorativas.</Text>
        </View>
        <Switch
          value={repeatsYearly}
          onValueChange={setRepeatsYearly}
          trackColor={{ true: colors.primary, false: colors.border }}
          thumbColor="#FFFFFF"
        />
      </View>

      <Field label="Lembrete">
        <View style={formStyles.chips}>
          {DATE_REMINDER_OPTIONS.map((o) => (
            <Chip key={o.value} label={o.label} active={remind === o.value} onPress={() => setRemind(o.value)} />
          ))}
        </View>
      </Field>

      {remind >= 0 && (
        <Field label="Horário do aviso" hint="Você pode mudar o horário padrão em Ajustes.">
          <TimeField value={remindTime} onChange={setRemindTime} />
        </Field>
      )}

      <Field label="Observações">
        <TextInput
          style={[formStyles.input, formStyles.multiline]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Detalhes (opcional)"
          placeholderTextColor={colors.faint}
          multiline
        />
      </Field>

      {item && <Button kind="danger" icon="trash" label="Excluir data" onPress={handleDelete} style={{ marginTop: 32 }} />}
    </FormModal>
  );
}
