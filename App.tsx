import { BricolageGrotesque_500Medium, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { estados, ordenar, Postit, useTablero } from './src/datos';
import { Boton, CarpetaDibujo, HojaNotas, Nota, Pizarra, Titulo } from './src/piezas';
import { useSesion } from './src/sesion';
import { ANCHO_ORDENADOR, color, letra, nombreEstado } from './src/tema';
import { VentanaAcceso, VentanaCarpeta, VentanaPostit } from './src/ventanas';

// Cuántos post-its se ven por columna en el móvil antes de ir al sobre.
const VISIBLES = 3;

export default function App() {
  const [letrasListas, errorLetras] = useFonts({
    PermanentMarker_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_800ExtraBold,
  });
  const { usuario, entrar, crearCuenta, salir } = useSesion();
  const tablero = useTablero(usuario?.uid);
  const ordenador = useWindowDimensions().width >= ANCHO_ORDENADOR;
  const [abierta, setAbierta] = useState<string | null>(null);
  const [nuevaCarpeta, setNuevaCarpeta] = useState(false);
  const [ventana, setVentana] = useState<{ postit?: Postit } | null>(null);
  const [acceso, setAcceso] = useState(false);
  const [sobres, setSobres] = useState<string[]>([]); // columnas con el sobre abierto

  const carpeta = tablero.carpetas.find((c) => c.id === abierta);

  // El botón "atrás" de Android vuelve al inicio en lugar de salir de la app.
  useEffect(() => {
    const oyente = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!abierta) return false;
      setAbierta(null);
      return true;
    });
    return () => oyente.remove();
  }, [abierta]);

  if ((!letrasListas && !errorLetras) || (!tablero.cargado && !usuario)) return null;

  const pendientesDe = (id: string) => tablero.postits.filter((p) => p.carpetaId === id && p.estado !== 'hecho').length;
  const total = tablero.carpetas.reduce((suma, c) => suma + pendientesDe(c.id), 0);

  const inicio = (
    <View style={estilo.llena}>
      {!ordenador && (
        <>
          <Titulo>IisaBoard</Titulo>
          <Text style={estilo.sub}>{total === 1 ? '1 pendiente' : `${total} pendientes`}</Text>
        </>
      )}
      <ScrollView style={estilo.llena} contentContainerStyle={estilo.carpetas}>
        {tablero.carpetas.map((c, i) => (
          <View key={c.id} style={ordenador ? estilo.tercio : estilo.mitad}>
            <CarpetaDibujo
              nombre={c.nombre}
              indice={i}
              pendientes={ordenador ? undefined : pendientesDe(c.id)}
              onPress={() => {
                setSobres([]);
                setAbierta(c.id);
              }}
            />
          </View>
        ))}
        {tablero.cargado && tablero.carpetas.length === 0 && <Text style={estilo.vacio}>Crea tu primera carpeta con el botón +.</Text>}
      </ScrollView>
      <View style={estilo.pieInicio}>
        <Boton texto="+" etiqueta="Nueva carpeta" fondo={color.pink} redondo onPress={() => setNuevaCarpeta(true)} />
      </View>
      <HojaNotas style={estilo.libreta} />
    </View>
  );

  const proyecto = carpeta && (
    <View style={estilo.llena}>
      <Titulo>{carpeta.nombre}</Titulo>
      <View style={estilo.volver}>
        <Boton texto="‹" etiqueta="Volver al inicio" fondo={color.violet} redondo onPress={() => setAbierta(null)} />
      </View>
      <ScrollView style={estilo.llena} contentContainerStyle={[estilo.columnas, ordenador && estilo.columnasAnchas]}>
        {estados.map((estado) => {
          const todos = tablero.postits.filter((p) => p.carpetaId === carpeta.id && p.estado === estado).sort(ordenar);
          const recortar = !ordenador && !sobres.includes(estado);
          const visibles = recortar ? todos.slice(0, VISIBLES) : todos;
          return (
            <View key={estado} style={estilo.columna} accessibilityLabel={nombreEstado[estado]}>
              {visibles.map((p) => (
                <Nota key={p.id} postit={p} onPress={() => setVentana({ postit: p })} />
              ))}
              {!ordenador && todos.length > VISIBLES && (
                <Boton
                  texto={recortar ? `Sobre: ${todos.length - VISIBLES}` : 'Cerrar'}
                  fondo={color.orange}
                  onPress={() =>
                    setSobres(recortar ? [...sobres, estado] : sobres.filter((abierto) => abierto !== estado))
                  }
                />
              )}
            </View>
          );
        })}
      </ScrollView>
      <View style={estilo.mas}>
        <Boton texto="+" etiqueta="Nuevo post-it" fondo={color.pink} redondo onPress={() => setVentana({})} />
      </View>
    </View>
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={estilo.app}>
        <Pizarra>
          {ordenador ? (
            <View style={estilo.fila}>
              <View style={estilo.barra}>
                <View style={estilo.usuario}>
                  <Boton texto="Login" fondo={color.mint} onPress={() => setAcceso(true)} />
                </View>
                {[color.yellow, color.sky, color.violet, color.pink, color.mint].map((tono, i) => (
                  <View key={i} style={[estilo.raya, { backgroundColor: tono }]} />
                ))}
              </View>
              {proyecto || inicio}
            </View>
          ) : (
            <View style={estilo.llena}>
              {proyecto || inicio}
              <View style={estilo.nav}>
                <Boton texto="Inicio" fondo={color.yellow} marcado={!abierta} onPress={() => setAbierta(null)} />
                <Boton texto="Bandeja" fondo={color.sky} />
                <Boton texto="Stats" fondo={color.violet} />
                <Boton texto="Cuenta" fondo={color.mint} onPress={() => setAcceso(true)} />
              </View>
            </View>
          )}
        </Pizarra>

        {nuevaCarpeta && <VentanaCarpeta onCrear={tablero.crearCarpeta} onCerrar={() => setNuevaCarpeta(false)} />}
        {acceso && (
          <VentanaAcceso
            correoActual={usuario?.email ?? undefined}
            onEntrar={entrar}
            onCrearCuenta={crearCuenta}
            onSalir={salir}
            onCerrar={() => setAcceso(false)}
          />
        )}
        {ventana && carpeta && (
          <VentanaPostit
            postit={ventana.postit}
            onGuardar={(datos) =>
              ventana.postit
                ? tablero.cambiarPostit(ventana.postit.id, datos)
                : tablero.crearPostit({ ...datos, carpetaId: carpeta.id })
            }
            onMover={(estado) => ventana.postit && tablero.cambiarPostit(ventana.postit.id, { estado })}
            onBorrar={() => ventana.postit && tablero.borrarPostit(ventana.postit.id)}
            onCerrar={() => setVentana(null)}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const estilo = StyleSheet.create({
  app: { flex: 1, backgroundColor: color.marco },
  llena: { flex: 1 },
  fila: { flex: 1, flexDirection: 'row' },
  sub: { fontFamily: letra.texto, fontSize: 13, color: color.ink, textAlign: 'center', marginTop: 4 },
  carpetas: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', padding: 11, paddingBottom: 20 },
  mitad: { width: '50%', paddingHorizontal: 9, marginBottom: 8 },
  tercio: { width: '33.33%', paddingHorizontal: 18, marginTop: 20 },
  vacio: { flex: 1, fontFamily: letra.texto, fontSize: 15, color: color.ink, textAlign: 'center', marginTop: 30 },
  pieInicio: { alignItems: 'flex-end', paddingHorizontal: 18, paddingBottom: 18 },
  libreta: { marginHorizontal: 16, marginBottom: 12 },
  volver: { position: 'absolute', top: 10, left: 14 },
  columnas: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 16, paddingBottom: 90 },
  columnasAnchas: { gap: 26, paddingHorizontal: 28 },
  columna: { flex: 1 },
  mas: { position: 'absolute', right: 18, bottom: 18 },
  barra: { width: 140, borderRightWidth: 2, borderRightColor: color.royal },
  usuario: { padding: 12, borderBottomWidth: 2, borderBottomColor: color.royal },
  raya: {
    height: 18,
    marginTop: 22,
    marginHorizontal: 16,
    borderRadius: 99,
    borderWidth: 2,
    borderColor: color.ink,
    boxShadow: `3px 3px 0px ${color.sombra}`,
  },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 2,
    borderTopColor: color.ink,
    backgroundColor: '#fff',
  },
});
