import { t } from './idioma';
import { LinearGradient } from 'expo-linear-gradient';
import { ComponentRef, ReactNode, Ref, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, PanResponder, Platform, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { color, colorEstado, coloresCarpeta, letra } from './tema';
import { glifos } from './personalizar';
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
      style={({ pressed, ...estado }) => {
        const hovered = (estado as { hovered?: boolean }).hovered; // solo en la web
        return [
        estilo.boton,
        redondo && estilo.redondo,
        { backgroundColor: fondo },
        hovered && !pressed && !marcado && estilo.alzado,
        (pressed || marcado) && estilo.hundido,
        style,
      ];
      }}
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

// Estrella que flota despacio, como las del portfolio.
export function Estrella({ tono, tamano = 22, retraso = 0, style, quieta }: { tono: string; tamano?: number; retraso?: number; style?: object; quieta?: boolean }) {
  const valor = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (quieta) return;
    const vuelta = Animated.loop(
      Animated.sequence([
        Animated.timing(valor, { toValue: 1, duration: 2500, delay: retraso, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(valor, { toValue: 0, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    vuelta.start();
    return () => vuelta.stop();
  }, [valor, retraso, quieta]);
  return (
    <Animated.Text
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        {
          position: 'absolute',
          fontSize: tamano,
          color: tono,
          textShadowColor: color.ink,
          textShadowOffset: { width: 1, height: 1 },
          textShadowRadius: 1,
          transform: [
            { translateY: valor.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
            { rotate: valor.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '14deg'] }) },
          ],
        },
        style,
      ]}
    >
      ★
    </Animated.Text>
  );
}

const ESTRELLAS = [
  { x: '5%', y: '12%', t: 28, c: color.yellow, r: 0 },
  { x: '91%', y: '9%', t: 22, c: color.pink, r: 600 },
  { x: '47%', y: '3%', t: 16, c: color.violet, r: 1200 },
  { x: '94%', y: '45%', t: 26, c: color.mint, r: 300 },
  { x: '3%', y: '57%', t: 20, c: color.sky, r: 900 },
  { x: '89%', y: '82%', t: 18, c: color.yellow, r: 1500 },
  { x: '38%', y: '90%', t: 24, c: color.pink, r: 200 },
  { x: '66%', y: '70%', t: 14, c: color.violet, r: 1800 },
] as const;
const TONOS = [color.pink, color.yellow, color.violet, color.mint, color.sky, color.orange];
// 16 piezas repartidas a lo ancho, cada una con su velocidad y su momento de salida.
const CONFETI = Array.from({ length: 16 }, (_, n) => ({
  x: `${4 + n * 6}%`,
  c: TONOS[n % TONOS.length],
  d: 6000 + ((n * 7) % 5) * 1100,
  r: (n % 6) * 600,
}));

function Confeti({ x, tono, duracion, retraso, alto }: { x: string; tono: string; duracion: number; retraso: number; alto: number }) {
  const caida = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const vuelta = Animated.loop(Animated.timing(caida, { toValue: 1, duration: duracion, delay: retraso, easing: Easing.linear, useNativeDriver: true }));
    vuelta.start();
    return () => vuelta.stop();
  }, [caida, duracion, retraso]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x as `${number}%`,
        top: 0,
        width: 13,
        height: 13,
        borderRadius: 3,
        backgroundColor: tono,
        borderColor: color.ink,
        borderWidth: 1.5,
        opacity: 0.95,
        transform: [
          { translateY: caida.interpolate({ inputRange: [0, 1], outputRange: [-20, alto + 20] }) },
          { rotate: caida.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '540deg'] }) },
        ],
      }}
    />
  );
}

// Estrellas que flotan y confeti que cae despacio por toda la pizarra. No se puede tocar.
export function Decoracion() {
  const [alto, setAlto] = useState(0);
  const [quieto, setQuieto] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setQuieto).catch(() => {});
  }, []);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => setAlto(e.nativeEvent.layout.height)}>
      {!quieto && alto > 0 && CONFETI.map((c) => <Confeti key={c.x} x={c.x} tono={c.c} duracion={c.d} retraso={c.r} alto={alto} />)}
      {ESTRELLAS.map((e) => (
        <Estrella key={e.x + e.y} tono={e.c} tamano={e.t} retraso={e.r} style={{ left: e.x, top: e.y }} quieta={quieto} />
      ))}
    </View>
  );
}

