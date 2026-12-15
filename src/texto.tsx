// Texto y campos de la app. Si el móvil tiene la letra muy grande, se le pone un tope:
// sin él los botones se deforman y las palabras se parten.
import { Text as TextoBase, TextInput as CampoBase, TextInputProps, TextProps } from 'react-native';

const TOPE = 1.15;

export function Text(props: TextProps) {
  return <TextoBase maxFontSizeMultiplier={TOPE} {...props} />;
}

export function TextInput(props: TextInputProps) {
  return <CampoBase maxFontSizeMultiplier={TOPE} {...props} />;
}
