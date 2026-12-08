// Identidade visual do app (antes ficava no globals.css + Tailwind).
// Paleta: verde institucional + acento âmbar de premiação, sobre fundo "papel de laboratório".

import { StyleSheet } from "react-native";

export const colors = {
  paper: "#F5F2E6", // fundo — papel de laboratório
  paper2: "#ECE7D4", // fundo alternativo / seções
  ink: "#182620", // texto principal, quase-preto esverdeado
  inkSoft: "#4B564E", // texto secundário
  forest: "#1B4332", // verde institucional — primário
  forestLight: "#2D6A4F",
  forestDark: "#10281D",
  amber: "#E2A23B", // acento — prêmios, destaque
  amberSoft: "#F3D9A8",
  lime: "#A9C551",
  line: "#D8D0B4", // linha fina sobre o papel
  white: "#FFFDF7",
  danger: "#B3261E",
};

/**
 * Famílias de fonte carregadas em app/_layout.tsx.
 * No React Native cada peso de uma fonte personalizada é uma família diferente
 * (o `fontWeight` não funciona com fontes carregadas no Android).
 */
export const fonts = {
  display500: "SpaceGrotesk_500Medium",
  display600: "SpaceGrotesk_600SemiBold",
  display700: "SpaceGrotesk_700Bold",
  body400: "IBMPlexSans_400Regular",
  body500: "IBMPlexSans_500Medium",
  body600: "IBMPlexSans_600SemiBold",
  mono400: "IBMPlexMono_400Regular",
  mono500: "IBMPlexMono_500Medium",
};

/** Estilos reutilizados em várias telas (equivalentes às classes utilitárias do Tailwind). */
export const ui = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.inkSoft,
  },
  input: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.body400,
    fontSize: 14,
    color: colors.ink,
  },
  inputFocused: {
    borderColor: colors.forest,
  },
  textarea: {
    textAlignVertical: "top",
    lineHeight: 21,
  },
  primaryButton: {
    backgroundColor: colors.forest,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  primaryButtonText: {
    fontFamily: fonts.body600,
    fontSize: 14,
    color: "#fff",
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: colors.forest,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  outlineButtonText: {
    fontFamily: fonts.body600,
    fontSize: 13,
    color: colors.forest,
  },
  sectionTitle: {
    fontFamily: fonts.display600,
    fontSize: 15,
    color: colors.inkSoft,
  },
  muted: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 20,
  },
  mono: {
    fontFamily: fonts.mono400,
    fontSize: 11,
    letterSpacing: 0.2,
    color: colors.inkSoft,
  },
  alertBox: {
    borderWidth: 1,
    borderColor: colors.amber,
    backgroundColor: colors.paper2,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});
