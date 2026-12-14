import { ReactNode, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Estado, estados, ordenar, Postit } from './datos';
import { Nota } from './piezas';
import { color, letra, nombreEstado } from './tema';

const ALTO_NOTA = 108; // todos igual de altos, para que las filas queden alineadas
const DOBLE = 400; // milisegundos entre los dos toques de un doble toque

const entre = (valor: number, minimo: number, maximo: number) => Math.max(minimo, Math.min(maximo, valor));

// La pizarra del ordenador: tres columnas. El post-it se arrastra por donde se quiera y,
// al soltarlo, encaja en la columna donde haya quedado su mayor parte.
export function Lienzo({
  postits,
  onAbrir,
  onCambiarEstado,
  onCrear,
  envolver,
}: {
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
      {/* Va detrás de los post-its y no recoge toques, para no estorbar al doble clic. */}
      <View style={estilo.ayuda}>
        <Text style={estilo.textoAyuda}>(arrastra el post-it para cambiar su estado)</Text>
      </View>
      <ScrollView style={estilo.llena} contentContainerStyle={estilo.contenido}>
        {envolver(
          <>
        <Pressable
          ref={setFondo}
          accessibilityLabel="Pizarra: haz doble clic para crear un post-it"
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
                accessibilityLabel={nombreEstado[estado]}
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
                    <Text style={estilo.textoCrear}>+ Crear post-it</Text>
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
  ayuda: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', padding: 20 },
  textoAyuda: { fontFamily: letra.rotulador, fontSize: 18, color: color.royal, textAlign: 'center' },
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