// Resumen para el menú: cuántos post-its hay en cada estado y cuánto llevas hecho.
export function Resumen({ postits }: { postits: Postit[] }) {
  const cuenta = (estado: Estado) => postits.filter((p) => p.estado === estado).length;
  const pendientes = cuenta('pendiente');
  const proceso = cuenta('proceso');
  const hechas = cuenta('hecho');
  const total = postits.length;
  const porcentaje = total ? Math.round((hechas / total) * 100) : 0;
  const filas = [
    { fondo: color.papel, giro: '-2deg', texto: pendientes === 1 ? t('1 pendiente') : t('{n} pendientes', { n: pendientes }) },
    { fondo: color.yellow, giro: '1.5deg', texto: proceso === 1 ? t('1 en proceso') : t('{n} en proceso', { n: proceso }) },
    { fondo: colorEstado.hecho, giro: '-1deg', texto: hechas === 1 ? t('1 hecha') : t('{n} hechas', { n: hechas }) },
  ];
  return (
    <View style={estilo.resumen}>
      <Text style={estilo.tituloResumen}>{t('Tu resumen')}</Text>
      {total === 0 ? (
        <Text style={estilo.textoResumen}>{t('Aún no hay post-its.')}</Text>
      ) : (
        <>
          {filas.map((f) => (
            <View key={f.texto} style={[estilo.filaResumen, { backgroundColor: f.fondo, transform: [{ rotate: f.giro }] }]}>
              <Text numberOfLines={1} style={estilo.textoResumen}>
                {f.texto}
              </Text>
            </View>
          ))}
          <View style={estilo.barraResumen} accessibilityLabel={t('{n}% completado', { n: porcentaje })}>
            <View style={[estilo.rellenoResumen, { width: `${porcentaje}%` }]} />
          </View>
          <Text style={estilo.textoResumen}>{t('{n}% completado', { n: porcentaje })}</Text>
        </>
      )}
    </View>
  );
}

