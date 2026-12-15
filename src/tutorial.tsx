// Tutorial de la primera vez: globos que van señalando cada cosa sobre la propia app.
import { t } from './idioma';
import { ComponentRef, RefObject, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Boton } from './piezas';
import { color, letra } from './tema';
import { Text } from './texto';

export type Vista = ComponentRef<typeof View>;
export type Blancos = RefObject<Record<string, Vista | null>>; // lo que se puede señalar
type Caja = { x: number; y: number; ancho: number; alto: number };

const ANCHO = 250;
const AIRE = 6; // hueco alrededor de lo señalado

export function Tutorial({ blancos, ordenador, onFin }: { blancos: Blancos; ordenador: boolean; onFin: () => void }) {
  // Lo que no está en pantalla (por ejemplo, la hoja en blanco si ya hay notas) se salta.
  const [pasos, setPasos] = useState<{ id: string; texto: string }[]>([]);
  // Las marcas ya están puestas cuando corre el efecto, no mientras se dibuja.
  useEffect(() => {
    const todos = [
      { id: 'mas', texto: t('Empieza por aquí: crea tu primera carpeta o una nota.') },
      { id: 'bandeja', texto: t('Aquí esperan los post-its que aún no tienen carpeta.') },
      {
        id: 'carpetas',
        texto: t('Entra en una carpeta y mueve tus post-its: azul pendiente, amarillo en marcha, verde hecho.'),
      },
      { id: 'hoja', texto: t('¿Algo rápido? Escríbelo aquí, como en papel.') },
      // Solo en el ordenador: en el móvil las Stats van dentro del menú, que ya explica el paso siguiente.
      { id: 'stats', texto: t('Tus tareas completadas y tus commits, de un vistazo.') },
      { id: 'cuenta', texto: ordenador ? t('Aquí está tu cuenta.') : t('Aquí está tu cuenta y lo que llevas hecho.') },
    ];
    setPasos(todos.filter((uno) => blancos.current[uno.id]));
  }, [blancos, ordenador]);
  const [indice, setIndice] = useState(0);
  const [sitio, setSitio] = useState<{ blanco: Caja; ancho: number; alto: number }>();
  const capa = useRef<Vista>(null);
  const ventana = useWindowDimensions();
  const paso = pasos[indice];

  useEffect(() => {
    setSitio(undefined);
    // Se espera un momento a que la pantalla termine de colocarse.
    const espera = setTimeout(() => {
      capa.current?.measureInWindow((cx, cy, ancho, alto) => {
        blancos.current[paso?.id ?? '']?.measureInWindow((x, y, w, h) =>
          setSitio({ blanco: { x: x - cx - AIRE, y: y - cy - AIRE, ancho: w + AIRE * 2, alto: h + AIRE * 2 }, ancho, alto }),
        );
      });
    }, 150);
    return () => clearTimeout(espera);
  }, [paso, blancos, ventana.width, ventana.height]);

  if (!paso) return null;
  const siguiente = () => (indice + 1 < pasos.length ? setIndice(indice + 1) : onFin());

  const dibujo = () => {
    if (!sitio) return null;
    const { blanco: b, ancho, alto } = sitio;
    const arriba = b.y + b.alto / 2 > alto / 2; // el globo va encima de lo que está abajo
    const centro = b.x + b.ancho / 2;
    const izquierda = Math.max(10, Math.min(ancho - ANCHO - 10, centro - ANCHO / 2));
    const punta = Math.max(12, Math.min(ANCHO - 26, centro - izquierda - 7));
    return (
      <>
        <View style={[estilo.velo, { left: 0, right: 0, top: 0, height: Math.max(0, b.y) }]} />
        <View style={[estilo.velo, { left: 0, right: 0, top: b.y + b.alto, bottom: 0 }]} />
        <View style={[estilo.velo, { left: 0, width: Math.max(0, b.x), top: b.y, height: b.alto }]} />
        <View style={[estilo.velo, { left: b.x + b.ancho, right: 0, top: b.y, height: b.alto }]} />
        <View style={[estilo.aro, { left: b.x, top: b.y, width: b.ancho, height: b.alto }]} />
        <View
          accessibilityLiveRegion="polite"
          style={[estilo.globo, { left: izquierda }, arriba ? { bottom: alto - b.y + 14 } : { top: b.y + b.alto + 14 }]}
        >
          <View style={[estilo.punta, { left: punta }, arriba ? estilo.puntaAbajo : estilo.puntaArriba]} />
          <Text style={estilo.texto}>{paso.texto}</Text>
          <View style={estilo.fila}>
            <Boton texto={indice + 1 < pasos.length ? t('Siguiente') : t('Empezar')} fondo={color.pink} onPress={siguiente} />
            {indice + 1 < pasos.length && (
              <Pressable accessibilityRole="button" onPress={onFin} hitSlop={8}>
                <Text style={estilo.saltar}>{t('Saltar')}</Text>
              </Pressable>
            )}
          </View>
        </View>
      </>
    );
  };

  return (
    <View ref={capa} collapsable={false} style={estilo.capa}>
      {dibujo()}
    </View>
  );
}

const estilo = StyleSheet.create({
  capa: { ...StyleSheet.absoluteFill, zIndex: 30 },
  velo: { position: 'absolute', backgroundColor: 'rgba(22,20,35,0.45)' },
  aro: { position: 'absolute', borderWidth: 3, borderColor: color.yellow, borderRadius: 12 },
  globo: {
    position: 'absolute',
    width: ANCHO,
    padding: 12,
    gap: 10,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 14,
    backgroundColor: color.yellow,
  },
  // Un cuadrado girado que asoma por el borde del globo.
  punta: { position: 'absolute', width: 14, height: 14, backgroundColor: color.yellow, borderColor: color.ink, transform: [{ rotate: '45deg' }] },
  puntaAbajo: { bottom: -9, borderRightWidth: 2, borderBottomWidth: 2 },
  puntaArriba: { top: -9, borderLeftWidth: 2, borderTopWidth: 2 },
  texto: { fontFamily: letra.texto, fontSize: 14, color: color.ink },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  saltar: { fontFamily: letra.texto, fontSize: 13, color: color.ink, textDecorationLine: 'underline' },
});
