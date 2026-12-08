import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import BottomNav from "./BottomNav";

/**
 * Moldura padrão das telas: conteúdo rolável com espaço embaixo e a barra de
 * navegação inferior fixa. O KeyboardAvoidingView evita que o teclado cubra os formulários.
 */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
      <BottomNav />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 32 },
});
