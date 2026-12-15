import { t, useIdioma } from './src/idioma';
import { BricolageGrotesque_500Medium, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Caveat_600SemiBold } from '@expo-google-fonts/caveat';
import { GochiHand_400Regular } from '@expo-google-fonts/gochi-hand';
import { Kalam_400Regular } from '@expo-google-fonts/kalam';
import { PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';
import { IndieFlower_400Regular } from '@expo-google-fonts/indie-flower';
import { ShadowsIntoLight_400Regular } from '@expo-google-fonts/shadows-into-light';
import { AmaticSC_400Regular } from '@expo-google-fonts/amatic-sc';
import { ArchitectsDaughter_400Regular } from '@expo-google-fonts/architects-daughter';
import { ReenieBeanie_400Regular } from '@expo-google-fonts/reenie-beanie';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ajustes, Apartado } from './src/ajustes';
import { useCommitsRepo, useGithub } from './src/github';
import { ElegirRepo } from './src/repos';
import { Caja, ConApuntes, VentanaApunte } from './src/apuntes';
import { useAvisos } from './src/avisos';
import { AvisoLogro } from './src/avisoLogro';
import { PantallaLogros } from './src/pantallaLogros';
import { useLogros } from './src/progreso';
import { BANDEJA, BandejaDibujo, VentanaBandeja } from './src/bandeja';
import { Bienvenida, Portada } from './src/bienvenida';
import { Apunte, Carpeta, Estado, estados, ordenar, Postit, useTablero } from './src/datos';
import { FondoDobleToque, Lienzo } from './src/lienzo';
import { Cajon, Pestana } from './src/menu';
import { LETRA_GRANDE, Text, useEscalaLetra } from './src/texto';
import { Avatar, Boton, CarpetaDibujo, Decoracion, Dibujo, DibujoStats, HojaNotas, Nota, Pizarra, Resumen, Titulo } from './src/piezas';
import { Stats } from './src/stats';
import { Tutorial, Vista } from './src/tutorial';
import { guardarPerfil, usePerfil, useSesion } from './src/sesion';
import { ANCHO_ORDENADOR, color, coloresCarpeta, letra, nombreEstado } from './src/tema';
import { Ventana, VentanaAcceso, VentanaCarpeta, VentanaPostit } from './src/ventanas';

