import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GraduationCap, FlaskConical, Eye, ChevronLeft, type LucideIcon } from "lucide-react-native";
import PageShell from "@/components/PageShell";
import Field from "@/components/Field";
import OptionList from "@/components/OptionList";
import { useAuth } from "@/context/AuthContext";
import { mockProfessors, mockStudents } from "@/lib/mockData";
import { goToTab } from "@/lib/navigation";
import { colors, fonts, ui } from "@/theme";

// Etapas da tela: escolher o perfil -> (professor | aluno) preencher o login.
type Step = "select" | "professor" | "aluno";

/**
 * Login SIMULADO: o usuário escolhe um nome da lista e a sessão é guardada no
 * AsyncStorage (veja AuthContext). Não há verificação real de senha nesta etapa.
 */
export default function LoginPage() {
  const [step, setStep] = useState<Step>("select");
  const { loginAs } = useAuth();
  const insets = useSafeAreaInsets();

  // Visitante não precisa de login: vai direto para o início.
  const continueAsVisitor = () => goToTab("/");

  return (
    <>
      <View style={[styles.hero, { paddingTop: insets.top + 32 }]}>
        {step !== "select" ? (
          <Pressable
            onPress={() => setStep("select")}
            hitSlop={10}
            style={({ pressed }) => [styles.back, pressed && ui.pressed]}
            accessibilityRole="button"
          >
            <ChevronLeft size={16} color="rgba(255,255,255,0.85)" />
            <Text style={styles.backText}>Voltar</Text>
          </Pressable>
        ) : (
          <Text style={styles.eyebrow}>Feira de Ciências</Text>
        )}
        <Text style={styles.heroTitle}>
          {step === "select" && "Como você vai participar hoje?"}
          {step === "professor" && "Acesso do professor avaliador"}
          {step === "aluno" && "Acesso do aluno expositor"}
        </Text>
      </View>

      <PageShell>
        <View style={styles.content}>
          {step === "select" && (
            <View style={{ gap: 12 }}>
              <RoleCard
                icon={FlaskConical}
                title="Professor avaliador"
                description="Avalie os projetos e registre notas e feedback."
                onPress={() => setStep("professor")}
              />
              <RoleCard
                icon={GraduationCap}
                title="Aluno expositor"
                description="Acompanhe a nota e o feedback do seu projeto."
                onPress={() => setStep("aluno")}
              />
              <RoleCard
                icon={Eye}
                title="Visitante"
                description="Veja os projetos e a programação, sem precisar de login."
                onPress={continueAsVisitor}
              />
            </View>
          )}

          {step === "professor" && (
            <LoginForm
              placeholderLabel="Selecione seu nome (protótipo)"
              users={mockProfessors.map((p) => ({ value: p.username, label: p.name }))}
              onSubmit={(username) => {
                const prof = mockProfessors.find((p) => p.username === username);
                if (!prof) return;
                loginAs({ role: "professor", name: prof.name, username: prof.username });
                router.replace("/avaliador");
              }}
            />
          )}

          {step === "aluno" && (
            <LoginForm
              placeholderLabel="Selecione seu nome (protótipo)"
              users={mockStudents.map((s) => ({ value: s.username, label: s.name }))}
              onSubmit={(username) => {
                const student = mockStudents.find((s) => s.username === username);
                if (!student) return;
                loginAs({
                  role: "aluno",
                  name: student.name,
                  username: student.username,
                  projectId: student.projectId,
                });
                router.replace("/aluno");
              }}
            />
          )}

          <Pressable onPress={continueAsVisitor} style={styles.visitor} accessibilityRole="link">
            <Text style={styles.visitorText}>Continuar navegando como visitante</Text>
          </Pressable>
        </View>
      </PageShell>
    </>
  );
}

/** Botão grande de escolha de perfil (professor, aluno ou visitante). */
function RoleCard({
  icon: Icon,
  title,
  description,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [ui.card, styles.roleCard, pressed && { borderColor: colors.forest }]}
      accessibilityRole="button"
    >
      <View style={styles.roleIcon}>
        <Icon size={20} strokeWidth={1.8} color={colors.forest} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleTitle}>{title}</Text>
        <Text style={[ui.muted, { marginTop: 2 }]}>{description}</Text>
      </View>
    </Pressable>
  );
}

/** Formulário de login (lista de usuários + campo de senha ilustrativo). */
function LoginForm({
  placeholderLabel,
  users,
  onSubmit,
}: {
  placeholderLabel: string;
  users: { value: string; label: string }[];
  onSubmit: (username: string) => void;
}) {
  const [selected, setSelected] = useState(users[0]?.value ?? "");
  const [password, setPassword] = useState("");

  return (
    <View style={{ gap: 16 }}>
      <OptionList label={placeholderLabel} options={users} value={selected} onChange={setSelected} />

      <Field
        label="Senha"
        value={password}
        onChangeText={setPassword}
        placeholder="••••••••"
        secureTextEntry
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={() => onSubmit(selected)}
        hint="Protótipo de telas — a autenticação real será conectada na próxima etapa."
      />

      <Pressable
        onPress={() => onSubmit(selected)}
        style={({ pressed }) => [ui.primaryButton, pressed && ui.pressed]}
        accessibilityRole="button"
      >
        <Text style={ui.primaryButtonText}>Entrar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.forest, paddingHorizontal: 20, paddingBottom: 40 },
  back: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 16, alignSelf: "flex-start" },
  backText: { fontFamily: fonts.body400, fontSize: 13, color: "rgba(255,255,255,0.85)" },
  eyebrow: { fontFamily: fonts.mono400, fontSize: 11, color: "rgba(255,255,255,0.7)" },
  heroTitle: { fontFamily: fonts.display600, fontSize: 24, lineHeight: 30, color: "#fff", marginTop: 4 },
  content: { paddingHorizontal: 20, paddingTop: 24 },
  roleCard: { flexDirection: "row", alignItems: "flex-start", gap: 14, padding: 16 },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper2,
  },
  roleTitle: { fontFamily: fonts.display600, fontSize: 15, color: colors.ink },
  visitor: { marginTop: 32, alignSelf: "center" },
  visitorText: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.inkSoft,
    textDecorationLine: "underline",
  },
});
