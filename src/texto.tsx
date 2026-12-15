// Texto y campos de la app. La letra sigue el tamaño que el usuario ha puesto en su móvil, con un tope
// para que los botones no se deformen. Por encima de LETRA_GRANDE la pizarra cambia de medidas (lienzo.tsx).
import { Platform, StyleSheet, Text as TextoBase, TextInput as CampoBase, TextInputProps, TextProps, useWindowDimensions } from 'react-native';

const TOPE = 1.5;
export const LETRA_GRANDE = 1.15;

// Para probar en la web (el navegador no tiene tamaño de letra del sistema): ?letra=1.5 solo al desarrollar.
const simulada =
  Platform.OS === 'web' && __DEV__ && typeof location !== 'undefined' ? Number(new URLSearchParams(location.search).get('letra')) || 0 : 0;

// Cuánto se agranda la letra: 1 es lo normal. Se actualiza si el usuario cambia el tamaño con la app abierta.
export function useEscalaLetra() {
  const { fontScale } = useWindowDimensions();
  return Math.min(simulada || fontScale, TOPE);
}

// En el móvil lo agranda el sistema; la simulación de la web lo hace a mano.
function conEscala<T extends { style?: any }>(props: T): T {
  if (!simulada) return props;
  const estilo = StyleSheet.flatten(props.style) ?? {};
  const escalar = (valor?: number) => (valor === undefined ? undefined : valor * Math.min(simulada, TOPE));
  return { ...props, style: { ...estilo, fontSize: escalar(estilo.fontSize ?? 14), lineHeight: escalar(estilo.lineHeight) } };
}

export function Text(props: TextProps) {
  return <TextoBase maxFontSizeMultiplier={TOPE} {...conEscala(props)} />;
}

export function TextInput(props: TextInputProps) {
  return <CampoBase maxFontSizeMultiplier={TOPE} {...conEscala(props)} />;
}
