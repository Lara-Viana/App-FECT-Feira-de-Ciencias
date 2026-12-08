// Detalhe de um projeto. O id vem nos parâmetros da rota: /projetos/detalhe?id=XXXX

import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { MapPin, Users, GraduationCap, Star, type LucideIcon } from "lucide-react-native";
import PageShell from "@/components/PageShell";
import TopBar from "@/components/TopBar";
import AreaChip from "@/components/AreaChip";
import ProjectVisual from "@/components/ProjectVisual";
import DataState from "@/components/DataState";
import { useProject } from "@/hooks/useProjects";
import { colors, fonts, ui } from "@/theme";

export default function ProjetoDetalhePage() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { project, loading, error } = useProject(id ?? null);

  return (
    <>
      <TopBar backLabel="Projetos" backHref="/projetos" />

      <PageShell>
        <DataState loading={loading} error={error} />
        {!loading && !error && !project && (
          <Text style={[ui.muted, styles.pad]}>Projeto não encontrado.</Text>
        )}

        {project && (
          <>
            <ProjectVisual area={project.area} code={project.code} style={{ height: 176 }} />

            <View style={styles.body}>
              <View style={styles.meta}>
                <AreaChip area={project.area} />
                {project.score !== null && (
                  <View style={styles.score}>
                    <Star size={13} fill={colors.amber} color={colors.amber} />
                    <Text style={styles.scoreText}>{project.score.toFixed(1)}</Text>
                  </View>
                )}
              </View>

              <Text style={styles.title}>{project.title}</Text>
              <Text style={styles.description}>{project.description}</Text>

              <View style={[ui.card, { marginTop: 24 }]}>
                <DetailRow icon={Users} label="Grupo" value={project.group.join(", ")} />
                <DetailRow icon={GraduationCap} label="Orientação" value={project.advisor} divider />
                <DetailRow icon={MapPin} label="Localização" value={project.location} divider />
              </View>

              {project.score !== null && project.feedback && (
                <View style={[ui.card, styles.feedback]}>
                  <Text style={styles.feedbackTitle}>Avaliação da banca</Text>
                  <Text style={[ui.muted, { marginTop: 8 }]}>{project.feedback}</Text>
                </View>
              )}
            </View>
          </>
        )}
      </PageShell>
    </>
  );
}

/** Linha de informação com ícone (grupo, orientador, local). */
function DetailRow({
  icon: Icon,
  label,
  value,
  divider,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  divider?: boolean;
}) {
  return (
    <View style={[styles.row, divider && styles.divider]}>
      <View style={styles.rowIcon}>
        <Icon size={14} strokeWidth={2} color={colors.forest} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 24 },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  meta: { flexDirection: "row", alignItems: "center", gap: 8 },
  score: { flexDirection: "row", alignItems: "center", gap: 4 },
  scoreText: { fontFamily: fonts.body500, fontSize: 12, color: colors.forest },
  title: { fontFamily: fonts.display600, fontSize: 22, lineHeight: 27, color: colors.ink, marginTop: 8 },
  description: {
    fontFamily: fonts.body400,
    fontSize: 14,
    lineHeight: 22,
    color: colors.inkSoft,
    marginTop: 12,
  },
  feedback: { marginTop: 24, padding: 16 },
  feedbackTitle: { fontFamily: fonts.display600, fontSize: 15, color: colors.ink },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginTop: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper2,
  },
  rowLabel: { fontFamily: fonts.body400, fontSize: 11, color: colors.inkSoft },
  rowValue: { fontFamily: fonts.body500, fontSize: 14, lineHeight: 19, color: colors.ink },
});
