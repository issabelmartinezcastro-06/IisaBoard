// Conexión con GitHub para pintar tus commits en Stats. Se conecta una vez desde el ordenador
// (en el móvil Firebase no puede abrir esa ventana) y el móvil usa la misma conexión.
import { GithubAuthProvider, linkWithPopup, reauthenticateWithPopup, unlink } from 'firebase/auth';
import { deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { nube, sesion } from './firebase';
import { t } from './idioma';

export type Github = {
  usuario?: string; // sin él, no hay cuenta conectada
  porDia?: Record<string, number>; // contribuciones por día, del último año
  fallo?: boolean; // conectada, pero no se han podido leer
  conectar: () => Promise<void>;
  desconectar: () => Promise<void>;
};

type Conexion = { usuario: string; token: string };

const donde = (uid: string) => doc(nube, 'usuarios', uid, 'privado', 'github');

const CONSULTA = `{ viewer { login contributionsCollection { contributionCalendar {
  weeks { contributionDays { date contributionCount } } } } } }`;

async function preguntar(token: string) {
  const respuesta = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}` },
    body: JSON.stringify({ query: CONSULTA }),
  });
  if (!respuesta.ok) throw new Error(`GitHub ${respuesta.status}`);
  const { data } = await respuesta.json();
  return data.viewer;
}

async function conectar() {
  const usuario = sesion.currentUser;
  if (!usuario) return;
  const github = new GithubAuthProvider();
  github.addScope('read:user');
  // Si ya estaba unida (por ejemplo, desde otro intento), basta con volver a entrar.
  const unida = usuario.providerData.some((p) => p.providerId === github.providerId);
  const resultado = await (unida ? reauthenticateWithPopup : linkWithPopup)(usuario, github);
  const token = GithubAuthProvider.credentialFromResult(resultado)?.accessToken;
  if (!token) throw new Error('GitHub no ha dado acceso');
  const { login } = await preguntar(token);
  await setDoc(donde(usuario.uid), { usuario: login, token });
}

async function desconectar() {
  const usuario = sesion.currentUser;
  if (!usuario) return;
  if (usuario.providerData.some((p) => p.providerId === 'github.com')) await unlink(usuario, 'github.com');
  await deleteDoc(donde(usuario.uid));
}

export function mensajeAlConectar(error: unknown): string {
  const codigo = (error as { code?: string }).code;
  // Cerrar la ventana de GitHub no es un error.
  if (codigo === 'auth/popup-closed-by-user' || codigo === 'auth/cancelled-popup-request') return '';
  if (codigo === 'auth/operation-not-allowed') return t('GitHub todavía no está activado.');
  if (codigo === 'auth/credential-already-in-use') return t('Esa cuenta de GitHub ya está unida a otro usuario.');
  return t('No se ha podido conectar. Inténtalo otra vez.');
}

export function useGithub(uid?: string): Github {
  const [conexion, setConexion] = useState<Conexion>();
  const [porDia, setPorDia] = useState<Record<string, number>>();
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    if (!uid) return;
    const dejar = onSnapshot(
      donde(uid),
      (foto) => setConexion(foto.data() as Conexion | undefined),
      (error) => console.error('No se pudo leer la conexión con GitHub', error),
    );
    return () => {
      dejar();
      setConexion(undefined);
    };
  }, [uid]);

  const token = conexion?.token;
  useEffect(() => {
    setPorDia(undefined);
    setFallo(false);
    if (!token) return;
    let vigente = true;
    preguntar(token)
      .then((viewer) => {
        if (!vigente) return;
        const dias: Record<string, number> = {};
        for (const semana of viewer.contributionsCollection.contributionCalendar.weeks) {
          for (const { date, contributionCount } of semana.contributionDays) {
            const [anio, mes, dia] = date.split('-').map(Number);
            dias[`${anio}-${mes - 1}-${dia}`] = contributionCount;
          }
        }
        setPorDia(dias);
      })
      .catch((error) => {
        console.error('No se pudieron leer los commits', error);
        if (vigente) setFallo(true);
      });
    return () => {
      vigente = false;
    };
  }, [token]);

  return { usuario: conexion?.usuario, porDia, fallo, conectar, desconectar };
}