// Candado dibujado con formas, para lo que aún no se ha desbloqueado.
export function Candado({ tamano = 18 }: { tamano?: number }) {
  return (
    <View style={{ width: tamano, height: tamano * 1.1, alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View
        style={{
          width: tamano * 0.5,
          height: tamano * 0.45,
          borderWidth: 2,
          borderBottomWidth: 0,
          borderColor: color.ink,
          borderTopLeftRadius: tamano,
          borderTopRightRadius: tamano,
        }}
      />
      <View style={{ width: tamano, height: tamano * 0.62, borderWidth: 2, borderColor: color.ink, borderRadius: 3, backgroundColor: color.yellow }} />
    </View>
  );
}

export function Titulo({ children, tipo, pegatina }: { children: string; tipo?: string; pegatina?: string }) {
  // Una palabra muy larga no puede partirse y se metería debajo del botón de volver.
  const larga = children.split(' ').some((palabra) => palabra.length > 11);
  const conCaja = tipo === 'cinta' || tipo === 'burbuja';
  return (
    <View style={estilo.titulo}>
      <View style={[tipo === 'cinta' && estilo.tituloCinta, tipo === 'burbuja' && estilo.tituloBurbuja, conCaja && { marginHorizontal: 50 }]}>
        <Text
          style={[
            estilo.textoTitulo,
            larga && estilo.tituloLargo,
            conCaja && { paddingHorizontal: 14 },
            tipo === 'sombra' && estilo.tituloSombra,
            tipo === 'dorado' && estilo.tituloDorado,
          ]}
        >
          {children}
        </Text>
        {!!pegatina && glifos[pegatina] && (
          <Text style={estilo.pegatinaTitulo} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {glifos[pegatina]}
          </Text>
        )}
        <Estrella tono={color.yellow} tamano={20} style={{ top: -4, right: 30 }} />
        <Estrella tono={color.violet} tamano={14} retraso={900} style={{ top: 22, right: 18 }} />
        <Estrella tono={color.mint} tamano={16} retraso={1700} style={{ top: 0, left: 34 }} />
        {tipo === 'estrellado' && (
          <>
            <Estrella tono={color.pink} tamano={18} retraso={400} style={{ top: 26, left: 22 }} />
            <Estrella tono={color.sky} tamano={13} retraso={1300} style={{ top: -6, left: '48%' }} />
            <Estrella tono={color.orange} tamano={15} retraso={2100} style={{ bottom: -4, right: '40%' }} />
          </>
        )}
      </View>
      <View style={estilo.subrayado} />
      {tipo === 'subrayado' && <View style={[estilo.subrayado, { marginTop: 3, width: 110 }]} />}
    </View>
  );
}

export function CarpetaDibujo({
  nombre,
  indice,
  pendientes,
  completadas,
  pegatina,
  onPress,
  onEditar,
  dobleClic,
}: {
  pegatina?: string;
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
      {!!pegatina && glifos[pegatina] && <Text style={estilo.pegatinaCarpeta}>{glifos[pegatina]}</Text>}
      <View style={estilo.pinzaCarpeta} />
      {!!(pendientes || completadas) && (
        <View style={estilo.contador}>
          <Text style={estilo.textoContador}>{pendientes || completadas}</Text>
        </View>
      )}
    </Pressable>
  );
}

// Colores de la cinta que sujeta cada post-it (cambian de uno a otro).
const cintas = [
  { backgroundColor: 'rgba(255,179,204,0.9)', transform: [{ rotate: '-4deg' }] },
  { backgroundColor: 'rgba(255,240,166,0.95)', transform: [{ rotate: '3deg' }] },
  { backgroundColor: 'rgba(198,179,252,0.9)', transform: [{ rotate: '-2deg' }] },
  { backgroundColor: 'rgba(115,236,188,0.85)', transform: [{ rotate: '4deg' }] },
];

// Post-it de papel con la esquina doblada y sujeto con cinta.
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
  const semilla = postit.id.charCodeAt(postit.id.length - 1) || 0;
  const entrada = useRef(new Animated.Value(0)).current;
  const crecer = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.spring(entrada, { toValue: 1, delay: (semilla % 6) * 60, friction: 5, tension: 90, useNativeDriver: true }).start();
  }, [entrada, semilla]);
  const hover = (dentro: boolean) => Animated.spring(crecer, { toValue: dentro ? 1.06 : 1, friction: 6, useNativeDriver: true }).start();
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
      style={[
        estilo.notaHueco,
        {
          opacity: entrada,
          transform: [
            ...desplazado.getTranslateTransform(),
            { rotate: `${[-2, 1.5, -1, 2][semilla % 4]}deg` },
            { scale: crecer },
            { scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
          ],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={texto}
        onPressIn={() => (arrastrado.current = false)}
        // En la web, al soltar tras arrastrar llega también un clic: se ignora.
        onPress={() => !arrastrado.current && tocar()}
        onLongPress={onOpciones}
        onHoverIn={() => hover(true)}
        onHoverOut={() => hover(false)}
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
        <View style={[estilo.cinta, cintas[semilla % cintas.length]]} />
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
  resumen: { gap: 7 },
  tituloResumen: { fontFamily: letra.rotulador, fontSize: 16, color: color.royal },
  filaResumen: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 3, paddingVertical: 5, paddingHorizontal: 7 },
  textoResumen: { fontFamily: letra.texto, fontSize: 12, color: color.ink },
  barraResumen: { height: 12, borderWidth: 2, borderColor: color.ink, borderRadius: 99, backgroundColor: color.bg, overflow: 'hidden' },
  rellenoResumen: { height: '100%', backgroundColor: color.pink },
  alzado: { transform: [{ translateX: -1 }, { translateY: -1 }], boxShadow: `5px 5px 0px ${color.sombra}` },
  hundido: { transform: [{ translateX: 3 }, { translateY: 3 }], boxShadow: 'none' },
  textoBoton: { fontFamily: letra.fuerte, fontSize: 13, color: color.ink },
  textoRedondo: { fontSize: 24, lineHeight: 28 },
  titulo: { alignItems: 'center', marginTop: 8 },
  textoTitulo: { fontFamily: letra.rotulador, fontSize: 30, color: color.royal, textAlign: 'center', paddingHorizontal: 56 },
  tituloLargo: { fontSize: 22 },
  tituloCinta: { backgroundColor: 'rgba(255,179,204,0.9)', borderRadius: 3, transform: [{ rotate: '-1.5deg' }], paddingVertical: 2 },
  tituloBurbuja: { backgroundColor: color.papel, borderWidth: 2, borderColor: color.royal, borderRadius: 22, paddingVertical: 2 },
  tituloSombra: { textShadowColor: color.sky, textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0 },
  tituloDorado: { color: '#b8860b', textShadowColor: color.ink, textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 1 },
  pegatinaTitulo: { position: 'absolute', left: -2, top: -2, fontSize: 30, color: color.pink, transform: [{ rotate: '-14deg' }], textShadowColor: color.ink, textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 1 },
  pegatinaCarpeta: { position: 'absolute', left: 9, top: '20%', fontSize: 22, color: color.yellow, transform: [{ rotate: '-12deg' }], textShadowColor: color.ink, textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 1 },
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
  cinta: { position: 'absolute', top: -2, alignSelf: 'center', width: 46, height: 15, borderRadius: 2 },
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
