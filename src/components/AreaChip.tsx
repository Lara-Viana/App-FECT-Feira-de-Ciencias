import { StyleSheet, Text, View } from "react-native";
import type { Area } from "@/lib/mockData";
import { fonts } from "@/theme";

// Cores (fundo / texto) de cada área do conhecimento.
const areaStyles: Record<Area, { bg: string; fg: string }> = {
  Exatas: { bg: "#DDE6F5", fg: "#1F3A66" },
  Biológicas: { bg: "#DCEEDB", fg: "#265C33" },
  Agrárias: { bg: "#E8F0CB", fg: "#3D5312" },
  Humanas: { bg: "#F3DCD8", fg: "#7A3323" },
  Tecnologia: { bg: "#E7DCF3", fg: "#4B2C77" },
};

/** Etiqueta colorida com o nome da área (Exatas, Biológicas...). */
export default function AreaChip({ area }: { area: Area }) {
  const style = areaStyles[area] ?? { bg: "#DCEEDB", fg: "#265C33" };
  return (
    <View style={[styles.chip, { backgroundColor: style.bg }]}>
      <Text style={[styles.text, { color: style.fg }]}>{area}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontFamily: fonts.body500,
    fontSize: 11,
  },
});
