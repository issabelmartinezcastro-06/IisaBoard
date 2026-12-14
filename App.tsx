import { BricolageGrotesque_500Medium, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Caveat_600SemiBold } from '@expo-google-fonts/caveat';
import { GochiHand_400Regular } from '@expo-google-fonts/gochi-hand';
import { Kalam_400Regular } from '@expo-google-fonts/kalam';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { ReactNode, useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ConApuntes, VentanaApunte } from './src/apuntes';
import { Apunte, Estado, estados, ordenar, Postit, useTablero } from './src/datos';
import { Lienzo } from './src/lienzo';
import { Avatar, Boton, CarpetaDibujo, HojaNotas, Nota, Pizarra, Titulo } from './src/piezas';
import { guardarPerfil, usePerfil, useSesion } from './src/sesion';
import { ANCHO_ORDENADOR, color, coloresCarpeta, letra, nombreEstado } from './src/tema';
import { Ventana, VentanaAcceso, VentanaCarpeta, VentanaPostit } from './src/ventanas';

// Cuántos post-its se ven por columna en el móvil antes de ir al sobre.
const VISIBLES = 3;

export default function App() {
  const [letrasListas, errorLetras] = useFonts({
    PermanentMarker_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_800ExtraBold,
    Caveat_600SemiBold,
    Kalam_400Regular,
    GochiHand_400Regular,
  });
  const { usuario, entrar, crearCuenta, salir } = useSesion();
  const perfil = usePerfil(usuario?.uid);
  // En el saludo solo cabe el nombre de pila.
  const nombrePila = perfil.nombre?.split(' ')[0];
  const tablero = useTablero(usuario?.uid);
  const ordenador = useWindowDimensions().width >= ANCHO_ORDENADOR;
  const [abierta, setAbierta] = useState<string | null>(null);
  const [nuevaCarpeta, setNuevaCarpeta] = useState(false);
  const [ventana, setVentana] = useState<{ postit?: Postit; estado?: Estado } | null>(null);
  const [acceso, setAcceso] = useState(false);
  const [menu, setMenu] = useState(false); // qué crear desde el botón +
  const [apunte, setApunte] = useState<{ nota?: Apunte } | null>(null);
  const [arrastrando, setArrastrando] = useState<string | null>(null); // post-it que se está arrastrando en el móvil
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

  // En el móvil basta con llevar el post-it un tercio del camino hacia la columna de al lado.
  const columnaDestino = (p: Postit, dx: number, ancho: number) => {
    const saltos = Math.sign(dx) * Math.floor(Math.abs(dx) / (ancho + 8) + 2 / 3);
    return estados[Math.max(0, Math.min(estados.length - 1, estados.indexOf(p.estado) + saltos))];
  };

  // La hoja en blanco del inicio y el botón + crean notas en la pantalla en la que se está.
  const sitio = carpeta?.id ?? 'inicio';
  const apuntesAqui = tablero.apuntes.filter((a) => a.sitio === sitio);
  const conNotas = (contenido: ReactNode) => (
    <ConApuntes
      apuntes={apuntesAqui}
      onAbrir={(nota) => setApunte({ nota })}
      onMover={(id, x, y) => tablero.cambiarApunte(id, { x, y })}
    >
      {contenido}
    </ConApuntes>
  );

  const inicio = (
    <View style={estilo.llena}>
      <Titulo>IisaBoard</Titulo>
      {!ordenador && <Text style={estilo.sub}>{total === 1 ? '1 pendiente' : `${total} pendientes`}</Text>}
      <ScrollView style={estilo.llena} contentContainerStyle={estilo.inicio}>
        {conNotas(
          <>
        <View style={[estilo.carpetas, apuntesAqui.length === 0 && estilo.llenar]}>
        {tablero.carpetas.map((c, i) => (
          <View key={c.id} style={ordenador ? estilo.tercio : estilo.mitad}>
            <CarpetaDibujo
              nombre={c.nombre}
              indice={c.color ?? i}
              pendientes={ordenador ? undefined : pendientesDe(c.id)}
              onPress={() => {
                setSobres([]);
                setAbierta(c.id);
              }}
            />
          </View>
        ))}
        {tablero.cargado && tablero.carpetas.length === 0 && <Text style={estilo.vacio}>Crea tu primera carpeta con el botón +.</Text>}
        </View>
        {apuntesAqui.length === 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Crear nota" onPress={() => setApunte({})}>
            <HojaNotas style={ordenador ? { ...estilo.libreta, ...estilo.mediaHoja } : estilo.libreta} />
          </Pressable>
        )}
          </>,
        )}
      </ScrollView>
      {/* Fuera del desplazamiento, para que esté siempre a la vista. */}
      <View style={estilo.mas}>
        <Boton texto="+" etiqueta="Crear" fondo={color.pink} redondo onPress={() => setMenu(true)} />
      </View>
    </View>
  );

  const proyecto = carpeta && (
    <View style={estilo.llena}>
      <Titulo>{carpeta.nombre}</Titulo>
      <View style={estilo.volver}>
        <Boton texto="‹" etiqueta="Volver al inicio" fondo={color.violet} redondo onPress={() => setAbierta(null)} />
      </View>
      {ordenador ? (
        <Lienzo
          postits={tablero.postits.filter((p) => p.carpetaId === carpeta.id)}
          onAbrir={(postit) => setVentana({ postit })}
          onCambiarEstado={(id, estado) => tablero.cambiarPostit(id, { estado })}
          onCrear={(estado) => setVentana({ estado })}
          envolver={conNotas}
        />
      ) : (
        <ScrollView style={estilo.llena} contentContainerStyle={estilo.inicio}>
          {conNotas(
            <View style={estilo.columnas}>
          {estados.map((estado) => {
            const todos = tablero.postits.filter((p) => p.carpetaId === carpeta.id && p.estado === estado).sort(ordenar);
            const recortar = !sobres.includes(estado);
            const visibles = recortar ? todos.slice(0, VISIBLES) : todos;
            return (
              <View
                key={estado}
                // La columna de origen pasa por delante de las demás mientras se arrastra.
                style={[estilo.columna, todos.some((p) => p.id === arrastrando) && estilo.encima]}
                accessibilityLabel={nombreEstado[estado]}
              >
                {visibles.map((p) => (
                  <Nota
                    key={p.id}
                    postit={p}
                    onPress={() => setVentana({ postit: p })}
                    onArrastre={(activo) => setArrastrando(activo ? p.id : null)}
                    destino={(dx, ancho) => columnaDestino(p, dx, ancho)}
                    onMover={(nuevo) => tablero.cambiarPostit(p.id, { estado: nuevo })}
                  />
                ))}
                {todos.length > VISIBLES && (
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
            </View>,
          )}
        </ScrollView>
      )}
      <View style={estilo.mas}>
        <Boton texto="+" etiqueta="Crear" fondo={color.pink} redondo onPress={() => setMenu(true)} />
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
                  {usuario ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Tu perfil"
                      onPress={() => setAcceso(true)}
                      style={estilo.saludo}
                    >
                      <Avatar foto={perfil.foto} tamano={40} />
                      <Text numberOfLines={2} style={estilo.hola}>
                        {nombrePila ? `Hola,\n${nombrePila}` : 'Hola'}
                      </Text>
                    </Pressable>
                  ) : (
                    <Boton texto="Login" fondo={color.mint} onPress={() => setAcceso(true)} />
                  )}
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

        {menu && (
          <Ventana titulo="Crear" onCerrar={() => setMenu(false)}>
            <Boton
              texto="Crear nota"
              fondo={color.yellow}
              onPress={() => {
                setMenu(false);
                setApunte({});
              }}
            />
            <Boton
              texto={carpeta ? 'Crear post-it' : 'Nueva carpeta'}
              fondo={color.pink}
              onPress={() => {
                setMenu(false);
                if (carpeta) setVentana({});
                else setNuevaCarpeta(true);
              }}
            />
          </Ventana>
        )}
        {apunte && (
          <VentanaApunte
            apunte={apunte.nota}
            onGuardar={(datos) => {
              if (apunte.nota) return tablero.cambiarApunte(apunte.nota.id, datos);
              // Cada nota nueva cae un poco desplazada, para que no tape a la anterior.
              const paso = (apuntesAqui.length % 5) * 0.06;
              tablero.crearApunte({ ...datos, sitio, x: 0.4 + paso, y: 16 + paso * 500 });
            }}
            onBorrar={() => apunte.nota && tablero.borrarApunte(apunte.nota.id)}
            onCerrar={() => setApunte(null)}
          />
        )}
        {nuevaCarpeta && (
          <VentanaCarpeta
            // De partida se propone un color distinto al de la carpeta anterior.
            colorInicial={tablero.carpetas.length % coloresCarpeta.length}
            onCrear={tablero.crearCarpeta}
            onCerrar={() => setNuevaCarpeta(false)}
          />
        )}
        {acceso && (
          <VentanaAcceso
            conSesion={!!usuario}
            perfil={perfil}
            onGuardarPerfil={(datos) => guardarPerfil(usuario!.uid, datos)}
            onEntrar={entrar}
            onCrearCuenta={crearCuenta}
            onSalir={salir}
            onCerrar={() => setAcceso(false)}
          />
        )}
        {ventana && carpeta && (
          <VentanaPostit
            postit={ventana.postit}
            estadoInicial={ventana.estado}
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
  inicio: { flexGrow: 1 },
  // Con la hoja en blanco, las carpetas ocupan el hueco que sobre para que quede abajo.
  llenar: { flexGrow: 1 },
  carpetas: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', padding: 11, paddingBottom: 20 },
  mitad: { width: '50%', paddingHorizontal: 9, marginBottom: 8 },
  tercio: { width: 180, marginHorizontal: 11, marginTop: 8 },
  vacio: { flex: 1, fontFamily: letra.texto, fontSize: 15, color: color.ink, textAlign: 'center', marginTop: 30 },
  libreta: { marginHorizontal: 16, marginBottom: 12 },
  mediaHoja: { width: '50%', alignSelf: 'center' },
  volver: { position: 'absolute', top: 10, left: 14 },
  columnas: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 16, paddingBottom: 90 },
  columna: { flex: 1 },
  encima: { zIndex: 10 },
  mas: { position: 'absolute', right: 18, bottom: 18 },
  barra: { width: 140, borderRightWidth: 2, borderRightColor: color.royal },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hola: { flex: 1, fontFamily: letra.fuerte, fontSize: 14, color: color.ink },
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
