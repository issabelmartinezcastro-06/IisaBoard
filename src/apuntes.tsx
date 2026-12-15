// Notas escritas a boli que se dejan donde se quiera, en el inicio o dentro de una carpeta.
import { idiomaActual, t } from './idioma';
import { MutableRefObject, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, StyleSheet, TextStyle, useWindowDimensions, View } from 'react-native';
import { Apunte, Letra, Papel, Tinta, Carpeta } from './datos';
import { Boton, Candado } from './piezas';
import { categorias, desbloqueado, nombreEn, objetos } from './logros';
import { fondoPapel, fuentes, tonosTinta } from './personalizar';
import { ANCHO_ORDENADOR, color, letra } from './tema';
import { BANDEJA } from './bandeja';
import { ElegirCarpeta, Ventana } from './ventanas';
import { Text, TextInput } from './texto';

type Hoja = {
  id: Papel;
  ancho: number;
  alto: number;
  sujecion: 'anillas' | 'celo' | 'nada';
  rejilla: 'renglones' | 'cuadros' | 'puntos' | 'lisa';
  anillas?: number;
};
const papeles: Hoja[] = [
  { id: 'alargada', ancho: 320, alto: 96, sujecion: 'anillas', rejilla: 'renglones', anillas: 7 },
  { id: 'corta', ancho: 150, alto: 156, sujecion: 'anillas', rejilla: 'renglones', anillas: 4 },
  { id: 'celo', ancho: 150, alto: 144, sujecion: 'celo', rejilla: 'renglones' },
  { id: 'cuadros', ancho: 150, alto: 156, sujecion: 'celo', rejilla: 'cuadros' },
  { id: 'puntos', ancho: 320, alto: 96, sujecion: 'anillas', rejilla: 'puntos', anillas: 7 },
  { id: 'lisa', ancho: 150, alto: 144, sujecion: 'nada', rejilla: 'lisa' },
  { id: 'pergamino', ancho: 150, alto: 156, sujecion: 'nada', rejilla: 'renglones' },
  { id: 'rosa', ancho: 320, alto: 96, sujecion: 'anillas', rejilla: 'renglones', anillas: 7 },
  { id: 'menta', ancho: 150, alto: 156, sujecion: 'anillas', rejilla: 'renglones', anillas: 4 },
];

const TOPE = 8; // lo más arriba que puede quedar una nota
const HUECO_FINAL = 90; // para que el botón + no tape la última
// Las notas creadas antes guardaban la altura como proporción (de 0 a 1).
const arriba = (n: Apunte) => (n.y <= 1 ? Math.max(TOPE, n.y * 400) : n.y);

const ESTRECHO = 600;

export type Caja = { izq: number; der: number; arr: number; aba: number };

// Baja desde `y` hasta que el hueco no pise ninguna de las cajas.
function bajar(izq: number, ancho: number, y: number, alto: number, cajas: Caja[]) {
  for (const o of [...cajas].sort((a, b) => a.arr - b.arr)) {
    if (izq < o.der && izq + ancho > o.izq && y < o.aba + 14 && y + alto + 14 > o.arr) y = o.aba + 14;
  }
  return y;
}

function colocar(apuntes: Apunte[], anchoArea: number, altos: Record<string, number>, fijas: Caja[]) {
  const sitios: Record<string, number> = {};
  const ocupado: Caja[] = [];
  for (const n of [...apuntes].sort((a, b) => arriba(a) - arriba(b))) {
    const papel = papeles.find((p) => p.id === n.papel) ?? papeles[0];
    const ancho = Math.min(papel.ancho, anchoArea - 16);
    const alto = altos[n.id] ?? papel.alto;
    const izq = n.x * Math.max(1, anchoArea - ancho);
    // Nunca encima de los post-its; en el móvil, tampoco unas notas sobre otras.
    const y = bajar(izq, ancho, arriba(n), alto, anchoArea < ESTRECHO ? [...fijas, ...ocupado] : fijas);
    sitios[n.id] = y;
    ocupado.push({ izq, der: izq + ancho, arr: y, aba: y + alto });
  }
  return sitios;
}

const estiloTexto = (apunte: { letra: Letra; tinta: Tinta }) => {
  const l = fuentes[apunte.letra] ?? fuentes.caveat;
  return { fontFamily: l.familia, fontSize: l.tamano, lineHeight: 24, color: tonosTinta[apunte.tinta] ?? color.ink };
};

