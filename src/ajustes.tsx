// Ajustes a pantalla completa, como Stats. Cada apartado abre su propia pantalla.
import { Github, mensajeAlConectar } from './github';
import { ElegirRepo } from './repos';
import { Idioma, idiomas, t } from './idioma';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Share, StyleSheet, Switch, View } from 'react-native';
import { expo } from '../app.json';
import { BANDEJA } from './bandeja';
import { Apunte, Carpeta, estados, fechaCorta, ordenar, Postit } from './datos';
import { Avatar, Boton, Decoracion, Titulo } from './piezas';
import { mensajeAlCambiar, Perfil } from './sesion';
import { color, letra, nombreEstado } from './tema';
import { Text } from './texto';
import { CampoClave, Seguro, Ventana, VentanaEliminar } from './ventanas';

export type Apartado = 'cuenta' | 'avisos' | 'idioma' | 'github';
const TITULOS = { cuenta: 'CUENTA', avisos: 'NOTIFICACIONES', idioma: 'IDIOMA', github: 'GITHUB' } as const;

type Tablero = { carpetas: Carpeta[]; postits: Postit[]; apuntes: Apunte[] };

// Todo lo apuntado, en un texto que se pueda leer sin la app.
function comoTexto({ carpetas, postits, apuntes }: Tablero) {
  const lineas = ['IisaBoard'];
  for (const { id, nombre } of [{ id: BANDEJA, nombre: t('Bandeja') }, ...carpetas]) {
    lineas.push('', nombre.toUpperCase());
    for (const estado of estados) {
      for (const p of postits.filter((p) => p.carpetaId === id && p.estado === estado).sort(ordenar)) {
        lineas.push(`- [${t(nombreEstado[estado])}] ${p.texto}${p.fecha ? ` (${fechaCorta(p.fecha)}${p.hora ? ` ${p.hora}` : ''})` : ''}`);
      }
    }
    for (const a of apuntes.filter((a) => a.sitio === id)) lineas.push(`- ${t('Nota: {texto}', { texto: a.texto })}`);
  }
  const sueltas = apuntes.filter((a) => a.sitio === 'inicio');
  if (sueltas.length) lineas.push('', t('NOTAS'), ...sueltas.map((a) => `- ${a.texto}`));
  return lineas.join('\n');
}

// En el navegador se descarga un archivo; en el móvil se comparte el texto.
function descargar(texto: string) {
  if (Platform.OS !== 'web') return Share.share({ message: texto });
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([texto], { type: 'text/plain;charset=utf-8' }));
  enlace.download = 'iisaboard.txt';
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

function Fila({ texto, valor, onPress }: { texto: string; valor?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={estilo.fila}>
      <Text style={estilo.nombre}>{texto}</Text>
      {!!valor && (
        <Text numberOfLines={1} style={estilo.valor}>
          {valor}
        </Text>
      )}
      <Text style={estilo.flecha}>›</Text>
    </Pressable>
  );
}

function VentanaClave({ onCambiar, onCerrar }: { onCambiar: (actual: string, nueva: string) => Promise<unknown>; onCerrar: () => void }) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(false);

  const cambiar = () => {
    if (enviando) return;
    if (!actual) return setAviso(t('Escribe tu contraseña actual.'));
    if (nueva.length < 6) return setAviso(t('La contraseña necesita al menos 6 caracteres.'));
    if (nueva !== repetida) return setAviso(t('Las dos contraseñas no son iguales.'));
    setAviso('');
    setEnviando(true);
    onCambiar(actual, nueva)
      .then(() => setHecho(true))
      .catch((error) => setAviso(mensajeAlCambiar(error)))
      .finally(() => setEnviando(false));
  };

  if (hecho) {
    return (
      <Ventana titulo={t('¡Contraseña cambiada!')} onCerrar={onCerrar}>
        <Boton texto={t('Vale')} fondo={color.pink} onPress={onCerrar} />
      </Ventana>
    );
  }
  const campo = { placeholderTextColor: '#777', autoCapitalize: 'none' } as const;
  return (
    <Ventana titulo={t('Cambiar contraseña')} onCerrar={onCerrar}>
      <CampoClave
        {...campo}
        autoFocus
        accessibilityLabel={t('Contraseña actual')}
        placeholder={t('Contraseña actual')}
        autoComplete="current-password"
        value={actual}
        onChangeText={setActual}
      />
      <CampoClave
        {...campo}
        accessibilityLabel={t('Contraseña nueva')}
        placeholder={t('Contraseña nueva')}
        autoComplete="new-password"
        value={nueva}
        onChangeText={setNueva}
      />
      <CampoClave
        {...campo}
        accessibilityLabel={t('Repítela')}
        placeholder={t('Repítela')}
        autoComplete="new-password"
        value={repetida}
        onChangeText={setRepetida}
        onSubmitEditing={cambiar}
      />
      {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
      <Boton texto={enviando ? t('Un momento…') : t('Cambiar')} fondo={color.pink} onPress={cambiar} />
    </Ventana>
  );
}

