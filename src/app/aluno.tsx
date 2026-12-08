import { StyleSheet, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { Star, Clock3, Users, MapPin } from "lucide-react-native";
import Header from "@/components/Header";
import PageShell from "@/components/PageShell";
import AreaChip from "@/components/AreaChip";
import ProjectVisual from "@/components/ProjectVisual";
import DataState from "@/components/DataState";
import { useAuth } from "@/context/AuthContext";
import { useProject } from "@/hooks/useProjects";
import { colors, fonts, ui } from "@/theme";

export default function AlunoPage() {
  const { session, loading } = useAuth();
  // Busca em tempo real o projeto do aluno logado (nota e feedback aparecem assim que o professor salvar).
  const { project, loading: loadingProject, error } = useProject(session?.projectId ?? null);

  if (loading) return null;
  if (session?.role !== "aluno") return <Redirect href="/login" />;

  // Enquanto carrega, em caso de erro ou sem projeto vinculado, mostra o aviso correspondente.
  if (loadingProject || error || !project) {
    return (
      <>
        <Header eyebrow={session.name} title="Meu projeto" />
        <PageShell>
          <DataState loading={loadingProject} error={error} />
          {!loadingProject && !error && (
            <Text style={[ui.muted, styles.pad]}>Nenhum projeto vinculado a este usuário.</Text>
          )}
        </PageShell>
      </>
    );
  }

  return (
    <>
      <Header eyebrow={session.name} title="Meu projeto" />
      <PageShell>
        <ProjectVisual area={project.area} code={project.code} style={{ height: 144 }} />

        <View style={styles.body}>
          <AreaChip area={project.area} />
          <Text style={styles.title}>{project.title}</Text>

          <View style={[ui.card, { marginTop: 16 }]}>
            <View style={styles.row}>
              <Users size={15} color={colors.forest} />
              <Text style={styles.rowText}>{project.group.join(", ")}</Text>
            </View>
            <View style={[styles.row, styles.divider]}>
              <MapPin size={15} color={colors.forest} />
              <Text style={styles.rowText}>{project.location}</Text>
            </View>
          </View>

          <View style={{ marginTop: 24 }}>
            {project.score !== null ? (
              <View style={[ui.card, styles.scoreCard]}>
                <Text style={styles.scoreLabel}>Sua nota</Text>
                <View style={styles.scoreRow}>
                  <Star size={28} fill={colors.amber} color={colors.amber} />
                  <Text style={styles.score}>{project.score.toFixed(1)}</Text>
                </View>

                {project.feedback && (
                  <View style={styles.feedback}>
                    <Text style={styles.feedbackTitle}>Feedback da banca avaliadora</Text>
                    <Text style={[ui.muted, { marginTop: 8 }]}>{project.feedback}</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={[ui.card, styles.pending]}>
                <Clock3 size={22} color={colors.amber} />
                <Text style={styles.pendingTitle}>Ainda não avaliado</Text>
                <Text style={[ui.muted, { marginTop: 6, textAlign: "center" }]}>
                  A banca avaliadora ainda não passou pelo seu estande. Assim que a nota e o
                  feedback forem lançados, eles aparecem aqui.
                </Text>
              </View>
            )}
          </View>
        </View>
      </PageShell>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 24 },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  title: { fontFamily: fonts.display600, fontSize: 20, lineHeight: 25, color: colors.ink, marginTop: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  rowText: { flex: 1, fontFamily: fonts.body400, fontSize: 13, color: colors.ink },
  scoreCard: { padding: 20, alignItems: "center" },
  scoreLabel: { fontFamily: fonts.body400, fontSize: 12, color: colors.inkSoft },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  score: { fontFamily: fonts.display600, fontSize: 40, color: colors.forest },
  feedback: {
    alignSelf: "stretch",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  feedbackTitle: { fontFamily: fonts.display600, fontSize: 14, color: colors.ink },
  pending: { padding: 24, alignItems: "center" },
  pendingTitle: { fontFamily: fonts.display600, fontSize: 15, color: colors.ink, marginTop: 12 },
});
