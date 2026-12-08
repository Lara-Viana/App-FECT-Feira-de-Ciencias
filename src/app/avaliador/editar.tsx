// Formulário de projeto — serve para CRIAR e para EDITAR:
//   /avaliador/editar          -> projeto novo (Create)
//   /avaliador/editar?id=XXXX  -> edita o projeto existente (Update)

import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { Redirect, useLocalSearchParams } from "expo-router";
import PageShell from "@/components/PageShell";
import TopBar from "@/components/TopBar";
import DataState from "@/components/DataState";
import Field from "@/components/Field";
import OptionList from "@/components/OptionList";
import { useAuth } from "@/context/AuthContext";
import { useProject } from "@/hooks/useProjects";
import { atualizarProjeto, criarProjeto, type ProjectInput } from "@/lib/projectsService";
import { goBackOr } from "@/lib/navigation";
import type { Area, Project } from "@/lib/mockData";
import { colors, ui } from "@/theme";

const AREAS: Area[] = ["Exatas", "Biológicas", "Agrárias", "Humanas", "Tecnologia"];

export default function EditarProjetoPage() {
  const { id: idParam } = useLocalSearchParams<{ id?: string }>();
  const id = idParam || null; // null = criando projeto novo
  const { session, loading } = useAuth();
  const { project, loading: loadingProject, error } = useProject(id);

  if (loading) return null;
  if (session?.role !== "professor") return <Redirect href="/login" />;

  return (
    <>
      <TopBar
        backLabel="Gerenciar projetos"
        backHref="/avaliador/gerenciar"
        title={id ? "Editar projeto" : "Novo projeto"}
      />

      <PageShell>
        {id && <DataState loading={loadingProject} error={error} />}
        {id && !loadingProject && !error && !project && (
          <Text style={[ui.muted, styles.pad]}>Projeto não encontrado.</Text>
        )}
        {/* Sem id: formulário em branco. Com id: espera o projeto carregar para preencher. */}
        {!id && <FormularioProjeto />}
        {id && project && <FormularioProjeto key={project.id} project={project} />}
      </PageShell>
    </>
  );
}

/** Texto de um campo -> lista de nomes (um por linha). */
const linhasParaLista = (texto: string) =>
  texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** Formulário de cadastro. Se receber `project`, funciona como edição. */
function FormularioProjeto({ project }: { project?: Project }) {
  const editando = Boolean(project);

  // Estado de cada campo (começa vazio ao criar, ou com os dados atuais ao editar).
  const [code, setCode] = useState(project?.code ?? "");
  const [title, setTitle] = useState(project?.title ?? "");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [area, setArea] = useState<Area>(project?.area ?? "Tecnologia");
  const [group, setGroup] = useState(project?.group.join("\n") ?? "");
  const [advisor, setAdvisor] = useState(project?.advisor ?? "");
  const [location, setLocation] = useState(project?.location ?? "Quadra 1");
  const [studentUsername, setStudentUsername] = useState(project?.studentUsername ?? "");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = async () => {
    // Campos editáveis do formulário.
    const dados = {
      code: code.trim(),
      title: title.trim(),
      summary: summary.trim(),
      description: description.trim(),
      area,
      group: linhasParaLista(group),
      advisor: advisor.trim(),
      location: location.trim(),
      studentUsername: studentUsername.trim(),
    };

    // Campos obrigatórios (na web era o atributo `required`).
    const faltando = [
      !dados.code && "código",
      !dados.title && "título",
      !dados.summary && "resumo",
      !dados.description && "descrição",
      dados.group.length === 0 && "integrantes",
      !dados.advisor && "orientador(a)",
      !dados.location && "localização",
    ].filter(Boolean);
    if (faltando.length > 0) {
      setErro(`Preencha: ${faltando.join(", ")}.`);
      return;
    }

    Keyboard.dismiss();
    setSaving(true);
    setErro(null);

    try {
      if (project) {
        // UPDATE — não mexe em nota/feedback, que pertencem à avaliação.
        await atualizarProjeto(project.id, dados);
      } else {
        // CREATE — projeto novo nasce sem nota.
        const novo: ProjectInput = { ...dados, image: dados.title, score: null, feedback: null };
        await criarProjeto(novo);
      }
      goBackOr("/avaliador/gerenciar");
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao salvar.");
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      {erro && (
        <View style={ui.alertBox}>
          <Text style={[ui.muted, { color: colors.ink }]}>{erro}</Text>
        </View>
      )}

      <Field
        label="Código do estande (ex.: A-07)"
        value={code}
        onChangeText={setCode}
        autoCapitalize="characters"
      />
      <Field label="Título" value={title} onChangeText={setTitle} />
      <Field label="Resumo (uma frase)" value={summary} onChangeText={setSummary} />
      <Field
        label="Descrição completa"
        multiline
        rows={5}
        value={description}
        onChangeText={setDescription}
      />

      <OptionList
        label="Área"
        layout="chips"
        options={AREAS.map((a) => ({ value: a, label: a }))}
        value={area}
        onChange={setArea}
      />

      <Field
        label="Integrantes do grupo (um por linha)"
        multiline
        rows={3}
        value={group}
        onChangeText={setGroup}
        autoCapitalize="words"
      />
      <Field label="Orientador(a)" value={advisor} onChangeText={setAdvisor} autoCapitalize="words" />
      <Field label="Localização" value={location} onChangeText={setLocation} />
      <Field
        label="Usuário do aluno responsável (opcional)"
        value={studentUsername}
        onChangeText={setStudentUsername}
        placeholder="ex.: maria.souza"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Pressable
        onPress={handleSubmit}
        disabled={saving}
        style={({ pressed }) => [ui.primaryButton, (pressed || saving) && { opacity: 0.6 }]}
        accessibilityRole="button"
        accessibilityState={{ disabled: saving }}
      >
        <Text style={ui.primaryButtonText}>
          {saving ? "Salvando…" : editando ? "Salvar alterações" : "Cadastrar projeto"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 24 },
  form: { paddingHorizontal: 20, paddingTop: 20, gap: 16 },
});
