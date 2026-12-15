// Tarjetas que salen al abrir la app, con fuegos artificiales que van estallando:
// sin sesión pide crear cuenta o entrar; con sesión, saluda.
import { t } from './idioma';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, BackHandler, Easing, Platform, StyleSheet, View } from 'react-native';
import { Boton } from './piezas';
import { color } from './tema';
import { Text } from './texto';
import { Ventana } from './ventanas';

const DURACION = 1800;
const rayos = [0, 45, 90, 135, 180, 225, 270, 315];

// Un estallido: ocho rayos y una chispa entre cada dos.
function Fuego({ tamano, tono, espera, quieto }: { tamano: number; tono: string; espera: number; quieto: boolean }) {
  const avance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (quieto) return avance.setValue(0.55);
    const vuelta = Animated.loop(
      Animated.timing(avance, {
        toValue: 1,
        duration: DURACION,
        easing: Easing.out(Easing.quad),
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    avance.setValue(0);
    const salida = setTimeout(() => vuelta.start(), espera);
    return () => {
      clearTimeout(salida);
      vuelta.stop();
    };
  }, [avance, espera, quieto]);

  const radio = tamano / 2;
  return (
    <Animated.View
      style={{
        width: tamano,
        height: tamano,
        opacity: avance.interpolate({ inputRange: [0, 0.15, 0.55, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: avance.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, 0, 8] }) },
          { scale: avance.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0.1, 1, 1.15] }) },
        ],
      }}
    >
      {rayos.map((giro) => (
        <View key={giro} style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${giro}deg` }] }]}>
          <View style={[estilo.rayo, { left: radio - 2, height: radio * 0.6, backgroundColor: tono }]} />
        </View>
      ))}
      {rayos.map((giro) => (
        <View key={giro} style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${giro + 22.5}deg` }] }]}>
          <View style={[estilo.chispa, { left: radio - 2, top: radio * 0.25, backgroundColor: tono }]} />
        </View>
      ))}
    </Animated.View>
  );
}

function Tarjeta({
  saludo,
  onCerrar,
  onFuera,
  children,
}: {
  saludo: string;
  onCerrar: () => void;
  onFuera?: () => void;
  children: ReactNode;
}) {
  // Si el aparato pide menos movimiento, los fuegos se quedan quietos.
  const [quieto, setQuieto] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setQuieto);
  }, []);

  return (
    <Ventana onCerrar={onCerrar} onFuera={onFuera}>
      <View style={estilo.cielo} pointerEvents="none">
        <View style={estilo.bajo}>
          <Fuego tamano={66} tono={color.violet} espera={450} quieto={quieto} />
        </View>
        <Fuego tamano={96} tono={color.pink} espera={0} quieto={quieto} />
        <View style={estilo.masBajo}>
          <Fuego tamano={56} tono={color.royal} espera={900} quieto={quieto} />
        </View>
      </View>
      <Text style={estilo.saludo}>{saludo}</Text>
      {children}
    </Ventana>
  );
}

export function Bienvenida({ nombre, onIniciar }: { nombre?: string; onIniciar: () => void }) {
  return (
    <Tarjeta saludo={nombre ? t('¡Te damos la bienvenida, {nombre}!', { nombre }) : t('¡Te damos la bienvenida!')} onCerrar={onIniciar}>
      <Boton texto={t('Iniciar')} fondo={color.pink} onPress={onIniciar} style={estilo.iniciar} />
    </Tarjeta>
  );
}

// No se puede cerrar: para usar la app hace falta una cuenta. El "atrás" de Android sale de la app.
export function Portada({ onCrear, onEntrar }: { onCrear: () => void; onEntrar: () => void }) {
  return (
    <Tarjeta saludo={t('¡Te damos la bienvenida!')} onCerrar={() => BackHandler.exitApp()} onFuera={() => {}}>
      <Boton texto={t('Crear cuenta')} fondo={color.pink} onPress={onCrear} />
      <Boton texto={t('Login')} fondo={color.mint} onPress={onEntrar} />
    </Tarjeta>
  );
}

const estilo = StyleSheet.create({
  cielo: { height: 130, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-around' },
  bajo: { marginTop: 40 },
  masBajo: { marginTop: 62 },
  rayo: { position: 'absolute', top: 0, width: 4, borderRadius: 2 },
  chispa: { position: 'absolute', width: 4, height: 4, borderRadius: 2 },
  saludo: { fontFamily: 'Caveat_600SemiBold', fontSize: 34, lineHeight: 40, color: color.royal, textAlign: 'center' },
  iniciar: { alignSelf: 'center', paddingHorizontal: 36, marginBottom: 4 },
});
