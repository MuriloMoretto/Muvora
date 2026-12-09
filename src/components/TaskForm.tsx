import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Text, TextInput, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { PRIORITIES, REPEATS, TASK_CATEGORIES } from '../constants/categories';
import { REMINDER_OPTIONS } from '../constants/reminders';
import { colors } from '../constants/theme';
import type { Category, NewTask, Priority, Repeat, Task } from '../types';
import { formatDateTime } from '../utils/date';
import { Chip } from './Chip';
import { Field, FormModal, formStyles } from './FormModal';
import { Button } from './ui';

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
  const [priority, setPriority] = useState<Priority>(0);
  const [repeat, setRepeat] = useState<Repeat>('none');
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
    setPriority(task?.priority ?? 0);
    setRepeat(task?.repeat ?? 'none');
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
      priority,
      // Repetir só faz sentido com prazo.
      repeat: due ? repeat : 'none',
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
    <FormModal visible={visible} title={task ? 'Editar tarefa' : 'Nova tarefa'} onClose={onClose} onSave={handleSave}>
      <Field label="Título">
        <TextInput
          style={formStyles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Ex.: Pagar a conta de luz"
          placeholderTextColor={colors.faint}
        />
      </Field>

      <Field label="Descrição">
        <TextInput
          style={[formStyles.input, formStyles.multiline]}
          value={description}
          onChangeText={setDescription}
          placeholder="Detalhes (opcional)"
          placeholderTextColor={colors.faint}
          multiline
        />
      </Field>

      <Field label="Prazo">
        <View style={formStyles.row}>
          <Pressable style={[formStyles.input, { flex: 1 }]} onPress={pickDueDate}>
            <Text style={{ fontSize: 16, color: due ? colors.text : colors.faint }}>
              {due ? formatDateTime(due.toISOString()) : 'Definir data e hora'}
            </Text>
          </Pressable>
          {due && (
            <Pressable onPress={() => { setDue(null); setShowIosPicker(false); }} hitSlop={12}>
              <Text style={formStyles.remove}>Remover</Text>
            </Pressable>
          )}
        </View>
        {Platform.OS === 'ios' && showIosPicker && (
          <DateTimePicker value={due ?? new Date()} mode="datetime" onChange={(_, date) => date && setDue(date)} />
        )}
      </Field>

      {due && (
        <>
          <Field label="Lembrete">
            <View style={formStyles.chips}>
              {REMINDER_OPTIONS.map((o) => (
                <Chip key={o.value} label={o.label} active={remind === o.value} onPress={() => setRemind(o.value)} />
              ))}
            </View>
          </Field>
          <Field label="Repetição" hint={repeat === 'none' ? undefined : 'Ao concluir, o prazo avança para a próxima vez.'}>
            <View style={formStyles.chips}>
              {REPEATS.map((o) => (
                <Chip key={o.value} label={o.label} active={repeat === o.value} onPress={() => setRepeat(o.value)} />
              ))}
            </View>
          </Field>
        </>
      )}

      <Field label="Prioridade">
        <View style={formStyles.chips}>
          {PRIORITIES.map((o) => (
            <Chip key={o.value} label={o.label} active={priority === o.value} onPress={() => setPriority(o.value)} />
          ))}
        </View>
      </Field>

      <Field label="Categoria">
        <View style={formStyles.chips}>
          {TASK_CATEGORIES.map((c) => (
            <Chip key={c.value} label={c.label} active={category === c.value} onPress={() => setCategory(c.value)} />
          ))}
        </View>
        {category === 'outros' && (
          <TextInput
            style={[formStyles.input, { marginTop: 8 }]}
            value={categoryOther}
            onChangeText={setCategoryOther}
            placeholder="Especifique a categoria (ex.: Mercado, Estudos)"
            placeholderTextColor={colors.faint}
            maxLength={40}
          />
        )}
      </Field>

      {task && <Button kind="danger" icon="trash" label="Excluir tarefa" onPress={handleDelete} style={{ marginTop: 32 }} />}
    </FormModal>
  );
}
