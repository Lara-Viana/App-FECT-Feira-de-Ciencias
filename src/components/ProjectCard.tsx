import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MapPin } from "lucide-react-native";
import type { Project } from "@/lib/mockData";
import { colors, fonts, ui } from "@/theme";
import AreaChip from "./AreaChip";
import ProjectVisual from "./ProjectVisual";

/** Cartão de um projeto na lista; ao tocar abre a tela de detalhe. */
export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/projetos/detalhe", params: { id: project.id } })}
      style={({ pressed }) => [ui.card, pressed && styles.pressed]}
      accessibilityRole="link"
      accessibilityLabel={project.title}
    >
      <ProjectVisual area={project.area} code={project.code} style={{ height: 128 }} />
      <View style={styles.body}>
        <View style={styles.top}>
          <AreaChip area={project.area} />
          {project.score !== null && (
            <Text style={styles.score}>{project.score.toFixed(1)}</Text>
          )}
        </View>
        <Text style={styles.title}>{project.title}</Text>
        <Text style={[ui.muted, styles.summary]}>{project.summary}</Text>
        <View style={styles.footer}>
          <Text style={styles.group} numberOfLines={1}>
            {project.group.join(", ")}
          </Text>
          <View style={styles.location}>
            <MapPin size={12} color={colors.inkSoft} />
            <Text style={styles.locationText}>{project.location.split(" – ")[0]}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { borderColor: colors.forest },
  body: { padding: 16 },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },
  score: { fontFamily: fonts.mono500, fontSize: 12, color: colors.forest },
  title: { fontFamily: fonts.display600, fontSize: 16, lineHeight: 21, color: colors.ink },
  summary: { marginTop: 6 },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  group: { flex: 1, fontFamily: fonts.body400, fontSize: 12, color: colors.inkSoft },
  location: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: 8 },
  locationText: { fontFamily: fonts.body400, fontSize: 11, color: colors.inkSoft },
});
