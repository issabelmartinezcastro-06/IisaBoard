// Aviso que baja desde arriba cuando ganas puntos, cumples un reto o subes de nivel.
import { idiomaActual, t } from './idioma';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Aviso, nombreEn, retos } from './logros';
import { color, letra } from './tema';
import { Text } from './texto';

export function AvisoLogro({ aviso, onFin }: { aviso?: Aviso; onFin: () => void }) {
  const y = useRef(new Animated.Value(0)).current;
  const fin = useRef(onFin);
  fin.current = onFin;

  useEffect(() => {
    if (!aviso) return;
    y.setValue(0);
    Animated.timing(y, { toValue: 1, duration: 260, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
    const espera = setTimeout(
      () => Animated.timing(y, { toValue: 0, duration: 200, useNativeDriver: true }).start(({ finished }) => finished && fin.current()),
      aviso.tipo === 'nivel' ? 4200 : aviso.tipo === 'reto' ? 3200 : 2200,
    );
    return () => clearTimeout(espera);
  }, [aviso, y]);

  if (!aviso) return null;
  const idioma = idiomaActual();
  let contenido;
  if (aviso.tipo === 'xp') {
    contenido = (
      <View style={estilo.fila}>
        <Text style={estilo.estrella}>★</Text>
        <Text style={estilo.mas}>{`+${aviso.n}`}</Text>
      </View>
    );
  } else if (aviso.tipo === 'reto') {
    const reto = retos.find((r) => r.id === aviso.id);
    contenido = (
      <View style={[estilo.pastilla, { backgroundColor: color.mint }]}>
        <Text style={estilo.titulo}>{`${t('Reto conseguido')} · +${aviso.xp}`}</Text>
        {!!reto && <Text style={estilo.texto}>{nombreEn(reto.nombre, idioma, { n: reto.meta })}</Text>}
      </View>
    );
  } else {
    const nuevos = aviso.nuevos.slice(0, 2).map((o) => nombreEn(o.nombre, idioma)).join(', ');
    contenido = (
      <View style={[estilo.pastilla, { backgroundColor: color.violet }]}>
        <Text style={estilo.titulo}>{t('¡Nivel {n}!', { n: aviso.nivel })}</Text>
        {!!nuevos && <Text style={estilo.texto}>{t('Nuevo: {nombres}', { nombres: nuevos + (aviso.nuevos.length > 2 ? '…' : '') })}</Text>}
      </View>
    );
  }
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[
        estilo.fuera,
        { opacity: y, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }] },
      ]}
    >
      {contenido}
    </Animated.View>
  );
}

const estilo = StyleSheet.create({
  fuera: { position: 'absolute', top: 14, left: 0, right: 0, alignItems: 'center', zIndex: 60 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  estrella: { fontSize: 34, color: '#ffd93b', textShadowColor: color.ink, textShadowOffset: { width: 1.5, height: 1.5 }, textShadowRadius: 1 },
  mas: { fontFamily: letra.rotulador, fontSize: 28, color: color.royal, textShadowColor: color.papel, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
  pastilla: {
    maxWidth: 340,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 18,
    alignItems: 'center',
    boxShadow: `3px 3px 0px ${color.sombra}`,
  },
  titulo: { fontFamily: letra.rotulador, fontSize: 18, color: color.ink, textAlign: 'center' },
  texto: { fontFamily: letra.texto, fontSize: 13, color: color.ink, textAlign: 'center' },
});
