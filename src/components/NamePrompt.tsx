import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, shadow, spacing } from '../constants/theme';
import { markNameAsked, setUserName, wasNameAsked } from '../services/settings';
import { splashStore } from '../services/splashStore';
import { LogoMark } from './Icon';
import { Button, Gradient } from './ui';

/** Na primeira abertura, pergunta como chamar o usuário (uma única vez). */
export function NamePrompt({ onSaved }: { onSaved: (name: string) => void }) {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    let cancelled = false;
    const stop = splashStore.whenDone(async () => {
      if (!(await wasNameAsked()) && !cancelled) setVisible(true);
    });
    return () => { cancelled = true; stop(); };
  }, []);

  async function save() {
    const trimmed = name.trim();
    if (trimmed) await setUserName(trimmed);
    else await markNameAsked();
    setVisible(false);
    onSaved(trimmed);
  }

  async function skip() {
    await markNameAsked();
    setVisible(false);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={skip} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <Gradient style={styles.top}>
            <LogoMark size={52} />
            <Text style={styles.welcome}>Bem-vindo ao Muvora</Text>
          </Gradient>
          <View style={styles.body}>
            <Text style={styles.question}>Como podemos te chamar?</Text>
            <Text style={styles.hint}>Seu nome aparece na saudação do Painel. Fica guardado só neste aparelho.</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Seu nome"
              placeholderTextColor={colors.faint}
              autoCapitalize="words"
              maxLength={30}
              returnKeyType="done"
              onSubmitEditing={save}
            />
            <Button label="Continuar" onPress={save} style={{ marginTop: spacing.md }} />
            <Button label="Agora não" kind="ghost" onPress={skip} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  top: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  welcome: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  body: { padding: spacing.lg },
  question: { fontSize: 18, fontWeight: '800', color: colors.text },
  hint: { fontSize: 13, color: colors.muted, marginTop: spacing.xs, marginBottom: spacing.md, lineHeight: 18 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md,
    paddingVertical: 12, fontSize: 16, color: colors.text, backgroundColor: colors.background,
  },
});
