import { t } from './idioma';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Estado, estados, ordenar, Postit } from './datos';
import { Nota } from './piezas';
import { color, letra, nombreEstado } from './tema';
import { Text } from './texto';

const ALTO_NOTA = 108; // todos igual de altos, para que las filas queden alineadas
const DOBLE = 400; // milisegundos entre los dos toques de un doble toque

const entre = (valor: number, minimo: number, maximo: number) => Math.max(minimo, Math.min(maximo, valor));

// Fondo del móvil: dos toques seguidos en un hueco crean un post-it en esa columna.
export function FondoDobleToque({ onCrear }: { onCrear: (estado: Estado) => void }) {
  const ancho = useRef(0);
  const punto = useRef(0);
  const toque = useRef({ cuando: 0, x: 0 });
  return (
    <Pressable
      accessibilityLabel={t('Pizarra: toca dos veces para crear un post-it')}
      style={estilo.fondo}
      onLayout={(e) => (ancho.current = e.nativeEvent.layout.width)}
      onPressIn={(e) => (punto.current = e.nativeEvent.locationX)}
      onPress={() => {
        const antes = toque.current;
        const ahora = Date.now();
        toque.current = { cuando: ahora, x: punto.current };
        if (ahora - antes.cuando > DOBLE || Math.abs(punto.current - antes.x) > 30) return;
        toque.current.cuando = 0;
        onCrear(estados[entre(Math.floor(punto.current / (ancho.current / 3)), 0, 2)]);
      }}
    />
  );
}

// La pizarra del ordenador: tres columnas. El post-it se arrastra por donde se quiera y,
// al soltarlo, encaja en la columna donde haya quedado su mayor parte.
export function Lienzo({
  postits,
  onAbrir,
  onCambiarEstado,
  onCrear,
  envolver,
  onColumna,
  cabecera,
}: {
  cabecera: ReactNode; // el título, que sube con el resto al desplazar
  onColumna: (estado: Estado, caja: { izq: number; der: number; arr: number; aba: number }) => void; // lo que ocupa
  postits: Postit[];
  onAbrir: (postit: Postit) => void;
  onCambiarEstado: (id: string, estado: Estado) => void;
  onCrear: (estado: Estado) => void;
  envolver: (contenido: ReactNode) => ReactNode; // para poner las notas dentro de lo que se desplaza
}) {
  const [ancho, setAncho] = useState(0);
  const [arrastrando, setArrastrando] = useState<string>();
  const toque = useRef({ cuando: 0, x: 0 });
  const punto = useRef(0);

  const anchoColumna = ancho / 3;
  const crearEn = (x: number) => onCrear(estados[entre(Math.floor(x / anchoColumna), 0, 2)]);

  // En la web se usa el doble clic del propio sistema, que respeta la velocidad elegida en Windows.
  const [fondo, setFondo] = useState<any>(null); // en la web es el elemento de la página
  const crear = useRef(crearEn);
  crear.current = crearEn;
  useEffect(() => {
    if (Platform.OS !== 'web' || !fondo) return;
    const nodo = fondo as unknown as HTMLElement;
    const alDobleClic = (e: MouseEvent) => crear.current(e.clientX - nodo.getBoundingClientRect().left);
    nodo.addEventListener('dblclick', alDobleClic);
    return () => nodo.removeEventListener('dblclick', alDobleClic);
  }, [fondo]);

  return (
    <View style={estilo.llena} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <ScrollView style={estilo.llena} contentContainerStyle={estilo.contenido}>
        {cabecera}
        {envolver(
          <>
        <Pressable
          ref={setFondo}
          accessibilityLabel={t('Pizarra: haz doble clic para crear un post-it')}
          style={estilo.fondo}
          onPressIn={(e) => (punto.current = e.nativeEvent.locationX)}
          onPress={() => {
            if (Platform.OS === 'web') return;
            const antes = toque.current;
            const ahora = Date.now();
            toque.current = { cuando: ahora, x: punto.current };
            if (ahora - antes.cuando > DOBLE || Math.abs(punto.current - antes.x) > 20) return;
            toque.current.cuando = 0;
            crearEn(punto.current);
          }}
        />
        <View style={estilo.columnas}>
          {estados.map((estado, columna) => {
            const todos = postits.filter((p) => p.estado === estado).sort(ordenar);
            return (
              <View
                key={estado}
                accessibilityLabel={t(nombreEstado[estado])}
                onLayout={({ nativeEvent: { layout: l } }) => {
                  const ancho = Math.min(l.width * 0.82, 240); // lo que mide el post-it, centrado
                  const izq = l.x + (l.width - ancho) / 2;
                  onColumna(estado, { izq, der: izq + ancho, arr: l.y, aba: l.y + l.height });
                }}
                // La columna de origen pasa por delante de las demás mientras se arrastra.
                style={[estilo.columna, todos.some((p) => p.id === arrastrando) && estilo.encima]}
              >
                {todos.map((p) => (
                  <View key={p.id} style={[estilo.hueco, arrastrando === p.id && estilo.encima]}>
                    <Nota
                      postit={p}
                      alto={ALTO_NOTA}
                      onPress={() => onAbrir(p)}
                      onArrastre={(activo) => setArrastrando(activo ? p.id : undefined)}
                      // El límite está a media columna: cuenta donde quede la mayor parte.
                      destino={(dx) => estados[entre(columna + Math.round(dx / anchoColumna), 0, 2)]}
                      onMover={(nuevo) => onCambiarEstado(p.id, nuevo)}
                    />
                  </View>
                ))}
                {todos.length > 0 && (
                  <Pressable accessibilityRole="button" onPress={() => onCrear(estado)} style={[estilo.hueco, estilo.crear]}>
                    <Text style={estilo.textoCrear}>{t('+ Crear post-it')}</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
          </>,
        )}
      </ScrollView>
    </View>
  );
}

const estilo = StyleSheet.create({
  llena: { flex: 1 },
  contenido: { flexGrow: 1 },
  fondo: { ...StyleSheet.absoluteFill, userSelect: 'none' },
  // Las columnas dejan pasar los toques en los huecos, para que lleguen al fondo.
  columnas: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 16, paddingBottom: 80, pointerEvents: 'box-none' },
  columna: { flex: 1, alignItems: 'center', pointerEvents: 'box-none' },
  hueco: { width: '82%', maxWidth: 240 },
  encima: { zIndex: 10 },
  crear: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: color.ink,
    borderRadius: 8,
    paddingVertical: 5,
    alignItems: 'center',
  },
  textoCrear: { fontFamily: letra.texto, fontSize: 13, color: color.ink },
});