// La hoja: libreta con anillas, suelta y pegada con celo, o de otros tipos que se desbloquean.
function Hoja({ papel, children }: { papel: Papel; children: React.ReactNode }) {
  const conf = papeles.find((p) => p.id === papel) ?? papeles[0];
  const conCelo = conf.sujecion === 'celo';
  const rejilla = conf.rejilla;
  return (
    <View style={[estilo.hoja, { minHeight: conf.alto }, fondoPapel[papel] ? { backgroundColor: fondoPapel[papel] } : null, conCelo && estilo.torcida]}>
      <View style={estilo.renglones} pointerEvents="none">
        {rejilla !== 'lisa' &&
          Array.from({ length: 40 }, (_, i) => <View key={i} style={[estilo.renglon, rejilla === 'puntos' && estilo.punteado]} />)}
        {rejilla === 'cuadros' &&
          Array.from({ length: 16 }, (_, i) => <View key={`v${i}`} style={[estilo.vertical, { left: 10 + i * 24 }]} />)}
      </View>
      {conf.sujecion === 'celo' && <View style={estilo.celo} />}
      {conf.sujecion === 'anillas' && (
        <View style={estilo.anillas}>
          {Array.from({ length: conf.anillas ?? 4 }, (_, i) => (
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
  onAgarrar,
}: {
  apunte: Apunte;
  anchoArea: number;
  onAgarrar: (agarrada: boolean) => void; // para que la pantalla no se desplace mientras tanto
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
  // Con el dedo, deslizar mueve la pantalla: para mover la nota antes hay que dejarla pulsada.
  const mantener = anchoArea < ESTRECHO;
  const lista = useRef(false);
  const moviendo = useRef(false);
  const actual = useRef({ apunte, libre, onMover, onAgarrar, mantener });
  actual.current = { apunte, libre, onMover, onAgarrar, mantener };
  const soltar = () => {
    lista.current = false;
    moviendo.current = false;
    desplazado.setValue({ x: 0, y: 0 });
    setAgarrada(false);
    actual.current.onAgarrar(false);
  };

  const gesto = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        actual.current.mantener ? lista.current : Math.hypot(g.dx, g.dy) > 8,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        arrastrado.current = true;
        moviendo.current = true;
        setAgarrada(true);
      },
      onPanResponderMove: (_, g) =>
        desplazado.setValue({ x: g.dx, y: Math.max(g.dy, TOPE - arriba(actual.current.apunte)) }),
      onPanResponderRelease: (_, g) => {
        const { apunte, libre, onMover } = actual.current;
        soltar();
        onMover(Math.max(0, Math.min(1, apunte.x + g.dx / libre)), Math.max(TOPE, arriba(apunte) + g.dy));
      },
      onPanResponderTerminate: soltar,
    }),
  ).current;

  return (
    <Animated.View
      {...gesto.panHandlers}
      onLayout={(e) => onAlto(e.nativeEvent.layout.height)}
      style={[
        estilo.suelta,
        { width: ancho, left: apunte.x * libre, top: arriba(apunte), transform: desplazado.getTranslateTransform() },
        agarrada && [estilo.encima, estilo.levantada],
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Nota: {texto}', { texto: apunte.texto })}
        onPressIn={() => (arrastrado.current = false)}
        onPress={() => !arrastrado.current && onAbrir()}
        onLongPress={() => {
          if (!mantener) return;
          lista.current = true;
          setAgarrada(true);
          onAgarrar(true);
        }}
        // Si se suelta sin haberla movido, se queda donde estaba.
        onPressOut={() => lista.current && !moviendo.current && soltar()}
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
  onAgarrar,
  obstaculos,
  buscarHueco,
  children,
}: {
  // Dentro de una carpeta: lo que ocupan las columnas de post-its. Las notas van por cualquier otro sitio.
  obstaculos?: Caja[];
  buscarHueco?: MutableRefObject<((papel: Papel) => { x: number; y: number }) | null>;
  apuntes: Apunte[];
  onAbrir: (apunte: Apunte) => void;
  onMover: (id: string, x: number, y: number) => void;
  onAgarrar: (agarrada: boolean) => void;
  children: React.ReactNode;
}) {
  const [ancho, setAncho] = useState(0);
  const [altos, setAltos] = useState<Record<string, number>>({});
  const sitios = colocar(apuntes, ancho, altos, obstaculos ?? []);
  const fondo = Math.max(0, ...apuntes.map((n) => sitios[n.id] + (altos[n.id] ?? 160)));
  const libre = !!obstaculos;
  if (buscarHueco) {
    // El sitio más alto donde cabe una nota nueva sin tapar nada.
    buscarHueco.current = (papel) => {
      const p = papeles.find((x) => x.id === papel) ?? papeles[0];
      const mide = Math.min(p.ancho, ancho - 16);
      const margen = Math.max(1, ancho - mide);
      const ocupado = apuntes.map((n) => {
        const otro = papeles.find((x) => x.id === n.papel) ?? papeles[0];
        const w = Math.min(otro.ancho, ancho - 16);
        const izq = n.x * Math.max(1, ancho - w);
        return { izq, der: izq + w, arr: sitios[n.id], aba: sitios[n.id] + (altos[n.id] ?? otro.alto) };
      });
      const huecos = [0.5, 0.75, 1, 0.25, 0].map((x) => ({
        x,
        y: bajar(x * margen, mide, 24, p.alto, [...(obstaculos ?? []), ...ocupado]),
      }));
      return huecos.reduce((mejor, h) => (h.y < mejor.y ? h : mejor));
    };
  }
  return (
    <View style={[estilo.envoltorio, libre && apuntes.length > 0 && { minHeight: fondo + HUECO_FINAL }]}>
      {children}
      <View
        style={[estilo.zona, libre ? estilo.sobre : apuntes.length > 0 && { flexGrow: 1, minHeight: fondo + HUECO_FINAL }]}
        pointerEvents="box-none"
        onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      >
        {ancho > 0 &&
          apuntes.map((n) => (
            <Suelta
              key={n.id}
              apunte={{ ...n, y: Math.max(TOPE, sitios[n.id]) }}
              anchoArea={ancho}
              onAlto={(alto) => setAltos((todos) => (todos[n.id] === alto ? todos : { ...todos, [n.id]: alto }))}
              onAbrir={() => onAbrir(n)}
              onMover={(x, y) => onMover(n.id, x, y)}
              onAgarrar={onAgarrar}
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
  onPasar,
  carpetas,
  nivel,
  onCerrar,
}: {
  nivel: number; // lo que se puede elegir depende del nivel
  // Convierte en post-it una nota ya creada. Sin carpetaId, va donde está la nota.
  onPasar: (texto: string, carpetaId?: string) => void;
  carpetas?: Carpeta[]; // solo en las notas del inicio: se elige entre bandeja o carpeta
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
  const [pasando, setPasando] = useState<'donde' | 'carpeta'>();
  const pasar = (carpetaId?: string) => {
    onPasar(texto.trim(), carpetaId);
    onCerrar();
  };
  const guardar = () => {
    if (!texto.trim()) return;
    onGuardar({ texto: texto.trim(), papel, letra: tipo, tinta });
    onCerrar();
  };

  const opcion = (id: string, nombre: string, elegida: boolean, elegir: () => void, muestra: TextStyle = { fontFamily: letra.fuerte, fontSize: 14 }, requiere = 1) => {
    const abierta = nivel >= requiere;
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        accessibilityLabel={abierta ? nombre : `${nombre}. ${t('Se desbloquea en el nivel {n}', { n: requiere })}`}
        accessibilityState={{ selected: elegida, disabled: !abierta }}
        onPress={() => abierta && elegir()}
        style={[estilo.opcion, elegida && estilo.opcionElegida, !abierta && estilo.bloqueada]}
      >
        {abierta ? (
          <Text style={[estilo.textoOpcion, muestra]}>{nombre}</Text>
        ) : (
          <View style={estilo.candadoFila}>
            <Candado tamano={14} />
            <Text style={estilo.nivelOpcion}>{t('Nv {n}', { n: requiere })}</Text>
          </View>
        )}
      </Pressable>
    );
  };

  if (pasando === 'donde') {
    return (
      <Ventana titulo={t('Pasar a post-it')} onCerrar={() => setPasando(undefined)}>
        <Boton texto={t('Bandeja')} fondo={color.sky} onPress={() => pasar(BANDEJA)} />
        <Boton texto={t('Carpeta')} fondo={color.violet} onPress={() => setPasando('carpeta')} />
      </Ventana>
    );
  }
  if (pasando === 'carpeta') {
    return <ElegirCarpeta titulo={t('Carpeta')} carpetas={carpetas} onElegir={pasar} onCerrar={() => setPasando('donde')} />;
  }

  return (
    <Ventana titulo={apunte ? t('Tu nota') : t('Nueva nota')} ancha={ordenador} onCerrar={onCerrar}>
      {/* En el ordenador, las opciones a un lado y la nota al otro; en el móvil, la nota arriba. */}
      {/* En pantallas bajas se puede desplazar, para que no se salga. */}
      <ScrollView style={{ maxHeight: pantalla.height - 130 }} contentContainerStyle={ordenador ? estilo.dos : estilo.arriba}>
      <View style={ordenador ? estilo.opciones : estilo.una}>
      <TextInput
        autoFocus
        multiline
        accessibilityLabel={t('Texto de la nota')}
        placeholder={t('Escribe tu nota')}
        placeholderTextColor="#999"
        maxLength={500}
        value={texto}
        onChangeText={setTexto}
        style={[estilo.campo, estiloTexto({ letra: tipo, tinta })]}
      />
      <View style={estilo.fila}>
        {objetos.filter((x) => x.categoria === 'papel').map((x) => opcion(x.id, nombreEn(x.nombre, idiomaActual()), papel === x.id, () => setPapel(x.id as Papel), undefined, x.nivel))}
      </View>
      <View style={estilo.fila}>
        {objetos.filter((x) => x.categoria === 'letra').map((x) =>
          opcion(x.id, nombreEn(x.nombre, idiomaActual()), tipo === x.id, () => setTipo(x.id as Letra), { fontFamily: fuentes[x.id].familia, fontSize: fuentes[x.id].tamano }, x.nivel),
        )}
      </View>
      <View style={estilo.tintas}>
        {objetos.filter((x) => x.categoria === 'tinta').map((x) => {
          const abierta = desbloqueado(x, nivel);
          return (
            <Pressable
              key={x.id}
              accessibilityRole="button"
              accessibilityLabel={abierta ? nombreEn(x.nombre, idiomaActual()) : t('Se desbloquea en el nivel {n}', { n: x.nivel })}
              accessibilityState={{ selected: tinta === x.id, disabled: !abierta }}
              onPress={() => abierta && setTinta(x.id as Tinta)}
              style={[estilo.circulo, tinta === x.id && estilo.circuloElegido, !abierta && estilo.bloqueada]}
            >
              {abierta ? <View style={[estilo.gota, { backgroundColor: tonosTinta[x.id] }]} /> : <Candado tamano={14} />}
            </Pressable>
          );
        })}
      </View>
      <Boton texto={t('Guardar nota')} fondo={color.pink} onPress={guardar} />
      {apunte && (
        <Boton
          texto={t('Pasar a post-it')}
          fondo={color.sky}
          onPress={() => {
            if (!texto.trim()) return;
            if (carpetas) setPasando('donde');
            else pasar();
          }}
        />
      )}
      {apunte && (
        <Boton
          texto={t('Borrar nota')}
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
            <Text style={[estiloTexto({ letra: tipo, tinta }), !texto && estilo.vacio]}>{texto || t('Escribe tu nota')}</Text>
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
  sobre: { ...StyleSheet.absoluteFill },
  dos: { flexDirection: 'row', gap: 16 },
  una: { gap: 14 },
  arriba: { flexDirection: 'column-reverse', gap: 14 },
  opciones: { width: 360, gap: 14 },
  previa: { alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#e9edf1', padding: 16 },
  previaLado: { flex: 1 },
  vacio: { opacity: 0.4 },
  suelta: { position: 'absolute' },
  encima: { zIndex: 20 },
  levantada: { opacity: 0.85 },
  hoja: { backgroundColor: color.papel, boxShadow: '0px 4px 9px rgba(20,20,40,0.22)' },
  torcida: { backgroundColor: '#fff', transform: [{ rotate: '-2deg' }] },
  renglones: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  renglon: { height: 24, borderBottomWidth: 1, borderBottomColor: '#bcd6ea' },
  punteado: { borderStyle: 'dotted', borderBottomWidth: 2, borderBottomColor: '#8fb3cf' },
  vertical: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: '#bcd6ea' },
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
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bloqueada: { opacity: 0.55, borderStyle: 'dashed', backgroundColor: color.sombra },
  candadoFila: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 24 },
  nivelOpcion: { fontFamily: letra.fuerte, fontSize: 12, color: color.ink },
  opcion: {
    flexGrow: 1,
    minWidth: '30%',
    alignItems: 'center',
    paddingVertical: 7,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 99,
    backgroundColor: '#fff',
  },
  opcionElegida: { backgroundColor: color.yellow, borderWidth: 4, paddingVertical: 5 },
  textoOpcion: { lineHeight: 24, color: color.ink },
  tintas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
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
