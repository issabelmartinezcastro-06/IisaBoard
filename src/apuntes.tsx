// Notas escritas a boli que se dejan donde se quiera, en el inicio o dentro de una carpeta.
import { useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, TextInput, TextStyle, useWindowDimensions, View } from 'react-native';
import { Apunte, Letra, Papel, Tinta } from './datos';
import { Boton } from './piezas';
import { ANCHO_ORDENADOR, color, letra } from './tema';
import { Ventana } from './ventanas';

const papeles: { id: Papel; nombre: string; ancho: number; alto: number }[] = [
  { id: 'alargada', nombre: 'Alargada', ancho: 320, alto: 96 },
  { id: 'corta', nombre: 'Corta', ancho: 150, alto: 156 },
  { id: 'celo', nombre: 'Con celo', ancho: 150, alto: 144 },
];
const letras: { id: Letra; nombre: string; familia: string; tamano: number }[] = [
  { id: 'caveat', nombre: 'Cursiva', familia: 'Caveat_600SemiBold', tamano: 20 },
  { id: 'kalam', nombre: 'Redonda', familia: 'Kalam_400Regular', tamano: 15 },
  { id: 'gochi', nombre: 'Imprenta', familia: 'GochiHand_400Regular', tamano: 18 },
];
const tintas: { id: Tinta; nombre: string; tono: string }[] = [
  { id: 'negro', nombre: 'Boli negro', tono: color.ink },
  { id: 'azul', nombre: 'Boli azul', tono: color.royal },
];

const TOPE = 8; // lo más arriba que puede quedar una nota
const HUECO_FINAL = 90; // para que el botón + no tape la última
// Las notas creadas antes guardaban la altura como proporción (de 0 a 1).
const arriba = (n: Apunte) => (n.y <= 1 ? Math.max(TOPE, n.y * 400) : n.y);

const estiloTexto = (apunte: { letra: Letra; tinta: Tinta }) => {
  const l = letras.find((x) => x.id === apunte.letra) ?? letras[0];
  const t = tintas.find((x) => x.id === apunte.tinta) ?? tintas[0];
  return { fontFamily: l.familia, fontSize: l.tamano, lineHeight: 24, color: t.tono };
};

// La hoja: libreta con anillas (alargada o corta) o suelta y pegada con celo.
function Hoja({ papel, children }: { papel: Papel; children: React.ReactNode }) {
  const conCelo = papel === 'celo';
  const { alto } = papeles.find((p) => p.id === papel) ?? papeles[0];
  return (
    <View style={[estilo.hoja, { minHeight: alto }, conCelo && estilo.torcida]}>
      <View style={estilo.renglones} pointerEvents="none">
        {Array.from({ length: 40 }, (_, i) => (
          <View key={i} style={estilo.renglon} />
        ))}
      </View>
      {conCelo ? (
        <View style={estilo.celo} />
      ) : (
        <View style={estilo.anillas}>
          {Array.from({ length: papel === 'alargada' ? 7 : 4 }, (_, i) => (
            <View key={i} style={estilo.anilla} />
          ))}
        </View>
      )}
      <View style={estilo.contenido}>{children}</View>
    </View>
  );
}

