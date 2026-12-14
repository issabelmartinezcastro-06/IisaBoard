import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { color, colorEstado, coloresCarpeta, letra } from './tema';
import { fechaCorta, Postit } from './datos';

// Pizarra blanca con marco y brillos.
export function Pizarra({ children }: { children: ReactNode }) {
  return (
    <View style={estilo.marco}>
      <LinearGradient
        colors={['#ffffff', '#e9edf1', '#ffffff', '#ffffff', '#e6eaef', '#fbfcfd']}
        locations={[0, 0.28, 0.45, 0.68, 0.84, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.8 }}
        style={estilo.pizarra}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

// Botón de píldora como los de IisaRAW: se hunde al pulsarlo.
export function Boton({
  texto,
  fondo,
  onPress,
  redondo,
  marcado,
  etiqueta,
  style,
}: {
  texto: string;
  fondo: string;
  onPress?: () => void;
  redondo?: boolean;
  marcado?: boolean;
  etiqueta?: string;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta ?? texto}
      accessibilityState={{ selected: marcado }}
      onPress={onPress}
      style={({ pressed }) => [
        estilo.boton,
        redondo && estilo.redondo,
        { backgroundColor: fondo },
        (pressed || marcado) && estilo.hundido,
        style,
      ]}
    >
      <Text style={[estilo.textoBoton, redondo && estilo.textoRedondo]}>{texto}</Text>
    </Pressable>
  );
}

export function Titulo({ children }: { children: string }) {
  return (
    <View style={estilo.titulo}>
      <Text style={estilo.textoTitulo}>{children}</Text>
      <View style={estilo.subrayado} />
    </View>
  );
}

export function CarpetaDibujo({
  nombre,
  indice,
  pendientes,
  onPress,
}: {
  nombre: string;
  indice: number;
  pendientes?: number;
  onPress: () => void;
}) {
  const tono = coloresCarpeta[indice % coloresCarpeta.length];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pendientes === undefined ? nombre : `${nombre}, ${pendientes} pendientes`}
      onPress={onPress}
      style={({ pressed }) => [estilo.carpeta, pressed && estilo.hundido]}
    >
      <View style={[estilo.pestana, { backgroundColor: tono.detras }]} />
      <View style={[estilo.fondoCarpeta, { backgroundColor: tono.detras }]} />
      <View style={[estilo.hoja, { left: 14, right: 30, backgroundColor: color.sky, transform: [{ rotate: '-4deg' }] }]} />
      <View style={[estilo.hoja, { left: 34, right: 14, backgroundColor: '#fff0a6', transform: [{ rotate: '3deg' }] }]} />
      <View style={[estilo.frente, { backgroundColor: tono.delante }]}>
        <Text numberOfLines={1} style={estilo.nombreCarpeta}>
          {nombre}
        </Text>
      </View>
      <View style={estilo.pinzaCarpeta} />
      {pendientes !== undefined && (
        <View style={estilo.contador}>
          <Text style={estilo.textoContador}>{pendientes}</Text>
        </View>
      )}
    </Pressable>
  );
}

// Post-it de papel con la esquina doblada y colgado con una pinza.
export function Nota({ postit, onPress }: { postit: Postit; onPress: () => void }) {
  const texto = postit.fecha ? `${postit.texto} (${fechaCorta(postit.fecha)})` : postit.texto;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={texto} onPress={onPress} style={estilo.notaHueco}>
      <View style={[estilo.nota, { backgroundColor: colorEstado[postit.estado] }]}>
        <Text numberOfLines={5} style={estilo.textoNota}>
          {texto}
        </Text>
        <View style={estilo.corte} />
        <View style={estilo.pliegue} />
      </View>
      <View style={estilo.pinza} />
    </Pressable>
  );
}

