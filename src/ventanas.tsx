import { t } from './idioma';
import { ComponentProps, ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Linking, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Carpeta, enlaceCalendario, Estado, estados, fechaCorta, leerFecha, leerHora, Postit } from './datos';
import { Avatar, Boton, Candado, DibujoCalendario } from './piezas';
import { idiomaActual } from './idioma';
import { desbloqueado, nombreEn, objetos } from './logros';
import { glifos } from './personalizar';
import { AjusteFoto } from './ajuste';
import { elegirFoto, Foto, recortarFoto } from './foto';
import { codigoDelEnlace, mensajeAlEliminar, mensajeAlRecuperar, mensajeDeError, Perfil, recuperacion } from './sesion';
import { LETRA_GRANDE, Text, TextInput, useEscalaLetra } from './texto';
import { color, colorEstado, coloresCarpeta, letra, nombreEstado } from './tema';

const nombresColor = ['rosa', 'morado', 'naranja', 'azul', 'amarillo', 'verde'] as const; // mismo orden que coloresCarpeta

export function Ventana({
  titulo,
  ancha,
  onCerrar,
  onFuera = onCerrar,
  children,
}: {
  onFuera?: () => void; // al tocar fuera de la tarjeta
  titulo?: string;
  ancha?: boolean; // para poner dos columnas
  onCerrar: () => void;
  children: ReactNode;
}) {
  const margen = useSafeAreaInsets();
  return (
    <Modal transparent animationType="fade" onRequestClose={onCerrar}>
      <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={[estilo.velo, { paddingTop: margen.top + 20 }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onFuera} accessibilityLabel={t('Cerrar')} />
        <View style={[estilo.caja, ancha && estilo.cajaAncha]}>
          {!!titulo && (
            <View style={estilo.cabecera}>
              <Text style={estilo.titulo}>{titulo}</Text>
              <Boton texto="×" etiqueta={t('Cerrar')} fondo={color.violet} redondo onPress={onCerrar} />
            </View>
          )}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// Campo de contraseña. Al escribir aparece al lado un ojo para verla.
export function CampoClave(props: Omit<ComponentProps<typeof TextInput>, 'secureTextEntry' | 'style'>) {
  const [visible, setVisible] = useState(false);
  const hayTexto = !!props.value;
  return (
    <View style={estilo.filaClave}>
      <TextInput {...props} secureTextEntry={!visible || !hayTexto} style={[estilo.campo, estilo.clave]} />
      {hayTexto && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? t('Ocultar contraseña') : t('Mostrar contraseña')}
          hitSlop={8}
          onPress={() => setVisible(!visible)}
          style={estilo.ojoHueco}
        >
          <View style={estilo.ojo} />
          <View style={estilo.pupila} />
          {visible && <View style={estilo.tachado} />}
        </Pressable>
      )}
    </View>
  );
}

// Las carpetas por su nombre y color, para elegir a cuál va algo.
export function ElegirCarpeta({
  titulo,
  carpetas,
  onElegir,
  onCerrar,
}: {
  titulo: string;
  carpetas?: Carpeta[];
  onElegir: (carpetaId: string) => void;
  onCerrar: () => void;
}) {
  return (
    <Ventana titulo={titulo} onCerrar={onCerrar}>
      {carpetas?.length ? (
        carpetas.map((c, i) => (
          <Boton
            key={c.id}
            texto={c.nombre}
            fondo={coloresCarpeta[(c.color ?? i) % coloresCarpeta.length].delante}
            onPress={() => onElegir(c.id)}
          />
        ))
      ) : (
        <Text style={estilo.texto}>{t('Primero crea una carpeta.')}</Text>
      )}
    </Ventana>
  );
}

// Pregunta antes de borrar algo.
export function Seguro({ aviso, onSi, onNo }: { aviso: string; onSi: () => void; onNo: () => void }) {
  return (
    <Ventana titulo={t('¿Estás seguro?')} onCerrar={onNo}>
      <Text style={estilo.texto}>{aviso}</Text>
      <View style={estilo.fila}>
        <Boton texto={t('Cancelar')} fondo={color.sky} onPress={onNo} style={estilo.opcion} />
        <Boton texto={t('Borrar')} fondo={color.orange} onPress={onSi} style={estilo.opcion} />
      </View>
    </Ventana>
  );
}

export function VentanaCarpeta({
  inicial,
  colorInicial,
  tituloInicial,
  pegatinaInicial,
  nivel,
  onGuardar,
  onBorrar,
  onCerrar,
}: {
  inicial?: string; // el nombre actual; sin él, se está creando una carpeta
  colorInicial: number;
  tituloInicial?: string;
  pegatinaInicial?: string;
  nivel: number; // lo que se puede elegir depende del nivel
  onGuardar: (nombre: string, color: number, titulo: string, pegatina: string) => void;
  onBorrar?: () => void;
  onCerrar: () => void;
}) {
  const [nombre, setNombre] = useState(inicial ?? '');
  const [elegido, setElegido] = useState(colorInicial);
  const [borrando, setBorrando] = useState(false);
  const [titulo, setTitulo] = useState(tituloInicial || 'rotulador');
  const [pegatina, setPegatina] = useState(pegatinaInicial ?? '');
  const crear = () => {
    if (!nombre.trim()) return;
    onGuardar(nombre.trim(), elegido, titulo, pegatina);
    onCerrar();
  };
  if (borrando) {
    return (
      <Seguro
        aviso={t('Se borrará la carpeta «{nombre}» con sus post-its y sus notas.', { nombre: inicial ?? '' })}
        onNo={() => setBorrando(false)}
        onSi={() => {
          onBorrar?.();
          onCerrar();
        }}
      />
    );
  }
  return (
    <Ventana titulo={inicial === undefined ? t('Nueva carpeta') : t('Editar carpeta')} onCerrar={onCerrar}>
      <TextInput
        autoFocus={inicial === undefined}
        accessibilityLabel={t('Nombre del proyecto')}
        placeholder={t('Nombre del proyecto')}
        placeholderTextColor="#777"
        maxLength={40}
        value={nombre}
        onChangeText={setNombre}
        onSubmitEditing={crear}
        style={estilo.campo}
      />
      <View style={estilo.colores}>
        {coloresCarpeta.map((tono, i) => (
          <Pressable
            key={tono.delante}
            accessibilityRole="button"
            accessibilityLabel={t('Color {color}', { color: t(nombresColor[i]) })}
            accessibilityState={{ selected: elegido === i }}
            onPress={() => setElegido(i)}
            style={[estilo.circuloColor, { backgroundColor: tono.delante }, elegido === i && estilo.circuloElegido]}
          />
        ))}
      </View>
      <Text style={estilo.rotuloOpciones}>{t('Título')}</Text>
      <View style={estilo.opcionesCarpeta}>
        {objetos.filter((x) => x.categoria === 'titulo').map((x) => {
          const abierta = desbloqueado(x, nivel);
          return (
            <Pressable
              key={x.id}
              accessibilityRole="button"
              accessibilityLabel={abierta ? nombreEn(x.nombre, idiomaActual()) : t('Se desbloquea en el nivel {n}', { n: x.nivel })}
              accessibilityState={{ selected: titulo === x.id, disabled: !abierta }}
              onPress={() => abierta && setTitulo(x.id)}
              style={[estilo.opcionCarpeta, titulo === x.id && estilo.opcionCarpetaElegida, !abierta && estilo.opcionBloqueada]}
            >
              {abierta ? <Text style={estilo.textoOpcionCarpeta}>{nombreEn(x.nombre, idiomaActual())}</Text> : <><Candado tamano={13} /><Text style={estilo.textoOpcionCarpeta}>{t('Nv {n}', { n: x.nivel })}</Text></>}
            </Pressable>
          );
        })}
      </View>
      <Text style={estilo.rotuloOpciones}>{t('Pegatina')}</Text>
      <View style={estilo.opcionesCarpeta}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: !pegatina }}
          onPress={() => setPegatina('')}
          style={[estilo.opcionCarpeta, !pegatina && estilo.opcionCarpetaElegida]}
        >
          <Text style={estilo.textoOpcionCarpeta}>{t('Ninguna')}</Text>
        </Pressable>
        {objetos.filter((x) => x.categoria === 'pegatina').map((x) => {
          const abierta = desbloqueado(x, nivel);
          return (
            <Pressable
              key={x.id}
              accessibilityRole="button"
              accessibilityLabel={abierta ? nombreEn(x.nombre, idiomaActual()) : t('Se desbloquea en el nivel {n}', { n: x.nivel })}
              accessibilityState={{ selected: pegatina === x.id, disabled: !abierta }}
              onPress={() => abierta && setPegatina(x.id)}
              style={[estilo.opcionCarpeta, estilo.opcionPegatina, pegatina === x.id && estilo.opcionCarpetaElegida, !abierta && estilo.opcionBloqueada]}
            >
              {abierta ? <Text style={estilo.glifoOpcion}>{glifos[x.id]}</Text> : <Candado tamano={13} />}
            </Pressable>
          );
        })}
      </View>
      <Boton texto={inicial === undefined ? t('Crear carpeta') : t('Guardar')} fondo={color.pink} onPress={crear} />
      {onBorrar && <Boton texto={t('Borrar carpeta')} fondo={color.orange} onPress={() => setBorrando(true)} />}
    </Ventana>
  );
}

