import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Estado, estados, fechaCorta, leerFecha, Postit } from './datos';
import { Boton } from './piezas';
import { mensajeDeError } from './sesion';
import { color, colorEstado, letra, nombreEstado } from './tema';

function Ventana({ titulo, onCerrar, children }: { titulo: string; onCerrar: () => void; children: ReactNode }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onCerrar}>
      <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={estilo.velo}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} accessibilityLabel="Cerrar" />
        <View style={estilo.caja}>
          <View style={estilo.cabecera}>
            <Text style={estilo.titulo}>{titulo}</Text>
            <Boton texto="×" etiqueta="Cerrar" fondo={color.violet} redondo onPress={onCerrar} />
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function VentanaCarpeta({ onCrear, onCerrar }: { onCrear: (nombre: string) => void; onCerrar: () => void }) {
  const [nombre, setNombre] = useState('');
  const crear = () => {
    if (!nombre.trim()) return;
    onCrear(nombre.trim());
    onCerrar();
  };
  return (
    <Ventana titulo="Nueva carpeta" onCerrar={onCerrar}>
      <TextInput
        autoFocus
        accessibilityLabel="Nombre del proyecto"
        placeholder="Nombre del proyecto"
        placeholderTextColor="#777"
        maxLength={40}
        value={nombre}
        onChangeText={setNombre}
        onSubmitEditing={crear}
        style={estilo.campo}
      />
      <Boton texto="Crear carpeta" fondo={color.pink} onPress={crear} />
    </Ventana>
  );
}

export function VentanaAcceso({
  correoActual,
  onEntrar,
  onCrearCuenta,
  onSalir,
  onCerrar,
}: {
  correoActual?: string; // con sesión iniciada solo se ofrece salir
  onEntrar: (correo: string, clave: string) => Promise<unknown>;
  onCrearCuenta: (correo: string, clave: string) => Promise<unknown>;
  onSalir: () => Promise<unknown>;
  onCerrar: () => void;
}) {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [nueva, setNueva] = useState(false);
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = (accion: () => Promise<unknown>) => {
    if (enviando) return;
    setAviso('');
    setEnviando(true);
    accion()
      .then(onCerrar)
      .catch((error) => {
        setAviso(mensajeDeError(error));
        setEnviando(false);
      });
  };
  const aceptar = () => {
    if (!correo.trim() || !clave) return setAviso('Escribe el correo y la contraseña.');
    enviar(() => (nueva ? onCrearCuenta : onEntrar)(correo, clave));
  };

  if (correoActual) {
    return (
      <Ventana titulo="Cuenta" onCerrar={onCerrar}>
        <Text style={estilo.texto}>{correoActual}</Text>
        {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
        <Boton texto="Cerrar sesión" fondo={color.orange} onPress={() => enviar(onSalir)} />
      </Ventana>
    );
  }

  return (
    <Ventana titulo={nueva ? 'Crear cuenta' : 'Entrar'} onCerrar={onCerrar}>
      <TextInput
        autoFocus
        accessibilityLabel="Correo"
        placeholder="Correo"
        placeholderTextColor="#777"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
        style={estilo.campo}
      />
      <TextInput
        accessibilityLabel="Contraseña"
        placeholder="Contraseña"
        placeholderTextColor="#777"
        secureTextEntry
        autoCapitalize="none"
        autoComplete={nueva ? 'new-password' : 'current-password'}
        value={clave}
        onChangeText={setClave}
        onSubmitEditing={aceptar}
        style={estilo.campo}
      />
      {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
      <Boton texto={enviando ? 'Un momento…' : nueva ? 'Crear cuenta' : 'Entrar'} fondo={color.pink} onPress={aceptar} />
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setNueva(!nueva);
          setAviso('');
        }}
      >
        <Text style={estilo.enlace}>{nueva ? 'Ya tengo cuenta' : 'Crear una cuenta'}</Text>
      </Pressable>
    </Ventana>
  );
}

type Datos = { texto: string; estado: Estado; fecha?: string };

export function VentanaPostit({
  postit,
  onGuardar,
  onMover,
  onBorrar,
  onCerrar,
}: {
  postit?: Postit; // sin post-it, se está creando uno nuevo
  onGuardar: (datos: Datos) => void;
  onMover: (estado: Estado) => void;
  onBorrar: () => void;
  onCerrar: () => void;
}) {
  const [texto, setTexto] = useState(postit?.texto ?? '');
  const [estado, setEstado] = useState<Estado>(postit?.estado ?? 'pendiente');
  const [fecha, setFecha] = useState(postit?.fecha ? fechaCorta(postit.fecha) : '');
  const [aviso, setAviso] = useState('');
  const [confirmando, setConfirmando] = useState(false);

  const guardar = () => {
    if (!texto.trim()) return setAviso('Escribe la tarea.');
    // Si la fecha no se ha tocado, se conserva tal cual (con su año).
    const sinCambios = postit?.fecha !== undefined && fecha === fechaCorta(postit.fecha);
    const leida = !fecha.trim() ? undefined : sinCambios ? postit.fecha : leerFecha(fecha);
    if (leida === null) return setAviso('La fecha va como día/mes, por ejemplo 20/12.');
    onGuardar({ texto: texto.trim(), estado, fecha: leida });
    onCerrar();
  };

  return (
    <Ventana titulo={postit ? 'Post-it' : 'Nuevo post-it'} onCerrar={onCerrar}>
      <View style={estilo.fila}>
        {estados.map((e) => (
          <Boton
            key={e}
            texto={nombreEstado[e]}
            fondo={colorEstado[e]}
            marcado={estado === e}
            style={estado === e ? estilo.elegido : estilo.opcion}
            onPress={() => {
              if (!postit) return setEstado(e);
              // En un post-it ya creado, tocar un estado lo mueve al momento.
              onMover(e);
              onCerrar();
            }}
          />
        ))}
      </View>
      <TextInput
        autoFocus={!postit}
        accessibilityLabel="Tarea"
        placeholder="¿Qué hay que hacer?"
        placeholderTextColor="#777"
        multiline
        maxLength={200}
        value={texto}
        onChangeText={setTexto}
        style={[estilo.campo, estilo.alto]}
      />
      <TextInput
        accessibilityLabel="Fecha límite, opcional"
        placeholder="Fecha límite, día/mes (opcional)"
        placeholderTextColor="#777"
        maxLength={5}
        value={fecha}
        onChangeText={setFecha}
        onSubmitEditing={guardar}
        style={estilo.campo}
      />
      {!!aviso && <Text style={estilo.aviso}>{aviso}</Text>}
      <View style={estilo.fila}>
        <Boton texto="Guardar" fondo={color.pink} onPress={guardar} style={estilo.opcion} />
        {postit && (
          <Boton
            texto={confirmando ? 'Sí, borrar' : 'Borrar'}
            fondo={color.orange}
            style={estilo.opcion}
            onPress={() => {
              if (!confirmando) return setConfirmando(true);
              onBorrar();
              onCerrar();
            }}
          />
        )}
      </View>
    </Ventana>
  );
}

const estilo = StyleSheet.create({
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
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontFamily: letra.rotulador, fontSize: 22, color: color.royal },
  fila: { flexDirection: 'row', gap: 10 },
  opcion: { flex: 1, paddingHorizontal: 4 },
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
  aviso: { fontFamily: letra.fuerte, fontSize: 13, color: '#a3173f' },
  texto: { fontFamily: letra.texto, fontSize: 15, color: color.ink },
  enlace: {
    fontFamily: letra.texto,
    fontSize: 14,
    color: color.ink,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
