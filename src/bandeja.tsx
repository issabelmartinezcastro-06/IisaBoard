// La bandeja de oficina del inicio: post-its sueltos que todavía no tienen carpeta.
import { t } from './idioma';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Carpeta, Estado, estados, ordenar, Postit } from './datos';
import { Boton, Nota } from './piezas';
import { color, colorEstado, letra } from './tema';
import { LETRA_GRANDE, Text, useEscalaLetra } from './texto';
import { ElegirCarpeta, Ventana } from './ventanas';

export const BANDEJA = 'bandeja'; // hace de carpeta de los post-its que están en la bandeja

export function BandejaDibujo({ cuantos, onPress }: { cuantos: number; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('Bandeja')}, ${t('{n} post-its', { n: cuantos })}`}
      onPress={onPress}
      style={({ pressed }) => [estilo.bandeja, pressed && estilo.hundida]}
    >
      <View style={estilo.fondo} />
      <View style={[estilo.papel, { left: '17%', width: '36%', backgroundColor: color.pink, transform: [{ rotate: '-5deg' }] }]} />
      <View style={[estilo.papel, { right: '17%', width: '36%', backgroundColor: color.violet, transform: [{ rotate: '4deg' }] }]} />
      <View style={estilo.frente}>
        <View style={estilo.hueco} />
        <Text selectable={false} style={estilo.rotulo}>
          {t('Bandeja')}
        </Text>
      </View>
      {cuantos > 0 && (
        <View style={estilo.contador}>
          <Text style={estilo.textoContador}>{cuantos}</Text>
        </View>
      )}
    </Pressable>
  );
}

// La tarjeta grande que se despliega al tocar la bandeja.
export function VentanaBandeja({
  postits,
  onAbrir,
  onCrear,
  onCambiarEstado,
  carpetas,
  onACarpeta,
  onCerrar,
}: {
  carpetas: Carpeta[];
  onACarpeta: (id: string, carpetaId: string) => void;
  postits: Postit[];
  onCambiarEstado: (id: string, estado: Estado) => void;
  onAbrir: (postit: Postit) => void; // para editarlo
  onCrear: () => void;
  onCerrar: () => void;
}) {
  const { height } = useWindowDimensions();
  const grande = useEscalaLetra() > LETRA_GRANDE; // con letra grande, los post-its van de dos en dos
  const nada = () => {};
  const [elegido, setElegido] = useState<Postit>();
  const [moviendo, setMoviendo] = useState(false);
  if (elegido && moviendo) {
    return (
      <ElegirCarpeta
        titulo={t('Mover a carpeta')}
        carpetas={carpetas}
        onElegir={(carpetaId) => {
          onACarpeta(elegido.id, carpetaId);
          setMoviendo(false);
          setElegido(undefined);
        }}
        onCerrar={() => setMoviendo(false)}
      />
    );
  }
  if (elegido) {
    // El estado da la vuelta: pendiente, en proceso, hecho y otra vez pendiente.
    const siguiente = estados[(estados.indexOf(elegido.estado) + 1) % estados.length];
    const volver = () => setElegido(undefined);
    return (
      <Ventana titulo={t('Post-it')} onCerrar={volver}>
        <Text numberOfLines={3} style={estilo.textoElegido}>
          {elegido.texto}
        </Text>
        <Boton texto={t('Editar')} fondo={color.pink} onPress={() => onAbrir(elegido)} />
        <Boton
          texto={t('Cambiar estado')}
          fondo={colorEstado[siguiente]}
          onPress={() => {
            onCambiarEstado(elegido.id, siguiente);
            volver();
          }}
        />
        <Boton texto={t('Mover a carpeta')} fondo={color.violet} onPress={() => setMoviendo(true)} />
      </Ventana>
    );
  }
  return (
    <Ventana titulo={t('Bandeja')} onCerrar={onCerrar}>
      <ScrollView style={{ maxHeight: height - 220 }} contentContainerStyle={estilo.postits}>
        {[...postits].sort(ordenar).map((p) => (
          <View key={p.id} style={[estilo.sitio, grande && estilo.sitioMitad]}>
            <Nota postit={p} fija onOpciones={() => setElegido(p)} onPress={nada} onArrastre={nada} destino={() => p.estado} onMover={nada} />
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={onCrear} style={[estilo.sitio, estilo.crear, grande && estilo.sitioTodo]}>
          <Text style={estilo.textoCrear}>{t('+ Crear post-it')}</Text>
        </Pressable>
      </ScrollView>
    </Ventana>
  );
}

const estilo = StyleSheet.create({
  bandeja: { width: '100%', maxWidth: 180, aspectRatio: 1.5, marginTop: 14 },
  hundida: { transform: [{ translateX: 3 }, { translateY: 3 }] },
  fondo: {
    position: 'absolute',
    left: '9%',
    right: '9%',
    top: '24%',
    bottom: '30%',
    borderWidth: 2,
    borderColor: color.ink,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    backgroundColor: '#8cc3de',
  },
  papel: { position: 'absolute', top: '4%', height: '60%', borderWidth: 1.5, borderColor: color.ink, borderRadius: 3 },
  frente: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '56%',
    borderWidth: 2,
    borderColor: color.ink,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    backgroundColor: color.sky,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `5px 5px 0px ${color.sombra}`,
  },
  // El rebaje por donde se cogen los papeles.
  hueco: {
    position: 'absolute',
    top: -2,
    width: '34%',
    height: 13,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: color.ink,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    backgroundColor: '#8cc3de',
  },
  rotulo: { fontFamily: letra.fuerte, fontSize: 14, color: color.ink, marginTop: 8 },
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
  postits: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 10, paddingBottom: 8 },
  sitio: { width: '30%' },
  sitioMitad: { width: '46%' },
  sitioTodo: { width: '100%' },
  crear: {
    marginTop: 8,
    minHeight: 72,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: color.ink,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  textoElegido: { fontFamily: letra.texto, fontSize: 15, color: color.ink },
  textoCrear: { fontFamily: letra.texto, fontSize: 13, color: color.ink, textAlign: 'center' },
});
