import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, ui } from "@/theme";

/**
 * Lista de opções com seleção única (substitui o <select> da web).
 * `layout="chips"` mostra botões lado a lado; `"list"` mostra uma opção por linha.
 */
export default function OptionList<T extends string>({
  label,
  options,
  value,
  onChange,
  layout = "list",
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  layout?: "list" | "chips";
}) {
  return (
    <View>
      <Text style={ui.label}>{label}</Text>
      <View
        style={layout === "chips" ? styles.chips : styles.list}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
      >
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[
                layout === "chips" ? styles.chip : styles.row,
                selected && styles.selected,
              ]}
            >
              {layout === "list" && (
                <View style={[styles.radio, selected && styles.radioOn]}>
                  {selected && <View style={styles.radioDot} />}
                </View>
              )}
              <Text style={[styles.text, selected && styles.textSelected]}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 6, gap: 6 },
  chips: { marginTop: 6, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: {
    ...ui.card,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  chip: {
    ...ui.card,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  selected: { borderColor: colors.forest },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { borderColor: colors.forest },
  radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.forest },
  text: { fontFamily: fonts.body400, fontSize: 14, color: colors.ink },
  textSelected: { fontFamily: fonts.body500, color: colors.forest },
});
