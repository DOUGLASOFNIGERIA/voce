import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList } from 'react-native';
import { colors, spacing } from '../theme/theme';
import { useApp } from '../context/AppContext';
import OrderCard from '../components/OrderCard';
import PrimaryButton from '../components/PrimaryButton';

export default function HistoryScreen({ navigation }) {
  const { history } = useApp();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Order history</Text>
        <Text style={styles.body}>Your recent orders placed through Voce.</Text>

        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          renderItem={({ item }) => <OrderCard order={item} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🧾</Text>
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptyBody}>When you place an order, it will show up here.</Text>
              <PrimaryButton title="Order my favourite" onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })} style={{ marginTop: spacing.md, alignSelf: 'center', minWidth: 220 }} />
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: spacing.lg },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  body: { fontSize: 14, color: colors.textMuted, marginTop: 6, marginBottom: spacing.lg },
  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: spacing.lg },
  emptyIcon: { fontSize: 48, marginBottom: spacing.md },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 6 },
  emptyBody: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
});

