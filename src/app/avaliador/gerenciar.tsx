// Tela "Gerenciar projetos" — central do CRUD (só professor):
//   Create  -> botão "Novo projeto" (abre o formulário em branco)
//   Read    -> lista de todos os projetos
//   Update  -> botão de lápis em cada projeto (abre o formulário preenchido)
//   Delete  -> botão de lixeira em cada projeto (pede confirmação)

import { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Redirect, router } from "expo-router";
import { Pencil, Plus, Trash2, DatabaseZap } from "lucide-react-native";
import PageShell from "@/components/PageShell";
import TopBar from "@/components/TopBar";
import AreaChip from "@/components/AreaChip";
import DataState from "@/components/DataState";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/hooks/useProjects";
import { carregarProjetosDeExemplo, excluirProjeto } from "@/lib/projectsService";
import { colors, fonts, ui } from "@/theme";

/** Pergunta "tem certeza?" — Alert nativo no celular, window.confirm no navegador. */
function confirmar(titulo: string, mensagem: string): Promise<boolean> {
  if (Platform.OS === "web") return Promise.resolve(window.confirm(`${titulo}\n\n${mensagem}`));
  return new Promise((resolve) =>
    Alert.alert(
      titulo,
      mensagem,
      [
        { text: "Cancelar", style: "cancel", onPress: () => resolve(false) },
        { text: "Excluir", style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    )
  );
}

export default function GerenciarProjetosPage() {
  const { session, loading } = useAuth();
  const { projects, loading: loadingProjects, error } = useProjects();
  const [erro, setErro] = useState<string | null>(null);

  if (loading) return null;
  if (session?.role !== "professor") return <Redirect href="/login" />;

  /** DELETE: confirma com o usuário antes de apagar do banco. */
  const handleExcluir = async (id: string, titulo: string) => {
    const ok = await confirmar(
      "Excluir projeto",
      `Excluir o projeto "${titulo}"? Essa ação não pode ser desfeita.`
    );
    if (!ok) return;
    try {
      await excluirProjeto(id);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao excluir.");
    }
  };

  /** Popula o banco vazio com os 6 projetos de exemplo. */
  const handleExemplo = async () => {
    try {
      await carregarProjetosDeExemplo();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao carregar exemplos.");
    }
  };

  return (
    <>
      <TopBar backLabel="Avaliar projetos" backHref="/avaliador" title="Gerenciar projetos" />

      <PageShell>
        <View style={styles.pad}>
          <Pressable
            onPress={() => router.push("/avaliador/editar")}
            style={({ pressed }) => [ui.primaryButton, pressed && ui.pressed]}
            accessibilityRole="link"
          >
            <Plus size={16} color="#fff" />
            <Text style={ui.primaryButtonText}>Novo projeto</Text>
          </Pressable>
        </View>

        <DataState loading={loadingProjects} error={error} />
        {erro && (
          <View style={[ui.alertBox, { marginHorizontal: 20, marginTop: 16 }]}>
            <Text style={[ui.muted, { color: colors.ink }]}>{erro}</Text>
          </View>
        )}

        {!loadingProjects && !error && projects.length === 0 && (
          <View style={styles.empty}>
            <Text style={ui.muted}>Nenhum projeto cadastrado ainda.</Text>
            <Pressable
              onPress={handleExemplo}
              style={({ pressed }) => [ui.outlineButton, { marginTop: 12 }, pressed && ui.pressed]}
              accessibilityRole="button"
            >
              <DatabaseZap size={15} color={colors.forest} />
              <Text style={ui.outlineButtonText}>Carregar projetos de exemplo</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.list}>
          {projects.map((p) => (
            <View key={p.id} style={[ui.card, styles.row]}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={ui.mono}>{p.code}</Text>
                <Text style={styles.title} numberOfLines={1}>
                  {p.title}
                </Text>
                <View style={{ marginTop: 4 }}>
                  <AreaChip area={p.area} />
                </View>
              </View>
              <Pressable
                onPress={() => router.push({ pathname: "/avaliador/editar", params: { id: p.id } })}
                style={({ pressed }) => [styles.iconButton, pressed && ui.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`Editar ${p.title}`}
              >
                <Pencil size={16} color={colors.forest} />
              </Pressable>
              <Pressable
                onPress={() => handleExcluir(p.id, p.title)}
                style={({ pressed }) => [styles.iconButton, pressed && ui.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`Excluir ${p.title}`}
              >
                <Trash2 size={16} color={colors.danger} />
              </Pressable>
            </View>
          ))}
        </View>
      </PageShell>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 20 },
  empty: { paddingHorizontal: 20, paddingTop: 24, alignItems: "center" },
  list: { paddingHorizontal: 20, marginTop: 20, gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  title: { fontFamily: fonts.display600, fontSize: 14, lineHeight: 19, color: colors.ink },
  iconButton: { padding: 8, borderWidth: 1, borderColor: colors.line },
});
