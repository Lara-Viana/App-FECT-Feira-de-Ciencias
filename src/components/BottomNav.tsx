import { Pressable, StyleSheet, Text, View } from "react-native";
import { usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Home,
  FlaskConical,
  Trophy,
  ClipboardCheck,
  UserCircle2,
  LogIn,
  type LucideIcon,
} from "lucide-react-native";
import { useAuth } from "@/context/AuthContext";
import { goToTab } from "@/lib/navigation";
import { colors, fonts } from "@/theme";

type Tab = {
  href: string;
  label: string;
  icon: LucideIcon;
};

/**
 * Barra de navegação inferior.
 * A última aba muda conforme o perfil: Entrar (visitante), Avaliar (professor) ou Minha nota (aluno).
 */
export default function BottomNav() {
  const pathname = usePathname();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();

  const baseTabs: Tab[] = [
    { href: "/", label: "Início", icon: Home },
    { href: "/projetos", label: "Projetos", icon: FlaskConical },
    { href: "/premiacao", label: "Premiação", icon: Trophy },
  ];

  // Escolhe a última aba de acordo com o perfil logado.
  let lastTab: Tab;
  if (session?.role === "professor") {
    lastTab = { href: "/avaliador", label: "Avaliar", icon: ClipboardCheck };
  } else if (session?.role === "aluno") {
    lastTab = { href: "/aluno", label: "Minha nota", icon: UserCircle2 };
  } else {
    lastTab = { href: "/login", label: "Entrar", icon: LogIn };
  }

  const tabs = [...baseTabs, lastTab];

  return (
    <View
      style={[styles.nav, { paddingBottom: insets.bottom }]}
      accessibilityRole="tablist"
      accessibilityLabel="Navegação principal"
    >
      {tabs.map((tab) => {
        // Aba ativa: a Início só quando a rota é exatamente "/"; as outras por prefixo.
        const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        const Icon = tab.icon;
        const color = active ? colors.forest : colors.inkSoft;
        return (
          <Pressable
            key={tab.href}
            onPress={() => {
              if (!active || pathname !== tab.href) goToTab(tab.href);
            }}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.label}
          >
            <Icon size={22} strokeWidth={active ? 2.4 : 1.8} color={color} />
            <Text style={[styles.label, { color }, active && styles.labelActive]}>
              {tab.label}
            </Text>
            <View
              style={[styles.dot, { backgroundColor: active ? colors.amber : "transparent" }]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: "rgba(255,253,247,0.97)",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 10,
  },
  label: { fontFamily: fonts.body400, fontSize: 11 },
  labelActive: { fontFamily: fonts.body600 },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
