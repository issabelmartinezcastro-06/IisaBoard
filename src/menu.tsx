// Menú lateral del móvil: cerrado es una pestaña de carpeta en el borde; abierto, un cajón.
import { t } from './idioma';
import { ComponentRef, Ref, useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { Avatar, Boton, Resumen } from './piezas';
import { Postit } from './datos';
import { color, letra } from './tema';
import { Text } from './texto';

const ANCHO = 240;
// Lo que hay que arrastrar para que el cajón se abra o se cierre.
const TIRON = 30;

// Se abre tocando la pestaña o tirando de ella hacia la derecha.
export function Pestana({ onAbrir, marca }: { onAbrir: () => void; marca?: Ref<ComponentRef<typeof View>> }) {
  const abrir = useRef(onAbrir);
  abrir.current = onAbrir;
  const gesto = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => g.dx > 8 && g.dx > Math.abs(g.dy),
      onPanResponderRelease: (_, g) => g.dx > TIRON && abrir.current(),
    }),
  ).current;

  return (
    <View ref={marca} style={estilo.hueco} {...gesto.panHandlers}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('Abrir menú')} hitSlop={10} onPress={onAbrir} style={estilo.pestana}>
        <Text selectable={false} style={estilo.flecha}>
          ›
        </Text>
      </Pressable>
    </View>
  );
}

export function Cajon({
  abierto,
  onCerrar,
  conSesion,
  nombre,
  foto,
  postits,
  enInicio,
  onInicio,
  enStats,
  onStats,
  enAjustes,
  onAjustes,
  enLogros,
  onLogros,
  onLogin,
}: {
  abierto: boolean;
  onCerrar: () => void;
  conSesion: boolean;
  nombre?: string;
  foto?: string;
  postits: Postit[];
  enInicio: boolean;
  onInicio: () => void;
  enStats: boolean;
  onStats: () => void;
  enAjustes: boolean;
  onAjustes: () => void;
  enLogros: boolean;
  onLogros: () => void;
  onLogin: () => void;
}) {
  // Sigue dibujado mientras sale, para que se vea cómo se cierra.
  const [visible, setVisible] = useState(abierto);
  const avance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (abierto) setVisible(true);
    Animated.timing(avance, {
      toValue: abierto ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => finished && !abierto && setVisible(false));
  }, [abierto, avance]);

  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;
  const gesto = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => g.dx < -8 && -g.dx > Math.abs(g.dy),
      onPanResponderRelease: (_, g) => g.dx < -TIRON && cerrar.current(),
    }),
  ).current;

  if (!visible) return null;

  const ir = (accion: () => void) => () => {
    onCerrar();
    accion();
  };

  return (
    <View style={estilo.capa} {...gesto.panHandlers}>
      <Animated.View style={[estilo.sombra, { opacity: avance }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Cerrar menú')} onPress={onCerrar} style={estilo.llena} />
      </Animated.View>
      <Animated.View
        style={[estilo.cajon, { transform: [{ translateX: avance.interpolate({ inputRange: [0, 1], outputRange: [-ANCHO, 0] }) }] }]}
      >
        <View style={estilo.usuario}>
          <Avatar foto={foto} tamano={40} />
          <Text numberOfLines={2} style={estilo.hola}>
            {nombre ? t('Hola, {nombre}', { nombre }) : t('Hola')}
          </Text>
        </View>
        <Boton texto={t('Inicio')} fondo={color.yellow} marcado={enInicio} onPress={ir(onInicio)} />
        <Boton texto={t('Stats')} fondo={color.violet} marcado={enStats} onPress={ir(onStats)} />
        <Boton texto={t('Logros')} fondo={color.orange} marcado={enLogros} onPress={ir(onLogros)} />
        {/* La cuenta está dentro de Ajustes. */}
        {conSesion ? (
          <Boton texto={t('Ajustes')} fondo={color.pink} marcado={enAjustes} onPress={ir(onAjustes)} />
        ) : (
          <Boton texto={t('Login')} fondo={color.mint} onPress={ir(onLogin)} />
        )}
        <Resumen postits={postits} />
      </Animated.View>
    </View>
  );
}

const estilo = StyleSheet.create({
  llena: { flex: 1 },
  hueco: { position: 'absolute', left: 0, top: '58%' },
  pestana: {
    width: 20,
    height: 72,
    borderWidth: 2,
    borderLeftWidth: 0,
    borderColor: color.ink,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: color.pink,
    boxShadow: `3px 3px 0px ${color.sombra}`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flecha: { fontFamily: letra.fuerte, fontSize: 20, color: color.ink },
  capa: { ...StyleSheet.absoluteFill, zIndex: 20 },
  sombra: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(22,20,35,0.35)' },
  cajon: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: ANCHO,
    padding: 16,
    gap: 16,
    backgroundColor: color.sky,
    borderRightWidth: 2,
    borderColor: color.ink,
  },
  usuario: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  hola: { flex: 1, fontFamily: letra.fuerte, fontSize: 15, color: color.ink },
});
