import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft } from "lucide-react-native";
import { goBackOr } from "@/lib/navigation";
import { colors, fonts, ui } from "@/theme";

/**
 * Barra verde do topo das telas internas (detalhe, avaliar, gerenciar, editar):
 * botão "voltar" com o nome da tela anterior e, opcionalmente, um título.
 */
export default function TopBar({
  backLabel,
  backHref,
  title,
}: {
  backLabel: string;
  /** Para onde ir se não houver tela anterior na pilha (ex.: app aberto por link). */
  backHref: string;
  title?: string;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16 }]}>
      <Pressable
        onPress={() => goBackOr(backHref)}
        hitSlop={10}
        style={({ pressed }) => [styles.back, pressed && ui.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Voltar para ${backLabel}`}
      >
        <ArrowLeft size={15} color="rgba(255,255,255,0.85)" />
        <Text style={styles.backText}>{backLabel}</Text>
      </Pressable>
      {title ? <Text style={styles.title}>{title}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.forest,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  back: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" },
  backText: { fontFamily: fonts.body400, fontSize: 13, color: "rgba(255,255,255,0.85)" },
  title: { fontFamily: fonts.display600, fontSize: 20, color: "#fff", marginTop: 4 },
});
