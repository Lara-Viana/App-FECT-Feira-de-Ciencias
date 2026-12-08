import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Sprout, FlaskConical, Cpu, BookOpen, Sigma, type LucideIcon } from "lucide-react-native";
import type { Area } from "@/lib/mockData";
import { fonts } from "@/theme";

// Ícone e cores usados como "capa" de cada área (não há fotos reais dos projetos).
const areaVisual: Record<Area, { icon: LucideIcon; bg: string; fg: string }> = {
  Exatas: { icon: Sigma, bg: "#1F3A66", fg: "#DDE6F5" },
  Biológicas: { icon: Sprout, bg: "#265C33", fg: "#DCEEDB" },
  Agrárias: { icon: Sprout, bg: "#3D5312", fg: "#E8F0CB" },
  Humanas: { icon: BookOpen, bg: "#7A3323", fg: "#F3DCD8" },
  Tecnologia: { icon: Cpu, bg: "#4B2C77", fg: "#E7DCF3" },
};

/** Capa colorida do projeto: ícone da área + código do estande no canto. */
export default function ProjectVisual({
  area,
  code,
  style,
  iconSize = 40,
}: {
  area: Area;
  code: string;
  /** Tamanho da capa, ex.: `{ height: 128 }` ou `{ width: 80, height: 80 }`. */
  style?: StyleProp<ViewStyle>;
  /** Tamanho do ícone central (menor nas miniaturas). */
  iconSize?: number;
}) {
  // Se a área for desconhecida, usa um visual padrão.
  const { icon: Icon, bg, fg } = areaVisual[area] ?? {
    icon: FlaskConical,
    bg: "#1B4332",
    fg: "#DCEEDB",
  };

  return (
    <View style={[styles.box, { backgroundColor: bg }, style]}>
      <View style={styles.iconWrap}>
        <Icon size={iconSize} strokeWidth={1.4} color={fg} />
      </View>
      <Text style={[styles.code, { color: fg }]}>{code}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: "relative",
    overflow: "hidden",
    width: "100%",
  },
  iconWrap: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.9,
  },
  code: {
    position: "absolute",
    top: 8,
    left: 8,
    fontFamily: fonts.mono400,
    fontSize: 11,
    letterSpacing: 0.2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.28)",
  },
});