// Contraseña olvidada: se pide el correo, se pega su enlace y se pone la nueva.
function VentanaRecuperar({ correoInicial, onVolver }: { correoInicial: string; onVolver: (correo: string) => void }) {
  const [paso, setPaso] = useState<'correo' | 'enlace' | 'clave' | 'hecho'>('correo');
  const [correo, setCorreo] = useState(correoInicial);
  const [enlace, setEnlace] = useState('');
  const [codigo, setCodigo] = useState('');
  const [clave, setClave] = useState('');
  const [repetida, setRepetida] = useState('');
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const volver = () => onVolver(correo);

  const hacer = (accion: () => Promise<unknown>, despues: () => void) => {
    if (enviando) return;
    setAviso('');
    setEnviando(true);
    accion()
      .then(despues)
      .catch((error) => setAviso(mensajeAlRecuperar(error)))
      .finally(() => setEnviando(false));
  };
  const enviarCorreo = () => {
    if (!correo.trim()) return setAviso(t('Escribe tu correo.'));
    hacer(() => recuperacion.enviar(correo), () => setPaso('enlace'));
  };
  const verificar = () => {
    const leido = codigoDelEnlace(enlace);
    if (!leido) return setAviso(t('Eso no parece el enlace del correo.'));
    hacer(
      () => recuperacion.comprobar(leido),
      () => {
        setCodigo(leido);
        setPaso('clave');
      },
    );
  };
  const cambiar = () => {
    if (clave.length < 6) return setAviso(t('La contraseña necesita al menos 6 caracteres.'));
    if (clave !== repetida) return setAviso(t('Las dos contraseñas no son iguales.'));
    hacer(() => recuperacion.cambiar(codigo, clave), () => setPaso('hecho'));
  };
  const avisado = !!aviso && <Text style={estilo.aviso}>{aviso}</Text>;
  const enlaceVolver = (
    <Pressable accessibilityRole="button" onPress={volver}>
      <Text style={estilo.enlace}>{t('Volver')}</Text>
    </Pressable>
  );

  if (paso === 'hecho') {
    return (
      <Ventana onCerrar={volver}>
        <View style={[estilo.circulo, estilo.exito]}>
          <Text style={estilo.marca}>✓</Text>
        </View>
        <Text accessibilityLiveRegion="polite" style={[estilo.titulo, estilo.centrado]}>
          {t('¡Contraseña cambiada!')}
        </Text>
        <Boton texto={t('Entrar')} fondo={color.pink} onPress={volver} />
      </Ventana>
    );
  }
  if (paso === 'clave') {
    return (
      <Ventana titulo={t('Nueva contraseña')} onCerrar={volver}>
        <CampoClave
          autoFocus
          accessibilityLabel={t('Contraseña nueva')}
          placeholder={t('Contraseña nueva')}
          placeholderTextColor="#777"
          autoCapitalize="none"
          autoComplete="new-password"
          value={clave}
          onChangeText={setClave}
        />
        <CampoClave
          accessibilityLabel={t('Repítela')}
          placeholder={t('Repítela')}
          placeholderTextColor="#777"
          autoCapitalize="none"
          autoComplete="new-password"
          value={repetida}
          onChangeText={setRepetida}
          onSubmitEditing={cambiar}
        />
        {avisado}
        <Boton texto={enviando ? t('Un momento…') : t('Cambiar')} fondo={color.pink} onPress={cambiar} />
      </Ventana>
    );
  }
  if (paso === 'enlace') {
    return (
      <Ventana titulo={t('Verificar')} onCerrar={volver}>
        <Text style={estilo.texto}>
          {t('Si hay una cuenta con ese correo, te llegará un mensaje. Copia su enlace sin abrirlo y pégalo aquí. Mira también en spam.')}
        </Text>
        <TextInput
          autoFocus
          accessibilityLabel={t('Enlace del correo')}
          placeholder={t('Pega aquí el enlace')}
          placeholderTextColor="#777"
          autoCapitalize="none"
          autoCorrect={false}
          value={enlace}
          onChangeText={setEnlace}
          onSubmitEditing={verificar}
          style={estilo.campo}
        />
        {avisado}
        <Boton texto={enviando ? t('Un momento…') : t('Verificar')} fondo={color.pink} onPress={verificar} />
        {enlaceVolver}
      </Ventana>
    );
  }
  return (
    <Ventana titulo={t('Recuperar')} onCerrar={volver}>
      <Text style={estilo.texto}>{t('Te mandamos un enlace para poner una nueva.')}</Text>
      <TextInput
        autoFocus
        accessibilityLabel={t('Correo')}
        placeholder={t('Correo')}
        placeholderTextColor="#777"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
        onSubmitEditing={enviarCorreo}
        style={estilo.campo}
      />
      {avisado}
      <Boton texto={enviando ? t('Un momento…') : t('Enviar correo')} fondo={color.pink} onPress={enviarCorreo} />
      {enlaceVolver}
    </Ventana>
  );
}

