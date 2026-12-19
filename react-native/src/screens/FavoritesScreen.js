import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Alert } from 'react-native';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../services/orderService';

export default function FavoritesScreen({ navigation }) {
  const { favorites, setFavoriteMeal, setPendingOrder } = useApp();

  const onMakeDefault = async (item) => {
    await setFavoriteMeal(item);
    Alert.alert('Favourite updated', `${item.name} is now your default favourite.`);
  };

  const onOrderNow = (item) => {
    setPendingOrder({ item, service: 'Chowdeck' });
    navigation.navigate('ConfirmOrder');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Favourites</Text>
        <Text style={styles.body}>Voce uses your top favourite when you say "order my favourite food".</Text>

        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          renderItem={({ item, index }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <View style={styles.avatar}><Text style={styles.avatarText}>🍲</Text></View>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{item.name}</Text>
                    {index === 0 ? <View style={styles.defaultBadge}><Text style={styles.defaultBadgeText}>Default</Text></View> : null}
                  </View>
                  <Text style={styles.meta}>{item.restaurant} · {item.service}</Text>
                  <Text style={styles.price}>{formatNaira(item.price)} · {item.eta}</Text>
                </View>
              </View>
              <View style={styles.actions}>
                {index !== 0 ? (
                  <TouchableOpacity style={styles.actionBtn} onPress={() => onMakeDefault(item)}>
                    <Text style={styles.actionText}>Set as default</Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity style={[styles.actionBtn, styles.actionBtnPrimary]} onPress={() => onOrderNow(item)}>
                  <Text style={[styles.actionText, styles.actionTextPrimary]}>Order now</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No favourites saved yet.</Text>}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: spacing.lg },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  body: { fontSize: 14, color: colors.textMuted, marginTop: 6, marginBottom: spacing.lg, lineHeight: 20 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, ...shadow.card },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  avatarText: { fontSize: 24 },
  nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  name: { fontSize: 16, fontWeight: '700', color: colors.text, marginRight: 8 },
  defaultBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  defaultBadgeText: { fontSize: 10, fontWeight: '800', color: '#166534' },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 3 },
  price: { fontSize: 13, color: colors.primaryDark, marginTop: 4, fontWeight: '600' },
  actions: { flexDirection: 'row', marginTop: spacing.md, justifyContent: 'flex-end', flexWrap: 'wrap' },
  actionBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, marginLeft: 8, marginTop: 6 },
  actionBtnPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  actionText: { fontSize: 13, fontWeight: '700', color: colors.text },
  actionTextPrimary: { color: colors.white },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40 },
});
