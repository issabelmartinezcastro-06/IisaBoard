// Conexión con GitHub para pintar tus commits en Stats. Se conecta una vez desde el ordenador
// (en el móvil Firebase no puede abrir esa ventana) y el móvil usa la misma conexión.
import { GithubAuthProvider, linkWithPopup, reauthenticateWithPopup, unlink } from 'firebase/auth';
import { deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { nube, sesion } from './firebase';
import { t } from './idioma';

export type Repositorio = { nombre: string; privado: boolean };

export type Github = {
  usuario?: string; // sin él, no hay cuenta conectada
  porDia?: Record<string, number>; // contribuciones por día, del último año
  fallo?: boolean; // conectada, pero no se han podido leer
  repositorios: () => Promise<Repositorio[]>; // los tuyos, para elegir el de cada carpeta
  commitsDe: (repo: string) => Promise<Record<string, number>>; // tus commits de ese repositorio, por día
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

const REPOSITORIOS = `{ viewer { repositories(first: 100, orderBy: { field: PUSHED_AT, direction: DESC },
  ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER]) { nodes { nameWithOwner isPrivate } } } }`;

async function listarRepositorios(token: string): Promise<Repositorio[]> {
  const respuesta = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}` },
    body: JSON.stringify({ query: REPOSITORIOS }),
  });
  if (!respuesta.ok) throw new Error(`GitHub ${respuesta.status}`);
  const { data } = await respuesta.json();
  return data.viewer.repositories.nodes.map((r: { nameWithOwner: string; isPrivate: boolean }) => ({ nombre: r.nameWithOwner, privado: r.isPrivate }));
}

// Tus commits del último año en un repositorio, contados por día (el mismo formato que el calendario de Stats).
async function commitsDeRepo(token: string, usuario: string, repo: string) {
  const dias: Record<string, number> = {};
  const desde = new Date();
  desde.setFullYear(desde.getFullYear() - 1);
  for (let pagina = 1; pagina <= 10; pagina++) {
    const respuesta = await fetch(
      `https://api.github.com/repos/${repo}/commits?author=${encodeURIComponent(usuario)}&since=${desde.toISOString()}&per_page=100&page=${pagina}`,
      { headers: { Authorization: `bearer ${token}`, Accept: 'application/vnd.github+json' } },
    );
    if (!respuesta.ok) throw new Error(`GitHub ${respuesta.status}`);
    const commits: { commit: { author: { date: string } } }[] = await respuesta.json();
    for (const { commit } of commits) {
      const dia = new Date(commit.author.date);
      const clave = `${dia.getFullYear()}-${dia.getMonth()}-${dia.getDate()}`;
      dias[clave] = (dias[clave] ?? 0) + 1;
    }
    if (commits.length < 100) break;
  }
  return dias;
}

async function conectar() {
  const usuario = sesion.currentUser;
  if (!usuario) return;
  const github = new GithubAuthProvider();
  github.addScope('read:user');
  github.addScope('repo'); // para ver tus repositorios, también los privados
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

  const usuario = conexion?.usuario;
  const repositorios = async () => {
    if (!token) return [];
    return listarRepositorios(token);
  };
  const commitsDe = async (repo: string) => {
    if (!token || !usuario) return {};
    return commitsDeRepo(token, usuario, repo);
  };

  return { usuario, porDia, fallo, repositorios, commitsDe, conectar, desconectar };
}

// Tus commits de la carpeta, del repositorio que tenga conectado.
export function useCommitsRepo(github: Github, repo?: string) {
  const [porDia, setPorDia] = useState<Record<string, number>>();
  const [fallo, setFallo] = useState(false);
  const pedir = useRef(github.commitsDe);
  pedir.current = github.commitsDe;

  useEffect(() => {
    setPorDia(undefined);
    setFallo(false);
    if (!repo || !github.usuario) return;
    let vigente = true;
    pedir
      .current(repo)
      .then((dias) => vigente && setPorDia(dias))
      .catch((error) => {
        console.error('No se pudieron leer los commits del repositorio', error);
        if (vigente) setFallo(true);
      });
    return () => {
      vigente = false;
    };
  }, [repo, github.usuario]);

  return { porDia, fallo };
}
