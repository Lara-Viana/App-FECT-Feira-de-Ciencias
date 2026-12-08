import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Microscope, LogOut } from "lucide-react-native";
import { useAuth } from "@/context/AuthContext";
import { goToTab } from "@/lib/navigation";
import { colors, fonts, ui } from "@/theme";

/**
 * Cabeçalho fixo no topo de cada tela: logo FECT, botão Entrar/Sair e (opcional)
 * uma linha pequena (`eyebrow`) + título grande (`title`).
 */
export default function Header({ eyebrow, title }: { eyebrow?: string; title?: string }) {
  // Sessão atual (null = visitante sem login) e função de sair.
  const { session, logout } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
      <View style={styles.row}>
        <Pressable
          onPress={() => goToTab("/")}
          style={({ pressed }) => [styles.brand, pressed && ui.pressed]}
          accessibilityRole="link"
          accessibilityLabel="Ir para o início"
        >
          <View style={styles.logo}>
            <Microscope size={16} strokeWidth={2.2} color="#fff" />
          </View>
          <Text style={styles.brandText}>FECT</Text>
        </Pressable>

        {/* Logado: mostra o primeiro nome + sair. Visitante: botão para a tela de login. */}
        {session ? (
          <Pressable
            onPress={logout}
            hitSlop={10}
            style={({ pressed }) => [styles.action, pressed && ui.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Sair"
          >
            <Text style={styles.actionText}>{session.name.split(" ")[0]}</Text>
            <LogOut size={14} color="rgba(255,255,255,0.75)" />
          </Pressable>
        ) : (
          <Pressable
            onPress={() => goToTab("/login")}
            hitSlop={10}
            style={({ pressed }) => pressed && ui.pressed}
            accessibilityRole="link"
          >
            <Text style={[styles.actionText, styles.enter]}>Entrar</Text>
          </Pressable>
        )}
      </View>

      {(eyebrow || title) && (
        <View style={styles.titles}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          {title ? <Text style={styles.title}>{title}</Text> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.forest,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  brandText: { fontFamily: fonts.display600, fontSize: 15, color: "#fff", letterSpacing: -0.2 },
  action: { flexDirection: "row", alignItems: "center", gap: 4 },
  actionText: { fontFamily: fonts.body400, fontSize: 12, color: "rgba(255,255,255,0.75)" },
  enter: { fontFamily: fonts.body500, color: "rgba(255,255,255,0.85)" },
  titles: { marginTop: 20 },
  eyebrow: { fontFamily: fonts.mono400, fontSize: 11, letterSpacing: 0.2, color: colors.amberSoft },
  title: { fontFamily: fonts.display600, fontSize: 26, lineHeight: 32, color: "#fff", marginTop: 4 },
});
