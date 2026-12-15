import { idiomaActual, t } from './idioma';
import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  User,
  verifyPasswordResetCode,
} from 'firebase/auth';
import { collection, deleteDoc, doc, getDocsFromServer, onSnapshot, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { nube, sesion } from './firebase';

export type Perfil = { nombre?: string; foto?: string };

export const guardarPerfil = (uid: string, datos: Perfil) => setDoc(doc(nube, 'usuarios', uid), datos, { merge: true });

// Los datos de tu perfil, al día en todos tus dispositivos.
export function usePerfil(uid?: string) {
  const [perfil, setPerfil] = useState<Perfil>({});

  useEffect(() => {
    if (!uid) return;
    const dejar = onSnapshot(
      doc(nube, 'usuarios', uid),
      (foto) => setPerfil((foto.data() as Perfil) ?? {}),
      (error) => console.error('No se pudo leer el perfil', error),
    );
    return () => {
      dejar();
      setPerfil({});
    };
  }, [uid]);

  return perfil;
}

// Borra los datos y después la cuenta; al revés ya no habría permiso para borrarlos.
async function eliminarCuenta(clave: string) {
  const usuario = sesion.currentUser;
  if (!usuario?.email) return;
  // Firebase solo deja borrar una cuenta si se acaba de entrar.
  await reauthenticateWithCredential(usuario, EmailAuthProvider.credential(usuario.email, clave));
  for (const coleccion of ['carpetas', 'postits', 'apuntes', 'privado']) {
    const { docs } = await getDocsFromServer(collection(nube, 'usuarios', usuario.uid, coleccion));
    await Promise.all(docs.map((d) => deleteDoc(d.ref)));
  }
  await deleteDoc(doc(nube, 'usuarios', usuario.uid));
  await deleteUser(usuario);
}

// Firebase pide haber entrado hace poco, así que se vuelve a comprobar la contraseña actual.
async function cambiarClave(actual: string, nueva: string) {
  const usuario = sesion.currentUser;
  if (!usuario?.email) return;
  await reauthenticateWithCredential(usuario, EmailAuthProvider.credential(usuario.email, actual));
  await updatePassword(usuario, nueva);
}

export function mensajeAlCambiar(error: unknown): string {
  const codigo = (error as { code?: string }).code;
  if (codigo === 'auth/invalid-credential' || codigo === 'auth/wrong-password') return t('La contraseña actual no es correcta.');
  if (['auth/weak-password', 'auth/network-request-failed', 'auth/too-many-requests'].includes(codigo ?? '')) {
    return mensajeDeError(error);
  }
  return t('No se ha podido cambiar. Inténtalo otra vez.');
}

// Contraseña olvidada: Firebase manda un enlace y en la app se pega para sacar su código.
export const recuperacion = {
  enviar: (correo: string) => {
    sesion.languageCode = idiomaActual();
    return sendPasswordResetEmail(sesion, correo.trim());
  },
  comprobar: (codigo: string) => verifyPasswordResetCode(sesion, codigo),
  cambiar: (codigo: string, clave: string) => confirmPasswordReset(sesion, codigo, clave),
};

// El código va dentro del enlace. Algunos correos lo envuelven en otro y llega codificado.
export function codigoDelEnlace(enlace: string): string | undefined {
  let texto = enlace.trim();
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const codigo = /[?&]oobCode=([\w-]+)/.exec(texto)?.[1];
    if (codigo) return codigo;
    try {
      texto = decodeURIComponent(texto);
    } catch {
      return undefined;
    }
  }
}

export function mensajeAlRecuperar(error: unknown): string {
  const codigo = (error as { code?: string }).code;
  if (codigo === 'auth/invalid-action-code' || codigo === 'auth/expired-action-code') {
    return t('Ese enlace ya no vale. Pide otro correo.');
  }
  if (['auth/invalid-email', 'auth/weak-password', 'auth/network-request-failed', 'auth/too-many-requests'].includes(codigo ?? '')) {
    return mensajeDeError(error);
  }
  return t('No se ha podido. Inténtalo otra vez.');
}

export function useSesion() {
  const [usuario, setUsuario] = useState<User | null>(null);

  const [comprobada, setComprobada] = useState(false); // ya se sabe si hay sesión o no

  useEffect(
    () =>
      onAuthStateChanged(sesion, (quien) => {
        setUsuario(quien);
        setComprobada(true);
      }),
    [],
  );

  return {
    usuario,
    comprobada,
    entrar: (correo: string, clave: string) => signInWithEmailAndPassword(sesion, correo.trim(), clave),
    crearCuenta: async (correo: string, clave: string, nombre: string) => {
      const { user } = await createUserWithEmailAndPassword(sesion, correo.trim(), clave);
      // La cuenta ya existe aunque falle el nombre, así que no se trata como error.
      setDoc(doc(nube, 'usuarios', user.uid), { nombre: nombre.trim() }, { merge: true }).catch((error) =>
        console.error('No se pudo guardar el nombre', error),
      );
    },
    salir: () => signOut(sesion),
    eliminarCuenta,
    cambiarClave,
  };
}

export function mensajeAlEliminar(error: unknown): string {
  const codigo = (error as { code?: string }).code;
  if (codigo === 'auth/invalid-credential' || codigo === 'auth/wrong-password') return t('La contraseña no es correcta.');
  if (codigo === 'auth/network-request-failed' || codigo === 'unavailable') return t('No hay conexión.');
  if (codigo === 'auth/too-many-requests') return mensajeDeError(error);
  return t('No se ha podido eliminar. Inténtalo otra vez.');
}

// Traduce los errores de Firebase a un mensaje que se entienda.
export function mensajeDeError(error: unknown): string {
  const codigo = (error as { code?: string }).code;
  switch (codigo) {
    case 'auth/invalid-email':
      return t('Ese correo no está bien escrito.');
    case 'auth/invalid-credential':
      return t('El correo o la contraseña no son correctos.');
    case 'auth/email-already-in-use':
      return t('Ya hay una cuenta con ese correo.');
    case 'auth/weak-password':
    case 'auth/missing-password':
      return t('La contraseña necesita al menos 6 caracteres.');
    case 'auth/network-request-failed':
      return t('No hay conexión.');
    case 'auth/too-many-requests':
      return t('Demasiados intentos. Espera un poco.');
    default:
      return t('No se ha podido entrar. Inténtalo otra vez.');
  }
}