export function HojaNotas({ style }: { style?: ViewStyle }) {
  return (
    <View style={[estilo.libreta, style]}>
      <View style={estilo.anillas}>
        {Array.from({ length: 8 }, (_, i) => (
          <View key={i} style={estilo.anilla} />
        ))}
      </View>
      {Array.from({ length: 4 }, (_, i) => (
        <View key={i} style={estilo.renglon} />
      ))}
    </View>
  );
}

const estilo = StyleSheet.create({
  marco: { flex: 1, borderWidth: 8, borderColor: color.marco, backgroundColor: color.marco },
  pizarra: { flex: 1, borderWidth: 2, borderColor: color.ink, borderRadius: 6, overflow: 'hidden' },
  boton: {
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 99,
    paddingVertical: 7,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `4px 4px 0px ${color.sombra}`,
  },
  redondo: { width: 46, height: 46, paddingVertical: 0, paddingHorizontal: 0 },
  hundido: { transform: [{ translateX: 3 }, { translateY: 3 }], boxShadow: 'none' },
  textoBoton: { fontFamily: letra.fuerte, fontSize: 13, color: color.ink },
  textoRedondo: { fontSize: 24, lineHeight: 28 },
  titulo: { alignItems: 'center', marginTop: 8 },
  textoTitulo: { fontFamily: letra.rotulador, fontSize: 30, color: color.royal, textAlign: 'center', paddingHorizontal: 56 },
  subrayado: { width: 140, height: 3, borderRadius: 2, backgroundColor: color.royal, transform: [{ rotate: '-1deg' }] },
  carpeta: { height: 80, marginTop: 14 },
  pestana: {
    position: 'absolute',
    top: -11,
    left: 0,
    width: '45%',
    height: 18,
    borderWidth: 2,
    borderColor: color.ink,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  fondoCarpeta: {
    ...StyleSheet.absoluteFill,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 10,
    borderTopLeftRadius: 0,
    boxShadow: `5px 5px 0px ${color.sombra}`,
  },
  hoja: { position: 'absolute', top: 7, height: 34, borderWidth: 1.5, borderColor: color.ink, borderRadius: 3 },
  frente: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '68%',
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  nombreCarpeta: { fontFamily: letra.fuerte, fontSize: 14, color: color.ink },
  pinzaCarpeta: {
    position: 'absolute',
    right: 24,
    top: 12,
    width: 11,
    height: 24,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: color.ink,
    backgroundColor: color.pink,
  },
  contador: {
    position: 'absolute',
    right: -8,
    bottom: -8,
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: color.ink,
    backgroundColor: color.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoContador: { fontFamily: letra.fuerte, fontSize: 13, color: color.ink },
  notaHueco: { paddingTop: 8, marginBottom: 8 },
  nota: { minHeight: 72, padding: 8, paddingTop: 14, paddingBottom: 14, boxShadow: '0px 3px 6px rgba(20,20,40,0.22)' },
  textoNota: { fontFamily: letra.texto, fontSize: 13, lineHeight: 16, color: color.ink },
  corte: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderStyle: 'solid',
    borderBottomWidth: 14,
    borderLeftWidth: 14,
    borderBottomColor: '#eef1f4',
    borderLeftColor: 'transparent',
  },
  pliegue: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderStyle: 'solid',
    borderTopWidth: 14,
    borderRightWidth: 14,
    borderTopColor: 'rgba(0,0,0,0.18)',
    borderRightColor: 'transparent',
  },
  pinza: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 9,
    height: 20,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: color.ink,
    backgroundColor: color.pink,
  },
  libreta: { backgroundColor: color.papel, paddingTop: 18, boxShadow: '0px 4px 9px rgba(20,20,40,0.22)' },
  anillas: { position: 'absolute', top: -7, left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
  anilla: { width: 11, height: 15, borderRadius: 6, borderWidth: 2, borderColor: '#6f7682', backgroundColor: '#fff' },
  renglon: { height: 24, borderBottomWidth: 1, borderBottomColor: '#bcd6ea' },
});