export function VentanaEliminar({ onEliminar, onCerrar }: { onEliminar: (clave: string) => Promise<unknown>; onCerrar: () => void }) {
  const [clave, setClave] = useState('');
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const eliminar = () => {
    if (enviando) return;
    if (!clave) return setAviso(t('Escribe tu contraseña.'));
    setAviso('');
    setEnviando(true);
    // Si sale bien, al quedarse sin sesión se cierra todo solo.
    onEliminar(clave).catch((error) => {
      setAviso(mensajeAlEliminar(error));
      setEnviando(false);
    });
  };
  return (
    <Ventana titulo={t('¿Estás seguro?')} onCerrar={onCerrar}>
      <Text style={estilo.texto}>{t('Se borrará tu cuenta con todas tus carpetas, post-its y notas. No se puede deshacer.')}</Text>
      <CampoClave
        accessibilityLabel={t('Contraseña')}
        placeholder={t('Contraseña')}
        placeholderTextColor="#777"
        value={clave}
        onChangeText={setClave}
        onSubmitEditing={eliminar}
      />
      {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
      <View style={estilo.fila}>
        <Boton texto={t('Cancelar')} fondo={color.sky} onPress={onCerrar} style={estilo.opcion} />
        <Boton texto={enviando ? t('Un momento…') : t('Eliminar')} fondo={color.orange} onPress={eliminar} style={estilo.opcion} />
      </View>
    </Ventana>
  );
}

export function VentanaAcceso({
  conSesion,
  perfil,
  onGuardarPerfil,
  onEntrar,
  onCrearCuenta,
  onAjustes,
  crearAlAbrir = false,
  onCerrar,
}: {
  crearAlAbrir?: boolean; // abrir directamente en "Crear cuenta"
  conSesion: boolean; // con sesión iniciada se muestra el perfil
  perfil: Perfil;
  onGuardarPerfil: (datos: Perfil) => Promise<unknown>;
  onEntrar: (correo: string, clave: string) => Promise<unknown>;
  onCrearCuenta: (correo: string, clave: string, nombre: string) => Promise<unknown>;
  onAjustes?: () => void;
  onCerrar: () => void;
}) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [nueva, setNueva] = useState(crearAlAbrir);
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [creada, setCreada] = useState(false);
  // Mientras no se toquen, se muestran el nombre y la foto ya guardados.
  const [nombrePerfil, setNombrePerfil] = useState<string>();
  const [foto, setFoto] = useState<string>();
  const [porAjustar, setPorAjustar] = useState<Foto>();
  const [olvidada, setOlvidada] = useState(false);

  const enviar = (accion: () => Promise<unknown>, despues = onCerrar) => {
    if (enviando) return;
    setAviso('');
    setEnviando(true);
    accion()
      .then(() => {
        setEnviando(false);
        despues();
      })
      .catch((error) => {
        setAviso(mensajeDeError(error));
        setEnviando(false);
      });
  };
  const aceptar = () => {
    if (!correo.trim() || !clave) return setAviso(t('Escribe el correo y la contraseña.'));
    if (nueva && !nombre.trim()) return setAviso(t('Escribe tu nombre.'));
    if (nueva) return enviar(() => onCrearCuenta(correo, clave, nombre), () => setCreada(true));
    enviar(() => onEntrar(correo, clave));
  };

  if (creada) {
    return (
      <Ventana onCerrar={onCerrar}>
        <View style={[estilo.circulo, estilo.exito]}>
          <Text style={estilo.marca}>✓</Text>
        </View>
        <View accessibilityLiveRegion="polite">
          <Text style={[estilo.titulo, estilo.centrado]}>{t('¡Cuenta creada!')}</Text>
          <Text style={[estilo.texto, estilo.centrado]}>{t('Hola, {nombre}', { nombre: nombre.trim() })}</Text>
        </View>
        <Boton texto={t('Empezar')} fondo={color.pink} onPress={onCerrar} />
      </Ventana>
    );
  }

  if (conSesion) {
    const fotoVisible = foto ?? perfil.foto;
    const nombreVisible = nombrePerfil ?? perfil.nombre ?? '';
    const cambiarFoto = () => {
      setAviso('');
      elegirFoto()
        .then((elegida) => elegida && setPorAjustar(elegida))
        .catch(() => setAviso(t('No se ha podido abrir esa foto.')));
    };
    const guardar = () => {
      if (!nombreVisible.trim()) return setAviso(t('Escribe tu nombre.'));
      enviar(() => onGuardarPerfil({ nombre: nombreVisible.trim(), ...(foto && { foto }) }));
    };
    if (porAjustar) {
      const volver = () => setPorAjustar(undefined);
      return (
        <Ventana titulo={t('Ajusta tu foto')} onCerrar={volver}>
          <AjusteFoto
            foto={porAjustar}
            onListo={(recorte) => {
              recortarFoto(porAjustar.uri, recorte)
                .then(setFoto)
                .catch(() => setAviso(t('No se ha podido usar esa foto.')))
                .finally(volver);
            }}
          />
        </Ventana>
      );
    }
    return (
      <Ventana titulo={t('Tu perfil')} onCerrar={onCerrar}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Cambiar foto')} onPress={cambiarFoto}>
          <Avatar foto={fotoVisible} tamano={96} />
          <Text style={[estilo.enlace, estilo.bajoFoto]}>{t('Cambiar foto')}</Text>
        </Pressable>
        <TextInput
          accessibilityLabel={t('Nombre')}
          placeholder={t('Tu nombre')}
          placeholderTextColor="#777"
          maxLength={40}
          value={nombreVisible}
          onChangeText={setNombrePerfil}
          onSubmitEditing={guardar}
          style={estilo.campo}
        />
        {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
        <Boton texto={enviando ? t('Un momento…') : t('Guardar')} fondo={color.pink} onPress={guardar} />
        {onAjustes && (
          <Pressable accessibilityRole="button" onPress={onAjustes}>
            <Text style={estilo.enlace}>{t('Ajustes')}</Text>
          </Pressable>
        )}
      </Ventana>
    );
  }

  if (olvidada) {
    return (
      <VentanaRecuperar
        correoInicial={correo}
        onVolver={(escrito) => {
          setCorreo(escrito);
          setClave('');
          setAviso('');
          setOlvidada(false);
        }}
      />
    );
  }

  return (
    <Ventana titulo={nueva ? t('Crear cuenta') : t('Entrar')} onCerrar={onCerrar}>
      {nueva && (
        <TextInput
          accessibilityLabel={t('Nombre')}
          placeholder={t('Tu nombre')}
          placeholderTextColor="#777"
          autoComplete="name"
          maxLength={40}
          value={nombre}
          onChangeText={setNombre}
          style={estilo.campo}
        />
      )}
      <TextInput
        autoFocus
        accessibilityLabel={t('Correo')}
        placeholder={t('Correo')}
        placeholderTextColor="#777"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
        style={estilo.campo}
      />
      <CampoClave
        accessibilityLabel={t('Contraseña')}
        placeholder={t('Contraseña')}
        placeholderTextColor="#777"
        autoCapitalize="none"
        autoComplete={nueva ? 'new-password' : 'current-password'}
        value={clave}
        onChangeText={setClave}
        onSubmitEditing={aceptar}
      />
      {!nueva && (
        <Pressable accessibilityRole="button" onPress={() => setOlvidada(true)}>
          <Text style={estilo.enlace}>{t('He olvidado la contraseña')}</Text>
        </Pressable>
      )}
      {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
      <Boton texto={enviando ? t('Un momento…') : nueva ? t('Crear cuenta') : t('Entrar')} fondo={color.pink} onPress={aceptar} />
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setNueva(!nueva);
          setAviso('');
        }}
      >
        <Text style={estilo.enlace}>{nueva ? t('Ya tengo cuenta') : t('Crear una cuenta')}</Text>
      </Pressable>
    </Ventana>
  );
}

