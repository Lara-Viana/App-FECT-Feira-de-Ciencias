// Formulário de avaliação (UPDATE no CRUD): grava nota e feedback no Firestore.
// O id do projeto vem nos parâmetros da rota: /avaliador/avaliar?id=XXXX

import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { Redirect, useLocalSearchParams } from "expo-router";
import { CheckCircle2 } from "lucide-react-native";
import PageShell from "@/components/PageShell";
import TopBar from "@/components/TopBar";
import ProjectVisual from "@/components/ProjectVisual";
import AreaChip from "@/components/AreaChip";
import DataState from "@/components/DataState";
import Field from "@/components/Field";
import { useAuth } from "@/context/AuthContext";
import { useProject } from "@/hooks/useProjects";
import { salvarAvaliacao } from "@/lib/projectsService";
import type { Project } from "@/lib/mockData";
import { colors, fonts, ui } from "@/theme";

export default function AvaliarProjetoPage() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { session, loading } = useAuth();
  const { project, loading: loadingProject, error } = useProject(id ?? null);

  // Só professor acessa esta tela.
  if (loading) return null;
  if (session?.role !== "professor") return <Redirect href="/login" />;

  return (
    <>
      <TopBar backLabel="Avaliar projetos" backHref="/avaliador" />

      <PageShell>
        <DataState loading={loadingProject} error={error} />
        {!loadingProject && !error && !project && (
          <Text style={[ui.muted, styles.pad]}>Projeto não encontrado.</Text>
        )}
        {/* key = id: ao trocar de projeto o formulário recomeça com os valores certos */}
        {project && <FormularioAvaliacao key={project.id} project={project} />}
      </PageShell>
    </>
  );
}

/** Formulário de nota + feedback de um projeto. */
function FormularioAvaliacao({ project }: { project: Project }) {
  // Valores iniciais = avaliação já existente (permite corrigir uma nota).
  const [score, setScore] = useState(project.score?.toString() ?? "");
  const [feedback, setFeedback] = useState(project.feedback ?? "");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = async () => {
    // Validação (na web era feita pelo navegador com required/min/max).
    // Aceita vírgula como separador decimal, como no teclado brasileiro.
    const nota = Number(score.trim().replace(",", "."));
    if (score.trim() === "" || Number.isNaN(nota) || nota < 0 || nota > 10) {
      setErro("Informe uma nota entre 0 e 10.");
      return;
    }
    if (!feedback.trim()) {
      setErro("Escreva um feedback para o grupo.");
      return;
    }

    Keyboard.dismiss();
    setSaving(true);
    setErro(null);
    try {
      await salvarAvaliacao(project.id, Math.round(nota * 10) / 10, feedback.trim());
      setSaved(true);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ProjectVisual area={project.area} code={project.code} style={{ height: 128 }} />

      <View style={styles.body}>
        <AreaChip area={project.area} />
        <Text style={styles.title}>{project.title}</Text>
        <Text style={[ui.muted, { marginTop: 6 }]}>{project.group.join(", ")}</Text>

        {saved && (
          <View style={[ui.alertBox, styles.success]}>
            <CheckCircle2 size={16} color={colors.forest} />
            <Text style={styles.successText}>Avaliação salva no banco de dados.</Text>
          </View>
        )}
        {erro && (
          <View style={[ui.alertBox, { marginTop: 20 }]}>
            <Text style={[ui.muted, { color: colors.ink }]}>{erro}</Text>
          </View>
        )}

        <View style={styles.form}>
          <Field
            label="Nota (0 a 10)"
            value={score}
            keyboardType="decimal-pad"
            maxLength={4}
            onChangeText={(t) => {
              setScore(t);
              setSaved(false);
            }}
          />

          <Field
            label="Feedback para o grupo"
            multiline
            rows={5}
            value={feedback}
            onChangeText={(t) => {
              setFeedback(t);
              setSaved(false);
            }}
            placeholder="Descreva pontos fortes e sugestões de melhoria..."
          />

          <Pressable
            onPress={handleSubmit}
            disabled={saving}
            style={({ pressed }) => [ui.primaryButton, (pressed || saving) && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityState={{ disabled: saving }}
          >
            <Text style={ui.primaryButtonText}>{saving ? "Salvando…" : "Salvar avaliação"}</Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 24 },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  title: { fontFamily: fonts.display600, fontSize: 19, lineHeight: 24, color: colors.ink, marginTop: 8 },
  success: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderColor: colors.forest,
  },
  successText: { fontFamily: fonts.body400, fontSize: 13, color: colors.forest },
  form: { marginTop: 24, gap: 20 },
});
