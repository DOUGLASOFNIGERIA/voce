import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Voice from '@react-native-voice/voice';
import { colors, spacing, radius, shadow } from '../theme/theme';
import PrimaryButton from '../components/PrimaryButton';
import OrderCard from '../components/OrderCard';
import { useApp } from '../context/AppContext';
import { QUICK_SUGGESTIONS } from '../utils/constants';

export default function HomeScreen({ navigation }) {
  const { profile, handleTranscript, isProcessing, lastTranscript, lastResponse, activeOrder, pendingOrder, favorites } = useApp();
  const [listening, setListening] = useState(false);
  const [typed, setTyped] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [liveText, setLiveText] = useState('');
  const liveTextRef = useRef('');
  const pulse = useRef(new Animated.Value(1)).current;
  const navRef = useRef(navigation);
  navRef.current = navigation;

  useEffect(() => {
    Voice.onSpeechStart = () => { setListening(true); setVoiceError(''); };
    Voice.onSpeechEnd = () => { setListening(false); };
    Voice.onSpeechResults = (e) => {
      const text = e.value?.[0] || '';
      liveTextRef.current = text;
      setLiveText(text);
    };
    Voice.onSpeechPartialResults = (e) => {
      const text = e.value?.[0] || '';
      if (text) { liveTextRef.current = text; setLiveText(text); }
    };
    Voice.onSpeechError = (e) => {
      setListening(false);
      const msg = e.error?.message || 'Voice error';
      // "No match" / "7" are common when user is silent; don't alarm them.
      if (!/no match|7|empty/i.test(msg)) setVoiceError('Could not hear clearly. Try again or type your command.');
    };
    return () => {
      Voice.destroy().then(Voice.removeAllListeners).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (listening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.15, duration: 700, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [listening]);

  const runCommand = async (text) => {
    const result = await handleTranscript(text);
    if (result?.nav?.screen) {
      // Small delay so the user sees the response before navigation.
      setTimeout(() => {
        navRef.current.navigate(result.nav.screen);
      }, 350);
    }
  };

  const toggleListen = async () => {
    setVoiceError('');
    if (listening) {
      try {
        await Voice.stop();
        setListening(false);
        const finalText = (liveTextRef.current || liveText).trim();
        if (finalText) {
          await runCommand(finalText);
          setLiveText('');
        }
      } catch (e) {
        setListening(false);
      }
      return;
    }

    try {
      setLiveText('');
      await Voice.destroy();
      Voice.onSpeechStart = () => { setListening(true); setVoiceError(''); };
      Voice.onSpeechEnd = () => { setListening(false); };
      Voice.onSpeechResults = (e) => { const t = e.value?.[0] || ''; liveTextRef.current = t; setLiveText(t); };
      Voice.onSpeechPartialResults = (e) => { const t = e.value?.[0] || ''; if (t) { liveTextRef.current = t; setLiveText(t); } };
      Voice.onSpeechError = (e) => {
        setListening(false);
        const msg = e.error?.message || '';
        if (!/no match|7|empty/i.test(msg)) setVoiceError('Could not hear clearly. Try again or type your command.');
      };
      await Voice.start('en-US');
    } catch (e) {
      setListening(false);
      setVoiceError('Voice recognition is not available here. You can type your command below.');
    }
  };

  const submitTyped = async () => {
    const t = typed.trim();
    if (!t) return;
    setTyped('');
    await runCommand(t);
  };

  const greetingName = profile?.name ? `, ${profile.name.split(' ')[0]}` : '';

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View>
              <Text style={styles.hello}>Hello{greetingName} 👋</Text>
              <Text style={styles.subtitle}>What can Voce do for you?</Text>
            </View>
            <View style={styles.brandBadge}><Text style={styles.brandBadgeText}>voce</Text></View>
          </View>

          <View style={styles.micCard}>
            <Text style={styles.micLabel}>{listening ? 'Listening...' : isProcessing ? 'Working on it...' : 'Tap to speak'}</Text>
            <Animated.View style={{ transform: [{ scale: pulse }] }}>
              <TouchableOpacity
                onPress={toggleListen}
                activeOpacity={0.85}
                style={[styles.micButton, listening && styles.micButtonActive]}
                disabled={isProcessing}
              >
                <Text style={styles.micIcon}>{listening ? '■' : '🎙️'}</Text>
              </TouchableOpacity>
            </Animated.View>
            <Text style={styles.micHint}>
              {listening ? 'Tap again when you are done speaking' : 'Say "Voce..." followed by your request'}
            </Text>

            {liveText ? (
              <View style={styles.liveBox}>
                <Text style={styles.liveLabel}>Hearing:</Text>
                <Text style={styles.liveText}>"{liveText}"</Text>
              </View>
            ) : null}
            {voiceError ? <Text style={styles.error}>{voiceError}</Text> : null}
          </View>

          {(lastTranscript || lastResponse) ? (
            <View style={styles.responseCard}>
              {lastTranscript ? (
                <Text style={styles.transcript}><Text style={styles.responseLabel}>You: </Text>{lastTranscript}</Text>
              ) : null}
              {lastResponse ? (
                <Text style={styles.response}><Text style={styles.responseLabel}>Voce: </Text>{lastResponse}</Text>
              ) : null}
              {pendingOrder ? (
                <PrimaryButton title="Review order" onPress={() => navigation.navigate('ConfirmOrder')} style={{ marginTop: spacing.sm }} />
              ) : null}
            </View>
          ) : null}

          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Try saying</Text>
          </View>
          <View style={styles.chips}>
            {QUICK_SUGGESTIONS.map((s) => (
              <TouchableOpacity key={s} style={styles.chip} onPress={() => runCommand(s)}>
                <Text style={styles.chipText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Or type a command..."
              placeholderTextColor="#9CA3AF"
              value={typed}
              onChangeText={setTyped}
              onSubmitEditing={submitTyped}
              returnKeyType="send"
            />
            <TouchableOpacity style={styles.sendBtn} onPress={submitTyped}>
              <Text style={styles.sendBtnText}>Send</Text>
            </TouchableOpacity>
          </View>

          {activeOrder ? (
            <View style={{ marginTop: spacing.lg }}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Active order</Text>
                <TouchableOpacity onPress={() => navigation.navigate('OrderStatus')}>
                  <Text style={styles.link}>View status</Text>
                </TouchableOpacity>
              </View>
              <OrderCard order={activeOrder} onPress={() => navigation.navigate('OrderStatus')} compact />
            </View>
          ) : (
            <View style={styles.emptyOrder}>
              <Text style={styles.emptyOrderTitle}>No active order</Text>
              <Text style={styles.emptyOrderBody}>
                Your favourite is <Text style={{ fontWeight: '700', color: colors.text }}>{favorites[0]?.name || 'not set'}</Text>. Say the word and Voce will order it.
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.lg, marginTop: spacing.sm },
  hello: { fontSize: 26, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: 4 },
  brandBadge: { backgroundColor: colors.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  brandBadgeText: { color: colors.primaryDark, fontWeight: '800', fontSize: 14 },
  micCard: { backgroundColor: colors.surface, borderRadius: 24, padding: spacing.xl, alignItems: 'center', ...shadow.card },
  micLabel: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.lg },
  micButton: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  micButtonActive: { backgroundColor: '#DC2626' },
  micIcon: { fontSize: 40, color: colors.white },
  micHint: { marginTop: spacing.md, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  liveBox: { marginTop: spacing.md, backgroundColor: colors.surfaceAlt, padding: spacing.md, borderRadius: radius.md, width: '100%' },
  liveLabel: { fontSize: 12, color: colors.textMuted, marginBottom: 4, fontWeight: '600' },
  liveText: { fontSize: 15, color: colors.text, fontStyle: 'italic' },
  error: { marginTop: spacing.md, color: colors.danger, fontSize: 13, textAlign: 'center' },
  responseCard: { backgroundColor: '#ECFDF5', borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.lg, borderWidth: 1, borderColor: '#BBF7D0' },
  transcript: { fontSize: 14, color: colors.text, marginBottom: 6, lineHeight: 20 },
  response: { fontSize: 14, color: colors.primaryDark, lineHeight: 20 },
  responseLabel: { fontWeight: '700' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  chips: { marginTop: spacing.xs },
  chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: 12, borderRadius: radius.md, marginBottom: spacing.sm },
  chipText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  inputRow: { flexDirection: 'row', marginTop: spacing.md, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    marginRight: spacing.sm,
  },
  sendBtn: { backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 12, borderRadius: radius.pill },
  sendBtnText: { color: colors.white, fontWeight: '700' },
  emptyOrder: { marginTop: spacing.lg, backgroundColor: colors.surfaceAlt, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  emptyOrderTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 4 },
  emptyOrderBody: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
});