export default function App() {
  const [letrasListas, errorLetras] = useFonts({
    PermanentMarker_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_800ExtraBold,
    Caveat_600SemiBold,
    Kalam_400Regular,
    GochiHand_400Regular,
    PatrickHand_400Regular,
    IndieFlower_400Regular,
    ShadowsIntoLight_400Regular,
    AmaticSC_400Regular,
    ArchitectsDaughter_400Regular,
    ReenieBeanie_400Regular,
  });
  const idioma = useIdioma();
  const { usuario, comprobada, entrar, crearCuenta, salir, eliminarCuenta, cambiarClave } = useSesion();
  const perfil = usePerfil(usuario?.uid);
  const github = useGithub(usuario?.uid);
  const [eligiendoRepo, setEligiendoRepo] = useState(false); // la ventana de repositorios de la carpeta abierta
  // En el saludo solo cabe el nombre de pila.
  const nombrePila = perfil.nombre?.split(' ')[0];
  const tablero = useTablero(usuario?.uid);
  // Puntos, retos y niveles: se cuentan solos según completas tareas.
  const logros = useLogros(usuario?.uid, tablero, !!github.usuario, comprobada && tablero.cargado && !tablero.dudoso);
  const avisos = useAvisos(tablero.postits, comprobada && tablero.cargado && !tablero.dudoso);
  const ordenador = useWindowDimensions().width >= ANCHO_ORDENADOR;
  const [abierta, setAbierta] = useState<string | null>(null);
  const [stats, setStats] = useState(false); // de la carpeta abierta o, en el inicio, de todo
  const [ajustes, setAjustes] = useState(false);
  const [verLogros, setVerLogros] = useState(false);
  const [apartado, setApartado] = useState<Apartado>(); // la pantalla abierta dentro de Ajustes
  const [nuevaCarpeta, setNuevaCarpeta] = useState(false);
  const [ventana, setVentana] = useState<{ postit?: Postit; estado?: Estado } | null>(null);
  const [acceso, setAcceso] = useState(false);
  const [crear, setCrear] = useState(false); // la ventana de acceso se abre en "Crear cuenta"
  const [menu, setMenu] = useState(false); // qué crear desde el botón +
  const [apunte, setApunte] = useState<{ nota?: Apunte } | null>(null);
  const [arrastrando, setArrastrando] = useState<string | null>(null); // post-it que se está arrastrando en el móvil
  const [cajon, setCajon] = useState(false); // menú lateral del móvil
  const [bienvenida, setBienvenida] = useState(true); // sale una vez al abrir la app o al entrar
  const [columnas, setColumnas] = useState<Record<string, Caja>>({}); // lo que ocupan los post-its
  const buscarHueco = useRef<((papel: Apunte['papel']) => { x: number; y: number }) | null>(null);
  const [bandeja, setBandeja] = useState(false);
  const [editando, setEditando] = useState<Carpeta | null>(null);
  const [agarrando, setAgarrando] = useState(false); // nota que se está moviendo en el móvil
  const grande = useEscalaLetra() > LETRA_GRANDE; // letra del móvil ampliada

  const [tutorial, setTutorial] = useState(false); // solo justo después de crear la cuenta
  const blancos = useRef<Record<string, Vista | null>>({}); // lo que señala el tutorial
  const marcar = (id: string) => (vista: Vista | null) => {
    blancos.current[id] = vista;
  };

  const carpeta = tablero.carpetas.find((c) => c.id === abierta);
  const commitsCarpeta = useCommitsRepo(github, carpeta?.repo || undefined);
  const enBandeja = tablero.postits.filter((p) => p.carpetaId === BANDEJA);
  // Dónde caen los post-its que se crean o se editan ahora.
  const destino = carpeta?.id ?? (bandeja ? BANDEJA : undefined);

  // Al salir de la cuenta se vuelve al inicio y, al entrar otra vez, se saluda de nuevo.
  useEffect(() => {
    if (usuario) return;
    setBienvenida(true);
    setTutorial(false);
    setAbierta(null);
    setStats(false);
    setAjustes(false);
    setVerLogros(false);
    setApartado(undefined);
  }, [usuario]);

  const abrirAcceso = (nueva: boolean) => {
    setCrear(nueva);
    setAcceso(true);
  };

  // Desde los menús se va a las pantallas generales, nunca a las de una carpeta.
  const irA = (pantalla: 'inicio' | 'stats' | 'ajustes' | 'logros') => {
    setAbierta(null);
    setVerLogros(pantalla === 'logros');
    setStats(pantalla === 'stats');
    setAjustes(pantalla === 'ajustes');
    setApartado(undefined);
  };

  // El botón "atrás" de Android vuelve al inicio en lugar de salir de la app.
  useEffect(() => {
    const oyente = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tutorial) setTutorial(false);
      else if (cajon) setCajon(false);
      else if (ajustes && apartado) setApartado(undefined);
      else if (ajustes) setAjustes(false);
      else if (verLogros) setVerLogros(false);
      else if (stats) setStats(false);
      else if (abierta) setAbierta(null);
      else return false;
      return true;
    });
    return () => oyente.remove();
  }, [abierta, ajustes, apartado, cajon, stats, tutorial, verLogros]);

  if ((!letrasListas && !errorLetras) || (!tablero.cargado && !usuario)) return null;

  const pendientesDe = (id: string) => tablero.postits.filter((p) => p.carpetaId === id && p.estado !== 'hecho').length;
  const completadasDe = (id: string) => tablero.postits.filter((p) => p.carpetaId === id && p.estado === 'hecho').length;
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
      onAgarrar={setAgarrando}
      obstaculos={carpeta ? Object.values(columnas) : undefined}
      buscarHueco={carpeta ? buscarHueco : undefined}
    >
      {contenido}
    </ConApuntes>
  );

  const medirColumna = (estado: Estado, caja: Caja) => setColumnas((todas) => ({ ...todas, [estado]: caja }));

  const inicio = (
    <View style={estilo.llena}>
      <Titulo>IisaBoard</Titulo>
      {!ordenador && <Text style={estilo.sub}>{total === 1 ? t('1 pendiente') : t('{n} pendientes', { n: total })}</Text>}
      <ScrollView style={estilo.llena} contentContainerStyle={estilo.inicio} scrollEnabled={!agarrando}>
        <Decoracion />
        {conNotas(
          <>
        <View style={[estilo.carpetas, apuntesAqui.length === 0 && estilo.llenar]}>
        <View ref={marcar('bandeja')} style={ordenador ? estilo.tercio : estilo.mitad}>
          <BandejaDibujo cuantos={enBandeja.length} onPress={() => setBandeja(true)} />
        </View>
        {tablero.carpetas.map((c, i) => (
          <View key={c.id} ref={i === 0 ? marcar('carpetas') : undefined} style={ordenador ? estilo.tercio : estilo.mitad}>
            <CarpetaDibujo
              nombre={c.nombre}
              indice={c.color ?? i}
              pendientes={pendientesDe(c.id)}
              completadas={completadasDe(c.id)}
              pegatina={c.pegatina}
              onPress={() => setAbierta(c.id)}
              onEditar={() => setEditando(c)}
              dobleClic={ordenador && Platform.OS === 'web'}
            />
          </View>
        ))}
        {tablero.cargado && tablero.carpetas.length === 0 && (
          <View ref={marcar('carpetas')} style={estilo.ancho}>
            <Text style={estilo.vacio}>{t('Crea tu primera carpeta con el botón +.')}</Text>
          </View>
        )}
        </View>
        {apuntesAqui.length === 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('Crear nota')} onPress={() => setApunte({})}>
            <HojaNotas marca={marcar('hoja')} mensaje={t('Escribe una nota')} style={ordenador ? { ...estilo.libreta, ...estilo.mediaHoja } : estilo.libreta} />
          </Pressable>
        )}
          </>,
        )}
      </ScrollView>
      {/* Fuera del desplazamiento, para que esté siempre a la vista. */}
      <View ref={marcar('mas')} style={estilo.mas}>
        <Boton texto="+" etiqueta={t('Crear')} fondo={color.pink} redondo onPress={() => setMenu(true)} />
      </View>
    </View>
  );

  const tituloCarpeta = carpeta && (
    <View>
      <Titulo tipo={carpeta.titulo} pegatina={carpeta.pegatina}>{carpeta.nombre}</Titulo>
      {ordenador && <Text style={estilo.ayuda}>{t('(arrastra el post-it para cambiar su estado)')}</Text>}
    </View>
  );

  const proyecto = carpeta && (
    <View style={estilo.llena}>
      {ordenador ? (
        <Lienzo
          postits={tablero.postits.filter((p) => p.carpetaId === carpeta.id)}
          onAbrir={(postit) => setVentana({ postit })}
          onCambiarEstado={(id, estado) => tablero.cambiarPostit(id, { estado })}
          onCrear={(estado) => setVentana({ estado })}
          envolver={conNotas}
          onColumna={medirColumna}
          cabecera={tituloCarpeta}
        />
      ) : (
        <ScrollView style={estilo.llena} contentContainerStyle={estilo.inicio} scrollEnabled={!agarrando}>
        <Decoracion />
          {tituloCarpeta}
          {conNotas(
            <>
            <FondoDobleToque onCrear={(estado) => setVentana({ estado })} />
            <View style={[estilo.columnas, grande && estilo.columnasJuntas]} pointerEvents="box-none">
          {estados.map((estado) => {
            const todos = tablero.postits.filter((p) => p.carpetaId === carpeta.id && p.estado === estado).sort(ordenar);
            return (
              <View
                key={estado}
                pointerEvents="box-none"
                // La columna de origen pasa por delante de las demás mientras se arrastra.
                style={[estilo.columna, todos.some((p) => p.id === arrastrando) && estilo.encima]}
                accessibilityLabel={t(nombreEstado[estado])}
                onLayout={({ nativeEvent: { layout: l } }) =>
                  medirColumna(estado, { izq: l.x, der: l.x + l.width, arr: l.y, aba: l.y + l.height })
                }
              >
                {todos.map((p) => (
                  <Nota
                    key={p.id}
                    postit={p}
                    onPress={() => setVentana({ postit: p })}
                    onArrastre={(activo) => setArrastrando(activo ? p.id : null)}
                    destino={(dx, ancho) => columnaDestino(p, dx, ancho)}
                    onMover={(nuevo) => tablero.cambiarPostit(p.id, { estado: nuevo })}
                  />
                ))}
                {todos.length > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('Crear {tipo}', { tipo: t('post-it') })}
                    onPress={() => setVentana({ estado })}
                    style={estilo.crear}
                  >
                    <Text numberOfLines={1} adjustsFontSizeToFit style={estilo.textoCrear}>
                      {grande ? '+' : t('+ Crear post-it')}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
            </View>
            </>,
          )}
        </ScrollView>
      )}
      <View style={estilo.volver}>
        <Boton texto="‹" etiqueta={t('Volver al inicio')} fondo={color.violet} redondo onPress={() => setAbierta(null)} />
      </View>
      <View style={estilo.mas}>
        <Boton texto="+" etiqueta={t('Crear')} fondo={color.pink} redondo onPress={() => setMenu(true)} />
      </View>
      <View style={estilo.stats}>
        <Boton texto={t('Stats')} etiqueta={t('Stats de la carpeta')} dibujo={<DibujoStats />} fondo={color.violet} redondo onPress={() => setStats(true)} />
      </View>
    </View>
  );

  const pantallaStats = stats && (
    <View style={estilo.llena}>
      <Stats
        // Los post-its borrados no cuentan; los de la bandeja solo salen en las generales.
        postits={carpeta ? tablero.postits.filter((p) => p.carpetaId === carpeta.id) : tablero.postits}
        ordenador={ordenador}
        // Los commits no son de ninguna carpeta: solo en las Stats generales.
        // En una carpeta, los de su repositorio si lo tiene conectado.
        commits={carpeta ? (carpeta.repo ? commitsCarpeta.porDia : undefined) : github.porDia}
        fallo={carpeta ? !!carpeta.repo && commitsCarpeta.fallo : github.fallo}
        repo={carpeta?.repo || undefined}
        onRepo={carpeta ? () => setEligiendoRepo(true) : undefined}
      />
      <View style={estilo.volver}>
        <Boton texto="‹" etiqueta={t('Volver')} fondo={color.violet} redondo onPress={() => setStats(false)} />
      </View>
    </View>
  );

  const pantallaLogros = verLogros && (
    <View style={estilo.llena}>
      <PantallaLogros progreso={logros.progreso} />
      <View style={estilo.volver}>
        <Boton texto="‹" etiqueta={t('Volver')} fondo={color.violet} redondo onPress={() => setVerLogros(false)} />
      </View>
    </View>
  );

  const pantallaAjustes = ajustes && (
    <View style={estilo.llena}>
      <Ajustes
        apartado={apartado}
        onApartado={setApartado}
        perfil={perfil}
        tablero={tablero}
        avisos={avisos}
        idioma={idioma}
        github={github}
        onPerfil={() => setAcceso(true)}
        onTutorial={() => {
          // El tutorial señala cosas del inicio.
          irA('inicio');
          setTutorial(true);
        }}
        onBorrarPostit={tablero.borrarPostit}
        onRepoCarpeta={(id, repo) => tablero.cambiarCarpeta(id, { repo })}
        onCambiarClave={cambiarClave}
        onSalir={salir}
        onEliminar={eliminarCuenta}
      />
      <View style={estilo.volver}>
        <Boton texto="‹" etiqueta={t('Volver')} fondo={color.violet} redondo onPress={() => (apartado ? setApartado(undefined) : setAjustes(false))} />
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
                      ref={marcar('cuenta')}
                      accessibilityRole="button"
                      accessibilityLabel={t('Tu perfil')}
                      onPress={() => setAcceso(true)}
                      style={estilo.saludo}
                    >
                      <Avatar foto={perfil.foto} tamano={40} />
                      <Text numberOfLines={2} style={estilo.hola}>
                        {nombrePila ? t('Hola, {nombre}', { nombre: `\n${nombrePila}` }) : t('Hola')}
                      </Text>
                    </Pressable>
                  ) : (
                    <Boton texto={t('Login')} fondo={color.mint} onPress={() => abrirAcceso(false)} />
                  )}
                </View>
                <View style={estilo.nav}>
                  <Boton texto={t('Inicio')} fondo={color.yellow} marcado={!abierta && !stats && !ajustes && !verLogros} onPress={() => irA('inicio')} />
                  <View ref={marcar('stats')} collapsable={false}>
                    <Boton texto={t('Stats')} fondo={color.violet} marcado={stats && !abierta && !ajustes} onPress={() => irA('stats')} />
                  </View>
                  <Boton texto={t('Logros')} fondo={color.orange} marcado={verLogros} onPress={() => irA('logros')} />
                  <Resumen postits={tablero.postits} />
                  <Boton texto={t('Ajustes')} fondo={color.pink} marcado={ajustes} onPress={() => irA('ajustes')} style={estilo.abajo} />
                </View>
              </View>
              {pantallaLogros || pantallaAjustes || pantallaStats || proyecto || inicio}
            </View>
          ) : (
            <View style={estilo.llena}>
              {pantallaLogros || pantallaAjustes || pantallaStats || proyecto || inicio}
              <Pestana marca={marcar('cuenta')} onAbrir={() => setCajon(true)} />
            </View>
          )}
        </Pizarra>
        <AvisoLogro aviso={logros.avisos[0]} onFin={logros.descartar} />

        {!ordenador && (
          <Cajon
            abierto={cajon}
            onCerrar={() => setCajon(false)}
            conSesion={!!usuario}
            nombre={nombrePila}
            foto={perfil.foto}
            postits={tablero.postits}
            enInicio={!abierta && !stats && !ajustes && !verLogros}
            onInicio={() => irA('inicio')}
            enStats={stats && !abierta && !ajustes}
            onStats={() => irA('stats')}
            enAjustes={ajustes}
            onAjustes={() => irA('ajustes')}
            enLogros={verLogros}
            onLogros={() => irA('logros')}
            onLogin={() => abrirAcceso(false)}
          />
        )}
        {tutorial && usuario && !acceso && !bienvenida && (
          <Tutorial blancos={blancos} ordenador={ordenador} onFin={() => setTutorial(false)} />
        )}
        {comprobada && !usuario && !acceso && <Portada onCrear={() => abrirAcceso(true)} onEntrar={() => abrirAcceso(false)} />}
        {usuario && !acceso && bienvenida && <Bienvenida nombre={nombrePila} onIniciar={() => setBienvenida(false)} />}
        {eligiendoRepo && carpeta && (
          <ElegirRepo
            github={github}
            actual={carpeta.repo || undefined}
            onElegir={(repo) => {
              tablero.cambiarCarpeta(carpeta.id, { repo });
              setEligiendoRepo(false);
            }}
            onQuitar={() => {
              tablero.cambiarCarpeta(carpeta.id, { repo: '' });
              setEligiendoRepo(false);
            }}
            onCerrar={() => setEligiendoRepo(false)}
          />
        )}
        {menu && (
          <Ventana titulo={t('Crear')} onCerrar={() => setMenu(false)}>
            <View style={estilo.dibujos}>
              <Dibujo
                tipo="nota"
                onPress={() => {
                  setMenu(false);
                  setApunte({});
                }}
              />
              <Dibujo
                tipo={carpeta ? 'post-it' : 'carpeta'}
                onPress={() => {
                  setMenu(false);
                  if (carpeta) setVentana({});
                  else setNuevaCarpeta(true);
                }}
              />
            </View>
          </Ventana>
        )}
        {apunte && (
          <VentanaApunte
            nivel={logros.progreso.nivel}
            apunte={apunte.nota}
            onGuardar={(datos) => {
              if (apunte.nota) return tablero.cambiarApunte(apunte.nota.id, datos);
              // Cada nota nueva cae un poco desplazada, para que no tape a la anterior.
              const paso = (apuntesAqui.length % 5) * 0.06;
              const hueco = carpeta && buscarHueco.current?.(datos.papel);
              tablero.crearApunte({ ...datos, sitio, ...(hueco || { x: 0.4 + paso, y: 16 + paso * 500 }) });
            }}
            onBorrar={() => apunte.nota && tablero.borrarApunte(apunte.nota.id)}
            carpetas={carpeta ? undefined : tablero.carpetas}
            // La nota se convierte en un post-it pendiente; dentro de una carpeta se queda en ella.
            onPasar={(texto, carpetaId) => {
              if (!apunte.nota) return;
              tablero.crearPostit({ carpetaId: carpetaId ?? carpeta?.id ?? BANDEJA, texto, estado: 'pendiente' });
              tablero.borrarApunte(apunte.nota.id);
            }}
            onCerrar={() => setApunte(null)}
          />
        )}
        {nuevaCarpeta && (
          <VentanaCarpeta
            // De partida se propone un color distinto al de la carpeta anterior.
            colorInicial={tablero.carpetas.length % coloresCarpeta.length}
            nivel={logros.progreso.nivel}
            onGuardar={tablero.crearCarpeta}
            onCerrar={() => setNuevaCarpeta(false)}
          />
        )}
        {editando && (
          <VentanaCarpeta
            inicial={editando.nombre}
            colorInicial={editando.color ?? tablero.carpetas.findIndex((c) => c.id === editando.id) % coloresCarpeta.length}
            tituloInicial={editando.titulo}
            pegatinaInicial={editando.pegatina}
            nivel={logros.progreso.nivel}
            onGuardar={(nombre, tono, titulo, pegatina) => tablero.cambiarCarpeta(editando.id, { nombre, color: tono, titulo, pegatina })}
            onBorrar={() => tablero.borrarCarpeta(editando.id)}
            onCerrar={() => setEditando(null)}
          />
        )}
        {acceso && (
          <VentanaAcceso
            conSesion={!!usuario}
            perfil={perfil}
            onGuardarPerfil={(datos) => guardarPerfil(usuario!.uid, datos)}
            onEntrar={entrar}
            onCrearCuenta={(correo, clave, nombre) => crearCuenta(correo, clave, nombre).then(() => setTutorial(true))}
            // Desde Ajustes, el perfil no ofrece volver a Ajustes.
            onAjustes={
              ajustes
                ? undefined
                : () => {
                    setAcceso(false);
                    irA('ajustes');
                  }
            }
            crearAlAbrir={crear}
            onCerrar={() => setAcceso(false)}
          />
        )}
        {bandeja && !ventana && (
          <VentanaBandeja
            postits={enBandeja}
            onAbrir={(postit) => setVentana({ postit })}
            onCrear={() => setVentana({})}
            onCambiarEstado={(id, estado) => tablero.cambiarPostit(id, { estado })}
            carpetas={tablero.carpetas}
            onACarpeta={(id, carpetaId) => tablero.cambiarPostit(id, { carpetaId })}
            onCerrar={() => setBandeja(false)}
          />
        )}
        {ventana && destino && (
          <VentanaPostit
            postit={ventana.postit}
            estadoInicial={ventana.estado}
            onGuardar={(datos) =>
              ventana.postit
                ? tablero.cambiarPostit(ventana.postit.id, datos)
                : tablero.crearPostit({ ...datos, carpetaId: destino })
            }
            onMover={(estado) => ventana.postit && tablero.cambiarPostit(ventana.postit.id, { estado })}
            onBorrar={() => ventana.postit && tablero.borrarPostit(ventana.postit.id)}
            onCerrar={() => setVentana(null)}
            {...(destino === BANDEJA && {
              carpetas: tablero.carpetas,
              onACarpeta: (carpetaId: string) => ventana.postit && tablero.cambiarPostit(ventana.postit.id, { carpetaId }),
            })}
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
  mitad: { width: '50%', paddingHorizontal: 9, marginTop: 8, marginBottom: 8 },
  tercio: { width: 180, marginHorizontal: 11, marginTop: 8 },
  ancho: { width: '100%' },
  vacio: { width: '100%', fontFamily: letra.texto, fontSize: 15, color: color.ink, textAlign: 'center', marginTop: 30 },
  libreta: { marginHorizontal: 16, marginBottom: 12 },
  mediaHoja: { width: '50%', alignSelf: 'center' },
  volver: { position: 'absolute', top: 10, left: 14, zIndex: 16 },
  ayuda: { fontFamily: letra.rotulador, fontSize: 18, color: color.royal, textAlign: 'center', paddingHorizontal: 20 },
  columnas: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 16, paddingBottom: 90 },
  columnasJuntas: { gap: 4, paddingHorizontal: 6 }, // con letra grande, las tres columnas se reparten todo el ancho
  columna: { flex: 1 },
  encima: { zIndex: 10 },
  crear: { marginTop: 8, borderWidth: 2, borderStyle: 'dashed', borderColor: color.ink, borderRadius: 8, paddingVertical: 5, paddingHorizontal: 2, alignItems: 'center' },
  textoCrear: { fontFamily: letra.texto, fontSize: 13, color: color.ink },
  dibujos: { flexDirection: 'row', gap: 14 },
  mas: { position: 'absolute', right: 18, bottom: 18 },
  stats: { position: 'absolute', top: 10, right: 14, zIndex: 16 },
  barra: { width: 140, backgroundColor: color.sky, borderRightWidth: 2, borderRightColor: color.royal },
  nav: { flex: 1, paddingVertical: 16, paddingHorizontal: 8, gap: 18 },
  abajo: { marginTop: 'auto' },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hola: { flex: 1, fontFamily: letra.fuerte, fontSize: 14, color: color.ink },
  usuario: { padding: 12, borderBottomWidth: 2, borderBottomColor: color.royal },
});
