import { useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, ui } from "@/theme";

/**
 * Campo de formulário com rótulo (substitui o par <label> + <input>/<textarea> da web).
 * Passe `multiline` e `rows` para virar uma área de texto.
 */
export default function Field({
  label,
  rows,
  hint,
  style,
  ...props
}: TextInputProps & { label: string; rows?: number; hint?: string }) {
  const [focused, setFocused] = useState(false);
  const minHeight = rows ? rows * 21 + 20 : undefined;

  return (
    <View>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        placeholderTextColor={colors.inkSoft + "99"}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          ui.input,
          props.multiline && ui.textarea,
          minHeight ? { minHeight } : null,
          focused && ui.inputFocused,
          style,
        ]}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { ...ui.label, fontSize: 11, marginTop: 6 },
});