type Datos = { texto: string; estado: Estado; fecha?: string; hora?: string };

export function VentanaPostit({
  postit,
  estadoInicial = 'pendiente',
  onGuardar,
  onMover,
  onBorrar,
  onCerrar,
  carpetas,
  onACarpeta,
}: {
  carpetas?: Carpeta[]; // solo en la bandeja: adónde se puede llevar
  onACarpeta?: (carpetaId: string) => void;
  postit?: Postit; // sin post-it, se está creando uno nuevo
  estadoInicial?: Estado;
  onGuardar: (datos: Datos) => void;
  onMover: (estado: Estado) => void;
  onBorrar: () => void;
  onCerrar: () => void;
}) {
  const [texto, setTexto] = useState(postit?.texto ?? '');
  const [estado, setEstado] = useState<Estado>(postit?.estado ?? estadoInicial);
  const [fecha, setFecha] = useState(postit?.fecha ? fechaCorta(postit.fecha) : '');
  const [hora, setHora] = useState(postit?.hora ?? '');
  const [aviso, setAviso] = useState('');
  const [borrando, setBorrando] = useState(false);
  const [moviendo, setMoviendo] = useState(false);
  const grande = useEscalaLetra() > LETRA_GRANDE; // con letra grande, los botones y campos pasan a otra fila

  // Lo escrito, ya comprobado; si algo falla, avisa y no devuelve nada.
  const leer = () => {
    if (!texto.trim()) return void setAviso(t('Escribe la tarea.'));
    // Si la fecha no se ha tocado, se conserva tal cual (con su año).
    const sinCambios = postit?.fecha !== undefined && fecha === fechaCorta(postit.fecha);
    const leida = !fecha.trim() ? undefined : sinCambios ? postit.fecha : leerFecha(fecha);
    if (leida === null) return void setAviso(t('La fecha va como día/mes, por ejemplo 20/12.'));
    const horaLeida = !hora.trim() ? undefined : leerHora(hora);
    if (horaLeida === null) return void setAviso(t('La hora va así: 17:30.'));
    if (horaLeida && !leida) return void setAviso(t('Para la hora hace falta la fecha.'));
    setAviso('');
    return { texto: texto.trim(), estado, fecha: leida, hora: horaLeida };
  };

  const guardar = () => {
    const datos = leer();
    if (!datos) return;
    onGuardar(datos);
    onCerrar();
  };

  const alCalendario = () => {
    const datos = leer();
    if (!datos?.fecha) return;
    Linking.openURL(enlaceCalendario(datos.texto, datos.fecha, datos.hora)).catch((error) =>
      console.error('No se pudo abrir Google Calendar', error),
    );
  };

  if (borrando) {
    return (
      <Seguro
        aviso={t('Se borrará este post-it.')}
        onNo={() => setBorrando(false)}
        onSi={() => {
          onBorrar();
          onCerrar();
        }}
      />
    );
  }

  if (moviendo) {
    return (
      <ElegirCarpeta
        titulo={t('Mover a carpeta')}
        carpetas={carpetas}
        onElegir={(carpetaId) => {
          onACarpeta?.(carpetaId);
          onCerrar();
        }}
        onCerrar={() => setMoviendo(false)}
      />
    );
  }

  return (
    <Ventana titulo={postit ? t('Post-it') : t('Nuevo post-it')} onCerrar={onCerrar}>
      {/* En la bandeja, el estado de uno ya creado se cambia desde sus opciones. */}
      {!(postit && onACarpeta) && (
      <View style={[estilo.fila, grande && estilo.filaAncha]}>
        {estados.map((e) => (
          <Boton
            key={e}
            texto={t(nombreEstado[e])}
            fondo={colorEstado[e]}
            marcado={estado === e}
            style={{ ...(estado === e ? estilo.elegido : estilo.opcion), ...(grande ? estilo.opcionAncha : {}) }}
            onPress={() => {
              if (!postit) return setEstado(e);
              // En un post-it ya creado, tocar un estado lo mueve al momento.
              onMover(e);
              onCerrar();
            }}
          />
        ))}
      </View>
      )}
      <TextInput
        autoFocus={!postit}
        accessibilityLabel={t('Tarea')}
        placeholder={t('¿Qué hay que hacer?')}
        placeholderTextColor="#777"
        multiline
        maxLength={200}
        value={texto}
        onChangeText={setTexto}
        style={[estilo.campo, estilo.alto]}
      />
      <View style={[estilo.fila, grande && estilo.filaAncha]}>
        <TextInput
          accessibilityLabel={t('Fecha límite, opcional')}
          placeholder={t('Fecha, día/mes')}
          placeholderTextColor="#777"
          maxLength={5}
          value={fecha}
          onChangeText={setFecha}
          onSubmitEditing={guardar}
          style={[estilo.campo, estilo.mitad, grande && estilo.campoAncho]}
        />
        <TextInput
          accessibilityLabel={t('Hora, opcional')}
          placeholder={t('Hora, 17:30')}
          placeholderTextColor="#777"
          maxLength={5}
          value={hora}
          onChangeText={setHora}
          onSubmitEditing={guardar}
          style={[estilo.campo, estilo.mitad, grande && estilo.campoMedio]}
        />
        {!!fecha.trim() && (
          <Boton
            texto={t('Añadir a Google Calendar')}
            dibujo={<DibujoCalendario />}
            fondo={color.sky}
            redondo
            style={estilo.calendario}
            onPress={alCalendario}
          />
        )}
      </View>
      {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
      {postit && onACarpeta && <Boton texto={t('Mover a carpeta')} fondo={color.violet} onPress={() => setMoviendo(true)} />}
      <View style={estilo.fila}>
        <Boton texto={t('Guardar')} fondo={color.pink} onPress={guardar} style={estilo.opcion} />
        {postit && (
          <Boton
            texto={t('Borrar')}
            fondo={color.orange}
            style={estilo.opcion}
            onPress={() => setBorrando(true)}
          />
        )}
      </View>
    </Ventana>
  );
}

const estilo = StyleSheet.create({
  colores: { flexDirection: 'row', justifyContent: 'space-between' },
  circuloColor: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: color.ink },
  circuloElegido: { borderWidth: 5 },
  velo: { flex: 1, backgroundColor: 'rgba(22,20,35,0.45)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  caja: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: color.bg,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  cajaAncha: { maxWidth: 760 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontFamily: letra.rotulador, fontSize: 22, color: color.royal },
  fila: { flexDirection: 'row', gap: 10 },
  opcion: { flex: 1, paddingHorizontal: 4 },
  rotuloOpciones: { fontFamily: letra.rotulador, fontSize: 15, color: color.royal },
  opcionesCarpeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  opcionCarpeta: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 34, paddingHorizontal: 10, borderWidth: 2, borderColor: color.ink, borderRadius: 99, backgroundColor: '#fff' },
  opcionPegatina: { width: 40, paddingHorizontal: 0, justifyContent: 'center' },
  opcionCarpetaElegida: { backgroundColor: color.yellow, borderWidth: 4 },
  opcionBloqueada: { opacity: 0.55, borderStyle: 'dashed', backgroundColor: color.sombra },
  textoOpcionCarpeta: { fontFamily: letra.fuerte, fontSize: 12, color: color.ink },
  glifoOpcion: { fontSize: 20, color: color.ink },
  elegido: { flex: 1, paddingHorizontal: 4, borderWidth: 4 },
  campo: {
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: 12,
    backgroundColor: '#fff',
    padding: 10,
    fontFamily: letra.texto,
    fontSize: 15,
    color: color.ink,
  },
  alto: { minHeight: 80, textAlignVertical: 'top' },
  mitad: { flex: 1, minWidth: 0 },
  filaAncha: { flexWrap: 'wrap' },
  opcionAncha: { minWidth: '45%' },
  campoAncho: { minWidth: '100%' },
  campoMedio: { minWidth: '55%' },
  calendario: { width: 40, height: 40, alignSelf: 'center' },
  filaClave: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  clave: { flex: 1, minWidth: 0 },
  ojoHueco: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  // Un cuadrado con dos esquinas redondas, girado, hace la forma del ojo.
  ojo: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: color.ink,
    borderTopLeftRadius: 16,
    borderBottomRightRadius: 16,
    transform: [{ rotate: '45deg' }],
  },
  pupila: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: color.ink },
  tachado: { position: 'absolute', width: 30, height: 2, borderRadius: 1, backgroundColor: color.ink, transform: [{ rotate: '-45deg' }] },
  aviso: { fontFamily: letra.fuerte, fontSize: 13, color: '#a3173f' },
  texto: { fontFamily: letra.texto, fontSize: 15, color: color.ink },
  enlace: {
    fontFamily: letra.texto,
    fontSize: 14,
    color: color.ink,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  circulo: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: color.ink,
    backgroundColor: color.sky,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bajoFoto: { marginTop: 8 },
  exito: { backgroundColor: color.mint },
  marca: { fontFamily: letra.fuerte, fontSize: 46, color: color.ink },
  centrado: { textAlign: 'center' },
});