export function Ajustes({
  apartado,
  onApartado,
  idioma,
  github,
  perfil,
  tablero,
  avisos,
  onPerfil,
  onTutorial,
  onBorrarPostit,
  onRepoCarpeta,
  onCambiarClave,
  onSalir,
  onEliminar,
}: {
  apartado?: Apartado; // sin él, la lista de apartados
  onApartado: (apartado: Apartado) => void;
  idioma: { idioma: Idioma; cambiar: (idioma: Idioma) => void };
  github: Github;
  perfil: Perfil;
  tablero: Tablero;
  avisos: { activos: boolean; bloqueados: boolean; cambiar: (si: boolean) => void };
  onPerfil: () => void;
  onTutorial: () => void;
  onBorrarPostit: (id: string) => void;
  onRepoCarpeta: (id: string, repo: string) => void; // vacío, para quitarlo
  onCambiarClave: (actual: string, nueva: string) => Promise<unknown>;
  onSalir: () => Promise<unknown>;
  onEliminar: (clave: string) => Promise<unknown>;
}) {
  const [ventana, setVentana] = useState<'completadas' | 'clave' | 'eliminar' | 'acerca'>();
  const cerrar = () => setVentana(undefined);
  const [avisoGithub, setAvisoGithub] = useState('');
  const [carpetaRepo, setCarpetaRepo] = useState<Carpeta>(); // la que está eligiendo repositorio
  const totalCommits = Object.values(github.porDia ?? {}).reduce((suma, n) => suma + n, 0);
  const pulsarGithub = () => {
    if (!github.usuario && Platform.OS !== 'web') return setAvisoGithub(t('Conecta GitHub desde el ordenador.'));
    setAvisoGithub('');
    (github.usuario ? github.desconectar() : github.conectar()).catch((error) => {
      console.error('GitHub', error);
      setAvisoGithub(mensajeAlConectar(error));
    });
  };
  const pulsarPermiso = () => {
    setAvisoGithub('');
    github.conectar().catch((error) => {
      console.error('GitHub', error);
      setAvisoGithub(mensajeAlConectar(error));
    });
  };
  const hechas = tablero.postits.filter((p) => p.estado === 'hecho');

  return (
    <ScrollView style={estilo.llena} contentContainerStyle={estilo.contenido}>
      <Decoracion />
      <Titulo>{t(apartado ? TITULOS[apartado] : 'AJUSTES')}</Titulo>
      <View style={estilo.lista}>
        {!apartado && (
          <>
            <Fila texto={t('Cuenta')} onPress={() => onApartado('cuenta')} />
            {Platform.OS !== 'web' && <Fila texto={t('Notificaciones')} onPress={() => onApartado('avisos')} />}
            <Fila texto={t('Tutorial de inicio')} onPress={onTutorial} />
            <Fila texto={t('Idioma')} valor={idiomas.find((i) => i.id === idioma.idioma)?.nombre} onPress={() => onApartado('idioma')} />
            <Fila texto="GitHub" valor={github.usuario} onPress={() => onApartado('github')} />
            <View style={estilo.aparte} />
            <Fila texto={t('Borrar las completadas')} onPress={() => setVentana('completadas')} />
            <Fila texto={t('Descargar mis datos')} onPress={() => descargar(comoTexto(tablero))} />
            <Fila texto={t('Acerca de IisaBoard')} onPress={() => setVentana('acerca')} />
          </>
        )}
        {apartado === 'cuenta' && (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel={t('Tu perfil')} onPress={onPerfil} style={estilo.foto}>
              <Avatar foto={perfil.foto} tamano={96} />
            </Pressable>
            <Fila texto={t('Nombre')} valor={perfil.nombre} onPress={onPerfil} />
            <Fila texto={t('Cambiar contraseña')} onPress={() => setVentana('clave')} />
            <Fila texto={t('Cerrar sesión')} onPress={() => onSalir().catch((error) => console.error('No se pudo salir', error))} />
            <Boton texto={t('Eliminar cuenta')} fondo={color.orange} onPress={() => setVentana('eliminar')} />
          </>
        )}
        {apartado === 'github' && (
          <>
            <Fila
              texto={t('Cuenta de GitHub')}
              valor={github.usuario ? `${github.usuario} · ${t('Desconectar')}` : t('Conectar')}
              onPress={pulsarGithub}
            />
            {!!avisoGithub && <Text style={estilo.aviso}>{avisoGithub}</Text>}
            {github.fallo && <Text style={estilo.aviso}>{t('No se han podido leer tus commits.')}</Text>}
            {!!github.usuario && (
              <>
                <Text style={estilo.dato}>{t('{n} commits en el último año', { n: totalCommits })}</Text>
                {Platform.OS === 'web' && <Fila texto={t('Dar permiso a mis repositorios')} onPress={pulsarPermiso} />}
                <View style={estilo.aparte} />
                <Text style={estilo.dato}>{t('Repositorio de cada carpeta')}</Text>
                {tablero.carpetas.length === 0 && <Text style={estilo.dato}>{t('Primero crea una carpeta.')}</Text>}
                {tablero.carpetas.map((c) => (
                  <Fila key={c.id} texto={c.nombre} valor={c.repo || t('Sin repositorio')} onPress={() => setCarpetaRepo(c)} />
                ))}
              </>
            )}
          </>
        )}
        {apartado === 'idioma' &&
          idiomas.map(({ id, nombre }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: idioma.idioma === id }}
              onPress={() => idioma.cambiar(id)}
              style={estilo.fila}
            >
              <Text style={estilo.nombre}>{nombre}</Text>
              {idioma.idioma === id && <Text style={estilo.flecha}>✓</Text>}
            </Pressable>
          ))}
        {apartado === 'avisos' && (
          <>
            <View style={estilo.fila}>
              <Text style={estilo.nombre}>{t('Avisos de fechas límite')}</Text>
              <Switch
                accessibilityLabel={t('Avisos de fechas límite')}
                value={avisos.activos}
                onValueChange={avisos.cambiar}
                trackColor={{ false: color.sombra, true: color.mint }}
                thumbColor={color.ink}
              />
            </View>
            {avisos.bloqueados && <Text style={estilo.aviso}>{t('El móvil tiene bloqueados los avisos de IisaBoard.')}</Text>}
          </>
        )}
      </View>

      {ventana === 'completadas' &&
        (hechas.length ? (
          <Seguro
            aviso={t('Se borrarán los post-its completados ({n}) y dejarán de salir en Stats.', { n: hechas.length })}
            onNo={cerrar}
            onSi={() => {
              hechas.forEach((p) => onBorrarPostit(p.id));
              cerrar();
            }}
          />
        ) : (
          <Ventana titulo={t('Completadas')} onCerrar={cerrar}>
            <Text style={estilo.texto}>{t('No hay ningún post-it completado.')}</Text>
          </Ventana>
        ))}
      {carpetaRepo && (
        <ElegirRepo
          github={github}
          actual={tablero.carpetas.find((c) => c.id === carpetaRepo.id)?.repo || undefined}
          onElegir={(repo) => {
            onRepoCarpeta(carpetaRepo.id, repo);
            setCarpetaRepo(undefined);
          }}
          onQuitar={() => {
            onRepoCarpeta(carpetaRepo.id, '');
            setCarpetaRepo(undefined);
          }}
          onCerrar={() => setCarpetaRepo(undefined)}
        />
      )}
      {ventana === 'clave' && <VentanaClave onCambiar={onCambiarClave} onCerrar={cerrar} />}
      {ventana === 'eliminar' && <VentanaEliminar onEliminar={onEliminar} onCerrar={cerrar} />}
      {ventana === 'acerca' && (
        <Ventana titulo="IisaBoard" onCerrar={cerrar}>
          <Text style={estilo.texto}>{t('Versión {n}', { n: expo.version })}</Text>
        </Ventana>
      )}
    </ScrollView>
  );
}

const estilo = StyleSheet.create({
  llena: { flex: 1 },
  contenido: { paddingBottom: 30, flexGrow: 1 },
  lista: { width: '100%', maxWidth: 420, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 20, gap: 8 },
  aparte: { height: 20 },
  foto: { alignSelf: 'center', marginTop: 8, marginBottom: 8 },
  valor: { flexShrink: 1, fontFamily: letra.texto, fontSize: 14, color: color.royal },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: color.papel,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  nombre: { flex: 1, fontFamily: letra.texto, fontSize: 15, color: color.ink },
  flecha: { fontFamily: letra.fuerte, fontSize: 18, color: color.ink },
  texto: { fontFamily: letra.texto, fontSize: 15, color: color.ink },
  aviso: { fontFamily: letra.fuerte, fontSize: 13, color: '#a3173f' },
  dato: { fontFamily: letra.texto, fontSize: 14, color: color.ink, paddingHorizontal: 4 },
});
