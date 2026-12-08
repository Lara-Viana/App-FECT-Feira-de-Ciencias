import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Trophy, Medal, Award, ArrowRight } from "lucide-react-native";
import Header from "@/components/Header";
import PageShell from "@/components/PageShell";
import ProjectVisual from "@/components/ProjectVisual";
import DataState from "@/components/DataState";
import { useProjects } from "@/hooks/useProjects";
import { winners, eventInfo } from "@/lib/mockData";
import { colors, fonts, ui } from "@/theme";

const placeMeta = {
  1: { label: "1º lugar", icon: Trophy, color: "#E2A23B" },
  2: { label: "2º lugar", icon: Medal, color: "#9AA5AE" },
  3: { label: "3º lugar", icon: Medal, color: "#B08D57" },
} as const;

const abrirProjeto = (id: string) =>
  router.push({ pathname: "/projetos/detalhe", params: { id } });

export default function PremiacaoPage() {
  const { projects, loading, error } = useProjects();

  // O pódio é calculado a partir das notas gravadas no Firestore:
  // os 3 projetos avaliados com maior nota.
  const podium = projects
    .filter((p) => p.score !== null)
    .sort((a, b) => (b.score as number) - (a.score as number))
    .slice(0, 3);

  // As menções honrosas continuam definidas manualmente em mockData.ts.
  const mentions = winners
    .filter((w) => w.place === "menção")
    .map((w) => ({ winner: w, project: projects.find((p) => p.id === w.projectId) }))
    .filter((m) => m.project);

  return (
    <>
      <Header eyebrow={eventInfo.edition} title="Projetos vencedores" />
      <PageShell>
        <DataState loading={loading} error={error} />

        {!loading && !error && podium.length === 0 && (
          <Text style={[ui.muted, styles.pad]}>
            Ainda não há projetos avaliados. O pódio aparece assim que as notas forem lançadas.
          </Text>
        )}

        <View style={styles.list}>
          {podium.map((project, index) => {
            const meta = placeMeta[(index + 1) as 1 | 2 | 3];
            const Icon = meta.icon;
            return (
              <Pressable
                key={project.id}
                onPress={() => abrirProjeto(project.id)}
                style={({ pressed }) => [ui.card, styles.row, pressed && { borderColor: colors.forest }]}
                accessibilityRole="link"
              >
                <ProjectVisual area={project.area} code={project.code} style={styles.thumb} iconSize={26} />
                <View style={styles.info}>
                  <View style={styles.place}>
                    <Icon size={13} color={meta.color} />
                    <Text style={[styles.placeText, { color: meta.color }]}>
                      {meta.label} · {project.score!.toFixed(1)}
                    </Text>
                  </View>
                  <Text style={styles.title} numberOfLines={1}>
                    {project.title}
                  </Text>
                  <Text style={styles.group} numberOfLines={1}>
                    {project.group.join(", ")}
                  </Text>
                </View>
                <ArrowRight size={16} color={colors.inkSoft} style={{ alignSelf: "center" }} />
              </Pressable>
            );
          })}
        </View>

        {mentions.length > 0 && (
          <View style={styles.mentions}>
            <View style={styles.h2}>
              <Award size={16} color={colors.forest} />
              <Text style={styles.h2Text}>Menções honrosas</Text>
            </View>
            <View style={{ marginTop: 12, gap: 12 }}>
              {mentions.map(({ winner, project }) => (
                <Pressable
                  key={winner.projectId + winner.category}
                  onPress={() => abrirProjeto(project!.id)}
                  style={({ pressed }) => [ui.card, styles.row, pressed && { borderColor: colors.forest }]}
                  accessibilityRole="link"
                >
                  <ProjectVisual area={project!.area} code={project!.code} style={styles.thumbSmall} iconSize={22} />
                  <View style={[styles.info, { alignSelf: "center" }]}>
                    <Text style={styles.category}>{winner.category}</Text>
                    <Text style={styles.title} numberOfLines={1}>
                      {project!.title}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </PageShell>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 24 },
  list: { paddingHorizontal: 20, paddingTop: 20, gap: 12 },
  row: { flexDirection: "row", gap: 12, padding: 12 },
  thumb: { width: 80, height: 80 },
  thumbSmall: { width: 64, height: 64 },
  info: { flex: 1, minWidth: 0 },
  place: { flexDirection: "row", alignItems: "center", gap: 4 },
  placeText: { fontFamily: fonts.mono500, fontSize: 11 },
  title: { fontFamily: fonts.display600, fontSize: 14, lineHeight: 19, color: colors.ink, marginTop: 4 },
  group: { fontFamily: fonts.body400, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  mentions: { paddingHorizontal: 20, marginTop: 32 },
  h2: { flexDirection: "row", alignItems: "center", gap: 6 },
  h2Text: { fontFamily: fonts.display600, fontSize: 16, color: colors.ink },
  category: { fontFamily: fonts.body400, fontSize: 11, color: colors.inkSoft },
});
