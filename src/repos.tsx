// Ventana para elegir el repositorio de GitHub de una carpeta, con buscador.
import { t } from './idioma';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Github, Repositorio } from './github';
import { Boton } from './piezas';
import { color, letra } from './tema';
import { Text, TextInput } from './texto';
import { Ventana } from './ventanas';

export function ElegirRepo({
  github,
  actual,
  onElegir,
  onQuitar,
  onCerrar,
}: {
  github: Github;
  actual?: string;
  onElegir: (repo: string) => void;
  onQuitar: () => void;
  onCerrar: () => void;
}) {
  const [lista, setLista] = useState<Repositorio[]>();
  const [fallo, setFallo] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const conectada = !!github.usuario;

  useEffect(() => {
    if (!conectada) return;
    let vigente = true;
    github
      .repositorios()
      .then((repos) => vigente && setLista(repos))
      .catch((error) => {
        console.error('No se pudieron leer los repositorios', error);
        if (vigente) setFallo(true);
      });
    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conectada]);

  const visibles = (lista ?? []).filter((r) => r.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()));

  return (
    <Ventana titulo={t('Repositorio de GitHub')} onCerrar={onCerrar}>
      {!conectada ? (
        <Text style={estilo.texto}>{t('Primero conecta GitHub en Ajustes › GitHub.')}</Text>
      ) : fallo ? (
        <Text style={estilo.aviso}>{t('No se han podido leer tus repositorios. Dale permiso en Ajustes › GitHub.')}</Text>
      ) : !lista ? (
        <Text style={estilo.texto}>{t('Cargando…')}</Text>
      ) : (
        <>
          <TextInput
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder={t('Buscar repositorio')}
            placeholderTextColor="#8a8696"
            autoCapitalize="none"
            autoCorrect={false}
            style={estilo.campo}
          />
          <ScrollView style={estilo.lista} nestedScrollEnabled>
            {visibles.length === 0 && <Text style={estilo.texto}>{t('No hay ningún repositorio con ese nombre.')}</Text>}
            {visibles.map((r) => (
              <Pressable
                key={r.nombre}
                accessibilityRole="button"
                accessibilityState={{ selected: r.nombre === actual }}
                onPress={() => onElegir(r.nombre)}
                style={[estilo.fila, r.nombre === actual && estilo.marcada]}
              >
                <Text numberOfLines={1} style={estilo.nombre}>
                  {r.nombre}
                </Text>
                {r.privado && <Text style={estilo.etiqueta}>{t('privado')}</Text>}
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}
      {!!actual && <Boton texto={t('Quitar repositorio')} fondo={color.orange} onPress={onQuitar} />}
    </Ventana>
  );
}

const estilo = StyleSheet.create({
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
  lista: { maxHeight: 260 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: color.sombra,
  },
  marcada: { backgroundColor: color.mint, borderRadius: 8 },
  nombre: { flex: 1, fontFamily: letra.texto, fontSize: 14, color: color.ink },
  etiqueta: { fontFamily: letra.fuerte, fontSize: 11, color: color.royal },
  texto: { fontFamily: letra.texto, fontSize: 15, color: color.ink },
  aviso: { fontFamily: letra.fuerte, fontSize: 13, color: '#a3173f' },
});
