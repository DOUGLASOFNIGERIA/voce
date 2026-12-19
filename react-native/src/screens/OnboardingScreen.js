import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, TouchableOpacity, SafeAreaView } from 'react-native';
import { colors, spacing, radius } from '../theme/theme';
import PrimaryButton from '../components/PrimaryButton';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '🎙️',
    title: 'Talk, and it gets done.',
    body: 'Voce listens to your voice and turns simple words into real actions — so you can focus on what matters.',
  },
  {
    id: '2',
    emoji: '🍲',
    title: 'Order your favourites, hands-free.',
    body: 'Just say "Voce, help me order my favourite food from Chowdeck" and Voce handles the rest.',
  },
  {
    id: '3',
    emoji: '🤝',
    title: 'Built to give you a hand.',
    body: 'Voce is designed for people who need a little extra help — clear, patient, and always ready.',
  },
];

export default function OnboardingScreen({ navigation }) {
  const [index, setIndex] = useState(0);
  const listRef = useRef(null);

  const goNext = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1 });
    } else {
      navigation.replace('Permissions');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.brand}>voce</Text>
        <TouchableOpacity onPress={() => navigation.replace('Permissions')}>
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          setIndex(i);
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.emojiWrap}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <PrimaryButton
          title={index === SLIDES.length - 1 ? 'Get started' : 'Next'}
          onPress={goNext}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  brand: { fontSize: 28, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  skip: { fontSize: 15, color: colors.textMuted, fontWeight: '600' },
  slide: { width, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center' },
  emojiWrap: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  emoji: { fontSize: 64 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', marginBottom: spacing.md, lineHeight: 36 },
  body: { fontSize: 16, color: colors.textMuted, textAlign: 'center', lineHeight: 24, paddingHorizontal: spacing.md },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: spacing.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C9DAD7', marginHorizontal: 4 },
  dotActive: { width: 22, backgroundColor: colors.primary },
});