function Suelta({
  apunte,
  anchoArea,
  onAlto,
  onAbrir,
  onMover,
}: {
  apunte: Apunte;
  anchoArea: number;
  onAlto: (alto: number) => void;
  onAbrir: () => void;
  onMover: (x: number, y: number) => void;
}) {
  const papel = papeles.find((p) => p.id === apunte.papel) ?? papeles[0];
  const ancho = Math.min(papel.ancho, anchoArea - 16);
  const [agarrada, setAgarrada] = useState(false);
  const desplazado = useRef(new Animated.ValueXY()).current;
  const arrastrado = useRef(false);
  // De lado a lado se guarda en proporción; hacia abajo en puntos, porque la pantalla puede crecer.
  const libre = Math.max(1, anchoArea - ancho);
  const actual = useRef({ apunte, libre, onMover });
  actual.current = { apunte, libre, onMover };

  const gesto = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => Math.hypot(g.dx, g.dy) > 8,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        arrastrado.current = true;
        setAgarrada(true);
      },
      onPanResponderMove: (_, g) =>
        desplazado.setValue({ x: g.dx, y: Math.max(g.dy, TOPE - arriba(actual.current.apunte)) }),
      onPanResponderRelease: (_, g) => {
        const { apunte, libre, onMover } = actual.current;
        desplazado.setValue({ x: 0, y: 0 });
        setAgarrada(false);
        onMover(Math.max(0, Math.min(1, apunte.x + g.dx / libre)), Math.max(TOPE, arriba(apunte) + g.dy));
      },
      onPanResponderTerminate: () => {
        desplazado.setValue({ x: 0, y: 0 });
        setAgarrada(false);
      },
    }),
  ).current;

  return (
    <Animated.View
      {...gesto.panHandlers}
      onLayout={(e) => onAlto(e.nativeEvent.layout.height)}
      style={[
        estilo.suelta,
        { width: ancho, left: apunte.x * libre, top: arriba(apunte), transform: desplazado.getTranslateTransform() },
        agarrada && estilo.encima,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Nota: ${apunte.texto}`}
        onPressIn={() => (arrastrado.current = false)}
        onPress={() => !arrastrado.current && onAbrir()}
      >
        <Hoja papel={apunte.papel}>
          <Text selectable={false} style={estiloTexto(apunte)}>
            {apunte.texto}
          </Text>
        </Hoja>
      </Pressable>
    </Animated.View>
  );
}

// Pone debajo del contenido la zona de las notas: dentro se mueven libremente, nunca por encima
// de las carpetas o los post-its, y la pantalla crece si bajan.
export function ConApuntes({
  apuntes,
  onAbrir,
  onMover,
  children,
}: {
  apuntes: Apunte[];
  onAbrir: (apunte: Apunte) => void;
  onMover: (id: string, x: number, y: number) => void;
  children: React.ReactNode;
}) {
  const [ancho, setAncho] = useState(0);
  const [altos, setAltos] = useState<Record<string, number>>({});
  const fondo = Math.max(0, ...apuntes.map((n) => arriba(n) + (altos[n.id] ?? 160)));
  return (
    <View style={estilo.envoltorio}>
      {children}
      <View
        style={[estilo.zona, apuntes.length > 0 && { flexGrow: 1, minHeight: fondo + HUECO_FINAL }]}
        pointerEvents="box-none"
        onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      >
        {ancho > 0 &&
          apuntes.map((n) => (
            <Suelta
              key={n.id}
              apunte={n}
              anchoArea={ancho}
              onAlto={(alto) => setAltos((todos) => (todos[n.id] === alto ? todos : { ...todos, [n.id]: alto }))}
              onAbrir={() => onAbrir(n)}
              onMover={(x, y) => onMover(n.id, x, y)}
            />
          ))}
      </View>
    </View>
  );
}

export function VentanaApunte({
  apunte,
  onGuardar,
  onBorrar,
  onCerrar,
}: {
  apunte?: Apunte;
  onGuardar: (datos: Pick<Apunte, 'texto' | 'papel' | 'letra' | 'tinta'>) => void;
  onBorrar: () => void;
  onCerrar: () => void;
}) {
  const [texto, setTexto] = useState(apunte?.texto ?? '');
  const [papel, setPapel] = useState<Papel>(apunte?.papel ?? 'alargada');
  const [tipo, setTipo] = useState<Letra>(apunte?.letra ?? 'caveat');
  const [tinta, setTinta] = useState<Tinta>(apunte?.tinta ?? 'negro');
  const pantalla = useWindowDimensions();
  const ordenador = pantalla.width >= ANCHO_ORDENADOR;
  const guardar = () => {
    if (!texto.trim()) return;
    onGuardar({ texto: texto.trim(), papel, letra: tipo, tinta });
    onCerrar();
  };

  const opcion = (id: string, nombre: string, elegida: boolean, elegir: () => void, muestra: TextStyle = { fontFamily: letra.fuerte, fontSize: 14 }) => (
    <Pressable
      key={id}
      accessibilityRole="button"
      accessibilityState={{ selected: elegida }}
      onPress={elegir}
      style={[estilo.opcion, elegida && estilo.opcionElegida]}
    >
      <Text style={[estilo.textoOpcion, muestra]}>{nombre}</Text>
    </Pressable>
  );

  return (
    <Ventana titulo={apunte ? 'Tu nota' : 'Nueva nota'} ancha={ordenador} onCerrar={onCerrar}>
      {/* En el ordenador, las opciones a un lado y la nota al otro; en el móvil, la nota arriba. */}
      {/* En pantallas bajas se puede desplazar, para que no se salga. */}
      <ScrollView style={{ maxHeight: pantalla.height - 130 }} contentContainerStyle={ordenador ? estilo.dos : estilo.arriba}>
      <View style={ordenador ? estilo.opciones : estilo.una}>
      <TextInput
        autoFocus
        multiline
        accessibilityLabel="Texto de la nota"
        placeholder="Escribe tu nota"
        placeholderTextColor="#999"
        maxLength={500}
        value={texto}
        onChangeText={setTexto}
        style={[estilo.campo, estiloTexto({ letra: tipo, tinta })]}
      />
      <View style={estilo.fila}>{papeles.map((p) => opcion(p.id, p.nombre, papel === p.id, () => setPapel(p.id)))}</View>
      <View style={estilo.fila}>{letras.map((l) =>
          opcion(l.id, l.nombre, tipo === l.id, () => setTipo(l.id), { fontFamily: l.familia, fontSize: l.tamano }),
        )}</View>
      <View style={estilo.tintas}>
        {tintas.map((t) => (
          <Pressable
            key={t.id}
            accessibilityRole="button"
            accessibilityLabel={t.nombre}
            accessibilityState={{ selected: tinta === t.id }}
            onPress={() => setTinta(t.id)}
            style={[estilo.circulo, tinta === t.id && estilo.circuloElegido]}
          >
            <View style={[estilo.gota, { backgroundColor: t.tono }]} />
          </Pressable>
        ))}
      </View>
      <Boton texto="Guardar nota" fondo={color.pink} onPress={guardar} />
      {apunte && (
        <Boton
          texto="Borrar nota"
          fondo={color.orange}
          onPress={() => {
            onBorrar();
            onCerrar();
          }}
        />
      )}
      </View>
      <View style={[estilo.previa, ordenador && estilo.previaLado]}>
        <View style={{ width: '100%', maxWidth: (papeles.find((p) => p.id === papel) ?? papeles[0]).ancho }}>
          <Hoja papel={papel}>
            <Text style={[estiloTexto({ letra: tipo, tinta }), !texto && estilo.vacio]}>{texto || 'Escribe tu nota'}</Text>
          </Hoja>
        </View>
      </View>
      </ScrollView>
    </Ventana>
  );
}

const estilo = StyleSheet.create({
  envoltorio: { flexGrow: 1 },
  zona: { zIndex: 5 },
  dos: { flexDirection: 'row', gap: 16 },
  una: { gap: 14 },
  arriba: { flexDirection: 'column-reverse', gap: 14 },
  opciones: { width: 360, gap: 14 },
  previa: { alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#e9edf1', padding: 16 },
  previaLado: { flex: 1 },
  vacio: { opacity: 0.4 },
  suelta: { position: 'absolute' },
  encima: { zIndex: 20 },
  hoja: { backgroundColor: color.papel, boxShadow: '0px 4px 9px rgba(20,20,40,0.22)' },
  torcida: { backgroundColor: '#fff', transform: [{ rotate: '-2deg' }] },
  renglones: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  renglon: { height: 24, borderBottomWidth: 1, borderBottomColor: '#bcd6ea' },
  anillas: { position: 'absolute', top: -7, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' },
  anilla: { width: 10, height: 15, borderRadius: 6, borderWidth: 2, borderColor: '#6f7682', backgroundColor: '#fff' },
  celo: {
    position: 'absolute',
    top: -9,
    alignSelf: 'center',
    width: 56,
    height: 18,
    backgroundColor: 'rgba(255,179,204,0.85)',
    transform: [{ rotate: '-3deg' }],
  },
  contenido: { paddingTop: 24, paddingHorizontal: 10, paddingBottom: 8 },
  campo: {
    minHeight: 96,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 12,
    backgroundColor: color.papel,
    padding: 10,
    textAlignVertical: 'top',
  },
  fila: { flexDirection: 'row', gap: 8 },
  opcion: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 99,
    backgroundColor: '#fff',
  },
  opcionElegida: { backgroundColor: color.yellow, borderWidth: 4, paddingVertical: 5 },
  textoOpcion: { lineHeight: 24, color: color.ink },
  tintas: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  circulo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: color.ink,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloElegido: { borderWidth: 5 },
  gota: { width: 18, height: 18, borderRadius: 9 },
});
