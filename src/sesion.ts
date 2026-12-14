import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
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

export function useSesion() {
  const [usuario, setUsuario] = useState<User | null>(null);

  useEffect(() => onAuthStateChanged(sesion, setUsuario), []);

  return {
    usuario,
    entrar: (correo: string, clave: string) => signInWithEmailAndPassword(sesion, correo.trim(), clave),
    crearCuenta: async (correo: string, clave: string, nombre: string) => {
      const { user } = await createUserWithEmailAndPassword(sesion, correo.trim(), clave);
      // La cuenta ya existe aunque falle el nombre, así que no se trata como error.
      setDoc(doc(nube, 'usuarios', user.uid), { nombre: nombre.trim() }, { merge: true }).catch((error) =>
        console.error('No se pudo guardar el nombre', error),
      );
    },
    recuperarClave: (correo: string) => sendPasswordResetEmail(sesion, correo.trim()),
    salir: () => signOut(sesion),
  };
}

// Traduce los errores de Firebase a un mensaje que se entienda.
export function mensajeDeError(error: unknown): string {
  const codigo = (error as { code?: string }).code;
  switch (codigo) {
    case 'auth/invalid-email':
      return 'Ese correo no está bien escrito.';
    case 'auth/invalid-credential':
      return 'El correo o la contraseña no son correctos.';
    case 'auth/email-already-in-use':
      return 'Ya hay una cuenta con ese correo.';
    case 'auth/weak-password':
    case 'auth/missing-password':
      return 'La contraseña necesita al menos 6 caracteres.';
    case 'auth/network-request-failed':
      return 'No hay conexión.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera un poco.';
    default:
      return 'No se ha podido entrar. Inténtalo otra vez.';
  }
}
