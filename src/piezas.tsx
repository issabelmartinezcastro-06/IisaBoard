import { t } from './idioma';
import { LinearGradient } from 'expo-linear-gradient';
import { ComponentRef, ReactNode, Ref, useEffect, useRef, useState } from 'react';
import { Animated, Image, PanResponder, Platform, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { color, colorEstado, coloresCarpeta, letra } from './tema';
import { Estado, fechaCorta, Postit } from './datos';
import { LETRA_GRANDE, Text, useEscalaLetra } from './texto';

// Pizarra blanca con brillos y marco de aluminio.
export function Pizarra({ children }: { children: ReactNode }) {
  return (
    <LinearGradient
      colors={['#eef0f3', '#aab1bb', '#dfe3e8', '#9ea6b1']}
      locations={[0, 0.4, 0.6, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={estilo.marco}
    >
      <LinearGradient
        colors={['#ffffff', '#e9edf1', '#ffffff', '#ffffff', '#e6eaef', '#fbfcfd']}
        locations={[0, 0.28, 0.45, 0.68, 0.84, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.8 }}
        style={estilo.pizarra}
      >
        {children}
      </LinearGradient>
    </LinearGradient>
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
  dibujo,
}: {
  dibujo?: ReactNode; // va en lugar del texto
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
      {dibujo ?? (
        <Text numberOfLines={1} adjustsFontSizeToFit style={[estilo.textoBoton, redondo && estilo.textoRedondo]}>
          {texto}
        </Text>
      )}
    </Pressable>
  );
}

export function Avatar({ foto, tamano }: { foto?: string; tamano: number }) {
  return (
    <View style={[estilo.avatar, { width: tamano, height: tamano, borderRadius: tamano / 2 }]}>
      {foto ? (
        <Image source={{ uri: foto }} style={estilo.avatarFoto} />
      ) : (
        <>
          <View
            style={{ width: tamano * 0.3, height: tamano * 0.3, borderRadius: tamano, backgroundColor: color.ink, marginTop: tamano * 0.12 }}
          />
          <View
            style={{
              width: tamano * 0.6,
              height: tamano * 0.38,
              borderTopLeftRadius: tamano,
              borderTopRightRadius: tamano,
              backgroundColor: color.ink,
              marginTop: tamano * 0.05,
            }}
          />
        </>
      )}
    </View>
  );
}

export function Titulo({ children }: { children: string }) {
  // Una palabra muy larga no puede partirse y se metería debajo del botón de volver.
  const larga = children.split(' ').some((palabra) => palabra.length > 11);
  return (
    <View style={estilo.titulo}>
      <Text style={[estilo.textoTitulo, larga && estilo.tituloLargo]}>{children}</Text>
      <View style={estilo.subrayado} />
    </View>
  );
}

export function CarpetaDibujo({
  nombre,
  indice,
  pendientes,
  completadas,
  onPress,
  onEditar,
  dobleClic,
}: {
  nombre: string;
  indice: number;
  pendientes?: number;
  completadas?: number; // se cuentan cuando ya no queda nada pendiente
  onPress: () => void;
  onEditar: () => void; // al dejarla pulsada o, con ratón, con doble clic
  dobleClic?: boolean;
}) {
  const tono = coloresCarpeta[indice % coloresCarpeta.length];
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(espera.current), []);
  // Con ratón hay que esperar un momento antes de abrir, por si llega el segundo clic.
  const pulsar = () => {
    if (!dobleClic) return onPress();
    if (espera.current) {
      clearTimeout(espera.current);
      espera.current = undefined;
      return onEditar();
    }
    espera.current = setTimeout(() => {
      espera.current = undefined;
      onPress();
    }, 300);
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        !pendientes && completadas
          ? t('{nombre}, {n} completadas', { nombre, n: completadas })
          : pendientes === undefined
            ? nombre
            : t('{nombre}, {n} pendientes', { nombre, n: pendientes })
      }
      onPress={pulsar}
      onLongPress={onEditar}
      style={({ pressed }) => [estilo.carpeta, pressed && estilo.hundido]}
    >
      <View style={[estilo.pestana, { backgroundColor: tono.detras }]} />
      <View style={[estilo.fondoCarpeta, { backgroundColor: tono.detras }]} />
      <View style={[estilo.hoja, { left: 14, right: 30, backgroundColor: color.sky, transform: [{ rotate: '-4deg' }] }]} />
      <View style={[estilo.hoja, { left: 34, right: 14, backgroundColor: '#fff0a6', transform: [{ rotate: '3deg' }] }]} />
      <View style={[estilo.frente, { backgroundColor: tono.delante }]}>
        <Text selectable={false} numberOfLines={1} style={estilo.nombreCarpeta}>
          {nombre}
        </Text>
      </View>
      <View style={estilo.pinzaCarpeta} />
      {!!(pendientes || completadas) && (
        <View style={estilo.contador}>
          <Text style={estilo.textoContador}>{pendientes || completadas}</Text>
        </View>
      )}
    </Pressable>
  );
}

// Post-it de papel con la esquina doblada y colgado con una pinza.
// Se toca para abrirlo y se arrastra para moverlo.
export function Nota({
  postit,
  alto,
  onPress,
  onArrastre,
  destino,
  onMover,
  fija,
  onOpciones,
}: {
  onOpciones?: () => void; // si está, se abre con doble toque o dejándolo pulsado, no con un toque
  postit: Postit;
  fija?: boolean; // en la bandeja no se arrastra
  alto?: number; // fijo en la pizarra del ordenador, para alinear las filas
  onPress: () => void;
  onArrastre: (arrastrando: boolean) => void;
  destino: (dx: number, ancho: number) => Estado; // en qué columna caería si se soltara ahora
  onMover: (estado: Estado) => void;
}) {
  const [previsto, setPrevisto] = useState<Estado>();
  const grande = useEscalaLetra() > LETRA_GRANDE; // con letra grande, menos margen y más líneas para que quepan las palabras
  const texto = postit.fecha ? `${postit.texto} (${fechaCorta(postit.fecha)})` : postit.texto;
  const desplazado = useRef(new Animated.ValueXY()).current;
  const ancho = useRef(0);
  const arrastrado = useRef(false);
  const ultimoToque = useRef(0);
  const tocar = () => {
    if (!onOpciones) return onPress();
    const ahora = Date.now();
    const doble = ahora - ultimoToque.current < 400;
    ultimoToque.current = doble ? 0 : ahora;
    if (doble) onOpciones();
  };
  // El gesto se crea una sola vez; aquí encuentra siempre los datos actuales.
  const actual = useRef({ postit, onArrastre, destino, onMover });
  actual.current = { postit, onArrastre, destino, onMover };

  const gesto = useRef(
    PanResponder.create({
      // En el ordenador vale cualquier dirección. En el móvil solo en horizontal, para poder deslizar la lista.
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.hypot(g.dx, g.dy) > 8 && (Platform.OS === 'web' || Math.abs(g.dx) > Math.abs(g.dy)),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        arrastrado.current = true;
        actual.current.onArrastre(true);
      },
      onPanResponderMove: (_, g) => {
        desplazado.setValue({ x: g.dx, y: g.dy });
        setPrevisto(actual.current.destino(g.dx, ancho.current));
      },
      onPanResponderRelease: (_, g) => {
        const { postit, onArrastre, destino, onMover } = actual.current;
        const estado = destino(g.dx, ancho.current);
        desplazado.setValue({ x: 0, y: 0 });
        setPrevisto(undefined);
        onArrastre(false);
        if (estado !== postit.estado) onMover(estado);
      },
      onPanResponderTerminate: () => {
        desplazado.setValue({ x: 0, y: 0 });
        setPrevisto(undefined);
        actual.current.onArrastre(false);
      },
    }),
  ).current;

  return (
    <Animated.View
      {...(fija ? {} : gesto.panHandlers)}
      onLayout={(e) => (ancho.current = e.nativeEvent.layout.width)}
      style={[estilo.notaHueco, { transform: desplazado.getTranslateTransform() }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={texto}
        onPressIn={() => (arrastrado.current = false)}
        // En la web, al soltar tras arrastrar llega también un clic: se ignora.
        onPress={() => !arrastrado.current && tocar()}
        onLongPress={onOpciones}
      >
        <View
          style={[estilo.nota, grande && estilo.notaApretada, { backgroundColor: colorEstado[previsto ?? postit.estado] }, !!alto && { height: alto }]}
        >
          <Text selectable={false} numberOfLines={grande ? 9 : 5} android_hyphenationFrequency="normal" style={estilo.textoNota}>
            {texto}
          </Text>
          <View style={estilo.corte} />
          <View style={estilo.pliegue} />
        </View>
        <View style={estilo.pinza} />
      </Pressable>
    </Animated.View>
  );
}

// Gráfica de barras pequeña para el botón de Stats.
export function DibujoStats() {
  return (
    <View style={estilo.barras}>
      {[9, 18, 13].map((alto) => (
        <View key={alto} style={[estilo.barraStats, { height: alto }]} />
      ))}
    </View>
  );
}

export function DibujoCalendario() {
  return (
    <View style={estilo.hojaCalendario}>
      <View style={estilo.cabezaCalendario} />
      <View style={[estilo.cruz, { width: 8, height: 2, top: 10, left: 4 }]} />
      <View style={[estilo.cruz, { width: 2, height: 8, top: 7, left: 7 }]} />
    </View>
  );
}

// Post-it ya hecho, quieto y sin pinza, como se enseña en Stats.
export function NotaHecha({ texto }: { texto: string }) {
  return (
    <View style={[estilo.nota, { backgroundColor: colorEstado.hecho }]}>
      <Text numberOfLines={5} style={estilo.textoNota}>
        {texto}
      </Text>
      <View style={estilo.corte} />
      <View style={estilo.pliegue} />
    </View>
  );
}

// Los dibujos del menú +: cada cosa que se puede crear, con su nombre debajo.
export function Dibujo({ tipo, onPress }: { tipo: 'nota' | 'post-it' | 'carpeta'; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('Crear {tipo}', { tipo: t(tipo) })}
      onPress={onPress}
      style={({ pressed }) => [estilo.opcionDibujo, pressed && estilo.hundido]}
    >
      <View style={estilo.lienzoDibujo}>
        {tipo === 'nota' && <HojaNotas style={estilo.miniLibreta} anillas={3} renglones={2} />}
        {tipo === 'post-it' && (
          <View style={estilo.miniPostit}>
            <View style={estilo.corte} />
            <View style={estilo.pliegue} />
            <View style={estilo.pinza} />
          </View>
        )}
        {tipo === 'carpeta' && (
          <View style={estilo.miniCarpeta}>
            <View style={[estilo.miniPestana, { backgroundColor: coloresCarpeta[0].detras }]} />
            <View style={[estilo.miniTapa, { backgroundColor: coloresCarpeta[0].delante }]} />
          </View>
        )}
      </View>
      <Text style={estilo.textoBoton}>{t(tipo)}</Text>
    </Pressable>
  );
}

export function HojaNotas({
  style,
  anillas = 8,
  renglones = 4,
  marca,
  mensaje,
}: {
  mensaje?: string; // lo que lleva escrito la hoja en blanco
  style?: ViewStyle;
  anillas?: number;
  renglones?: number;
  marca?: Ref<ComponentRef<typeof View>>; // para que el tutorial pueda señalarla
}) {
  return (
    <View ref={marca} style={[estilo.libreta, style]}>
      <View style={estilo.anillas}>
        {Array.from({ length: anillas }, (_, i) => (
          <View key={i} style={estilo.anilla} />
        ))}
      </View>
      {Array.from({ length: renglones }, (_, i) => (
        <View key={i} style={estilo.renglon} />
      ))}
      {!!mensaje && (
        <Text numberOfLines={1} style={estilo.mensaje}>
          {mensaje}
        </Text>
      )}
    </View>
  );
}

const estilo = StyleSheet.create({
  hojaCalendario: { width: 20, height: 20, borderWidth: 2, borderColor: color.ink, borderRadius: 4 },
  cabezaCalendario: { height: 4, backgroundColor: color.ink },
  cruz: { position: 'absolute', backgroundColor: color.ink },
  avatar: {
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: color.ink,
    backgroundColor: color.sky,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarFoto: { width: '100%', height: '100%' },
  marco: { flex: 1, padding: 11, borderWidth: 2, borderColor: color.ink, borderRadius: 14 },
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
  barras: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  barraStats: { width: 5, borderRadius: 1, backgroundColor: color.ink },
  redondo: { width: 46, height: 46, paddingVertical: 0, paddingHorizontal: 0 },
  hundido: { transform: [{ translateX: 3 }, { translateY: 3 }], boxShadow: 'none' },
  textoBoton: { fontFamily: letra.fuerte, fontSize: 13, color: color.ink },
  textoRedondo: { fontSize: 24, lineHeight: 28 },
  titulo: { alignItems: 'center', marginTop: 8 },
  textoTitulo: { fontFamily: letra.rotulador, fontSize: 30, color: color.royal, textAlign: 'center', paddingHorizontal: 56 },
  tituloLargo: { fontSize: 22 },
  subrayado: { width: 140, height: 3, borderRadius: 2, backgroundColor: color.royal, transform: [{ rotate: '-1deg' }] },
  carpeta: { width: '100%', maxWidth: 180, aspectRatio: 1.5, marginTop: 14 },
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
  hoja: { position: 'absolute', top: 9, height: '50%', borderWidth: 1.5, borderColor: color.ink, borderRadius: 3 },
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
    top: '24%',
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
  opcionDibujo: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 14,
    boxShadow: `4px 4px 0px ${color.sombra}`,
  },
  lienzoDibujo: { width: 72, height: 66, alignItems: 'center', justifyContent: 'flex-end' },
  miniLibreta: { width: 66 },
  miniPostit: { width: 58, height: 56, backgroundColor: color.sky, boxShadow: '0px 3px 6px rgba(20,20,40,0.22)' },
  miniCarpeta: { width: 70, height: 50 },
  miniPestana: { width: 32, height: 12, borderWidth: 2, borderBottomWidth: 0, borderColor: color.ink, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  miniTapa: { flex: 1, borderWidth: 2, borderColor: color.ink, borderRadius: 8, borderTopLeftRadius: 0 },
  notaHueco: { paddingTop: 8, marginBottom: 8 },
  nota: { minHeight: 72, padding: 8, paddingTop: 17, paddingBottom: 11, boxShadow: '0px 3px 6px rgba(20,20,40,0.22)' },
  notaApretada: { paddingHorizontal: 5 },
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
    top: -8,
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
  // Con la letra de las notas y clarito, para que se vea que ahí se escribe.
  mensaje: {
    position: 'absolute',
    top: 18,
    left: 14,
    right: 14,
    fontFamily: 'Caveat_600SemiBold',
    fontSize: 20,
    lineHeight: 24,
    color: color.ink,
    opacity: 0.5,
  },
});
