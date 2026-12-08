import { Pressable, StyleSheet, Text, View } from "react-native";
import { Redirect, router } from "expo-router";
import { CircleCheck, CircleDashed, ChevronRight, Settings2 } from "lucide-react-native";
import Header from "@/components/Header";
import PageShell from "@/components/PageShell";
import AreaChip from "@/components/AreaChip";
import DataState from "@/components/DataState";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/hooks/useProjects";
import type { Area } from "@/lib/mockData";
import { colors, fonts, ui } from "@/theme";

export default function AvaliadorPage() {
  const { session, loading } = useAuth();
  // Projetos vindos do Firestore em tempo real.
  const { projects, loading: loadingProjects, error } = useProjects();

  // Só professor acessa esta tela; os demais vão para o login.
  if (loading) return null;
  if (session?.role !== "professor") return <Redirect href="/login" />;

  // Separa os projetos ainda sem nota dos já avaliados.
  const pending = projects.filter((p) => p.score === null);
  const done = projects.filter((p) => p.score !== null);

  return (
    <>
      <Header eyebrow={session.name} title="Avaliar projetos" />
      <PageShell>
        <DataState loading={loadingProjects} error={error} />

        <View style={styles.section}>
          {/* Atalho para o CRUD completo de projetos (criar, editar, excluir). */}
          <Pressable
            onPress={() => router.push("/avaliador/gerenciar")}
            style={({ pressed }) => [ui.outlineButton, { marginBottom: 16 }, pressed && ui.pressed]}
            accessibilityRole="link"
          >
            <Settings2 size={15} color={colors.forest} />
            <Text style={ui.outlineButtonText}>Gerenciar projetos</Text>
          </Pressable>
          <View style={styles.stats}>
            <StatCard label="Pendentes" value={pending.length} color={colors.amber} />
            <StatCard label="Avaliados" value={done.length} color={colors.forest} />
          </View>
        </View>

        <View style={[styles.section, { marginTop: 28 }]}>
          <Text style={ui.sectionTitle}>Pendentes de avaliação</Text>
          <View style={styles.list}>
            {pending.map((p) => (
              <EvalRow key={p.id} id={p.id} code={p.code} title={p.title} area={p.area} evaluated={false} />
            ))}
            {!loadingProjects && pending.length === 0 && (
              <Text style={[ui.muted, { paddingVertical: 8 }]}>
                Todos os projetos já foram avaliados.
              </Text>
            )}
          </View>
        </View>

        <View style={[styles.section, { marginTop: 28 }]}>
          <Text style={ui.sectionTitle}>Já avaliados</Text>
          <View style={styles.list}>
            {done.map((p) => (
              <EvalRow key={p.id} id={p.id} code={p.code} title={p.title} area={p.area} evaluated score={p.score!} />
            ))}
          </View>
        </View>
      </PageShell>
    </>
  );
}

/** Cartão com um número grande (ex.: quantos projetos pendentes). */
function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[ui.card, styles.stat]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** Linha clicável de um projeto; leva ao formulário de avaliação. */
function EvalRow({
  id,
  code,
  title,
  area,
  evaluated,
  score,
}: {
  id: string;
  code: string;
  title: string;
  area: Area;
  evaluated: boolean;
  score?: number;
}) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/avaliador/avaliar", params: { id } })}
      style={({ pressed }) => [ui.card, styles.row, pressed && { borderColor: colors.forest }]}
      accessibilityRole="link"
      accessibilityLabel={`Avaliar ${title}`}
    >
      {evaluated ? (
        <CircleCheck size={18} color={colors.forest} />
      ) : (
        <CircleDashed size={18} color={colors.amber} />
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={ui.mono}>{code}</Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={{ marginTop: 4 }}>
          <AreaChip area={area} />
        </View>
      </View>
      {evaluated && score !== undefined && <Text style={styles.score}>{score.toFixed(1)}</Text>}
      <ChevronRight size={16} color={colors.inkSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 20, paddingTop: 20 },
  stats: { flexDirection: "row", gap: 12 },
  stat: { flex: 1, padding: 14 },
  statValue: { fontFamily: fonts.display600, fontSize: 24 },
  statLabel: { fontFamily: fonts.body400, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  list: { marginTop: 12, gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  title: { fontFamily: fonts.display600, fontSize: 14, lineHeight: 19, color: colors.ink },
  score: { fontFamily: fonts.mono500, fontSize: 13, color: colors.forest },
});
