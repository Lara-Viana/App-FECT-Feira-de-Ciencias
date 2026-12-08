// Mensagens padronizadas de "carregando" e "erro" para as telas que leem do Firestore.

import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors, ui } from "@/theme";

export default function DataState({
  loading,
  error,
}: {
  loading: boolean;
  error: string | null;
}) {
  if (error) {
    return (
      <View style={[ui.alertBox, styles.error]}>
        <Text style={[ui.muted, { color: colors.ink }]}>
          Não foi possível carregar os dados: {error}
        </Text>
      </View>
    );
  }
  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.forest} />
        <Text style={ui.muted}>Carregando…</Text>
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  error: { marginHorizontal: 20, marginTop: 20 },
  loading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
});
