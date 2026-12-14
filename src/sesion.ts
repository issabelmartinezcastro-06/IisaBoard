import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { useEffect, useState } from 'react';
import { sesion } from './firebase';

export function useSesion() {
  const [usuario, setUsuario] = useState<User | null>(null);

  useEffect(() => onAuthStateChanged(sesion, setUsuario), []);

  return {
    usuario,
    entrar: (correo: string, clave: string) => signInWithEmailAndPassword(sesion, correo.trim(), clave),
    crearCuenta: (correo: string, clave: string) => createUserWithEmailAndPassword(sesion, correo.trim(), clave),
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
