import { t } from './idioma';
import { useRef, useState } from 'react';
import { Image, PanResponder, StyleSheet, View } from 'react-native';
import { Foto, Recorte } from './foto';
import { Boton } from './piezas';
import { color } from './tema';

const CIRCULO = 150; // diámetro del marco
const ALTO = 260; // alto de la zona donde se ve la foto
const BORDE = 320; // velo que aclara lo que queda fuera del círculo

// La foto entera detrás de un marco redondo: se arrastra para moverla y con − y + se acerca.
export function AjusteFoto({ foto, onListo }: { foto: Foto; onListo: (recorte: Recorte) => void }) {
  const [vista, setVista] = useState({ x: 0, y: 0, zoom: 1 });
  const actual = useRef(vista);
  actual.current = vista;
  const inicio = useRef({ x: 0, y: 0 });

  // Con zoom 1, el lado corto de la foto llena justo el círculo.
  const escalaBase = CIRCULO / Math.min(foto.width, foto.height);

  // La foto nunca puede dejar un hueco dentro del círculo.
  const encajar = (x: number, y: number, zoom: number) => {
    const limiteX = (foto.width * escalaBase * zoom - CIRCULO) / 2;
    const limiteY = (foto.height * escalaBase * zoom - CIRCULO) / 2;
    return {
      x: Math.max(-limiteX, Math.min(limiteX, x)),
      y: Math.max(-limiteY, Math.min(limiteY, y)),
      zoom,
    };
  };

  const gesto = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => (inicio.current = actual.current),
      onPanResponderMove: (_, g) =>
        setVista(encajar(inicio.current.x + g.dx, inicio.current.y + g.dy, actual.current.zoom)),
    }),
  ).current;

  const acercar = (paso: number) =>
    setVista((v) => encajar(v.x, v.y, Math.max(1, Math.min(4, v.zoom + paso))));

  const escala = escalaBase * vista.zoom;
  const ancho = foto.width * escala;
  const alto = foto.height * escala;

  const listo = () => {
    const lado = Math.floor(Math.min(CIRCULO / escala, foto.width, foto.height));
    const origen = (tamano: number, desplazado: number) =>
      Math.round(Math.max(0, Math.min(tamano - lado, tamano / 2 - desplazado / escala - lado / 2)));
    onListo({ originX: origen(foto.width, vista.x), originY: origen(foto.height, vista.y), width: lado, height: lado });
  };

  return (
    <>
      <View {...gesto.panHandlers} accessibilityLabel={t('Arrastra para mover la foto')} style={estilo.zona}>
        <View style={estilo.capa}>
          <Image
            source={{ uri: foto.uri }}
            style={{ width: ancho, height: alto, transform: [{ translateX: vista.x }, { translateY: vista.y }] }}
          />
        </View>
        <View style={estilo.capa}>
          <View style={estilo.velo} />
        </View>
        <View style={estilo.capa}>
          <View style={estilo.marco} />
        </View>
      </View>
      <View style={estilo.botones}>
        <Boton texto="−" etiqueta={t('Alejar')} fondo={color.yellow} redondo onPress={() => acercar(-0.25)} />
        <Boton texto="+" etiqueta={t('Acercar')} fondo={color.yellow} redondo onPress={() => acercar(0.25)} />
      </View>
      <Boton texto={t('Listo')} fondo={color.pink} onPress={listo} />
    </>
  );
}

const estilo = StyleSheet.create({
  zona: {
    height: ALTO,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 12,
    backgroundColor: color.sky,
    overflow: 'hidden',
    userSelect: 'none',
  },
  // Las capas no reciben toques: así el arrastre lo recoge siempre la zona.
  capa: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  velo: {
    width: CIRCULO + BORDE * 2,
    height: CIRCULO + BORDE * 2,
    borderRadius: CIRCULO / 2 + BORDE,
    borderWidth: BORDE,
    borderColor: 'rgba(253,246,228,0.72)',
    flexShrink: 0,
  },
  marco: { width: CIRCULO, height: CIRCULO, borderRadius: CIRCULO / 2, borderWidth: 2, borderColor: color.ink, borderStyle: 'dashed' },
  botones: { flexDirection: 'row', justifyContent: 'center', gap: 22 },
});
