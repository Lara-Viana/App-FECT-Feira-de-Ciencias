import { useMemo, useState, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Header from "@/components/Header";
import PageShell from "@/components/PageShell";
import ProjectCard from "@/components/ProjectCard";
import DataState from "@/components/DataState";
import { useProjects } from "@/hooks/useProjects";
import type { Area } from "@/lib/mockData";
import { colors, fonts, ui } from "@/theme";

const areas: Area[] = ["Exatas", "Biológicas", "Agrárias", "Humanas", "Tecnologia"];

export default function ProjetosPage() {
  // Projetos vêm do Firestore em tempo real (CRUD — "R" de Read).
  const { projects, loading, error } = useProjects();
  const [filter, setFilter] = useState<Area | "Todos">("Todos");

  // Filtra pela área escolhida; recalcula só quando a lista ou o filtro mudam.
  const filtered = useMemo(
    () => (filter === "Todos" ? projects : projects.filter((p) => p.area === filter)),
    [filter, projects]
  );

  return (
    <>
      <Header eyebrow={`${projects.length} projetos em exibição`} title="Projetos da feira" />
      <PageShell>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          <FilterPill active={filter === "Todos"} onPress={() => setFilter("Todos")}>
            Todos
          </FilterPill>
          {areas.map((area) => (
            <FilterPill key={area} active={filter === area} onPress={() => setFilter(area)}>
              {area}
            </FilterPill>
          ))}
        </ScrollView>

        <DataState loading={loading} error={error} />

        <View style={styles.list}>
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
          {!loading && !error && filtered.length === 0 && (
            <Text style={[ui.muted, styles.empty]}>Nenhum projeto encontrado.</Text>
          )}
        </View>
      </PageShell>
    </>
  );
}

/** Botão de filtro por área. */
function FilterPill({
  active,
  onPress,
  children,
}: {
  active: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, active ? styles.pillActive : null]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.pillText, { color: active ? "#fff" : colors.inkSoft }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 8, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#fff",
  },
  pillActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  pillText: { fontFamily: fonts.body500, fontSize: 13 },
  list: { paddingHorizontal: 20, marginTop: 16, gap: 16 },
  empty: { paddingVertical: 32, textAlign: "center" },
});
