// Pantalla de Logros: tu nivel arriba y, debajo, los retos o lo que has desbloqueado.
import { idiomaActual, t } from './idioma';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { categorias, desbloqueado, NIVEL_MAX, nombreEn, Objeto, objetos, Progreso, retos, TOPE_DIARIO, xpDeNivel } from './logros';
import { fondoPapel, fuentes, glifos, tonosTinta } from './personalizar';
import { Boton, Candado, Decoracion, Titulo } from './piezas';
import { color, letra } from './tema';
import { Text } from './texto';
import { Ventana } from './ventanas';

// Cómo se ve cada cosa en su círculo.
function Muestra({ objeto, tamano = 46 }: { objeto: Objeto; tamano?: number }) {
  const caja = { width: tamano, height: tamano, borderRadius: tamano / 2 };
  switch (objeto.categoria) {
    case 'tinta':
      return <View style={[estilo.circulo, caja, { backgroundColor: tonosTinta[objeto.id] }]} />;
    case 'letra':
      return (
        <View style={[estilo.circulo, caja, { backgroundColor: color.papel }]}>
          <Text style={{ fontFamily: fuentes[objeto.id].familia, fontSize: fuentes[objeto.id].tamano + 4, color: color.ink }}>Aa</Text>
        </View>
      );
    case 'papel':
      return (
        <View style={[estilo.circulo, caja, { backgroundColor: fondoPapel[objeto.id] ?? color.papel }]}>
          <View style={estilo.rayas} />
          <View style={estilo.rayas} />
          <View style={estilo.rayas} />
        </View>
      );
    case 'titulo':
      return (
        <View style={[estilo.circulo, caja, { backgroundColor: color.yellow }]}>
          <Text style={{ fontFamily: letra.rotulador, fontSize: tamano * 0.45, color: color.royal }}>Ab</Text>
        </View>
      );
    case 'pegatina':
      return (
        <View style={[estilo.circulo, caja, { backgroundColor: color.pink }]}>
          <Text style={{ fontSize: tamano * 0.5, color: color.ink }}>{glifos[objeto.id]}</Text>
        </View>
      );
  }
}

export function PantallaLogros({ progreso }: { progreso: Progreso }) {
  const [pestana, setPestana] = useState<'retos' | 'desbloqueado'>('retos');
  const [detalle, setDetalle] = useState<Objeto>();
  const idioma = idiomaActual();
  const { nivel, xp } = progreso;
  const desde = xpDeNivel(nivel);
  const hasta = xpDeNivel(nivel + 1);
  const llenado = nivel >= NIVEL_MAX ? 1 : (xp - desde) / (hasta - desde);

  const hechos = retos.filter((r) => progreso.retos[r.id] !== undefined);
  const enMarcha = retos
    .filter((r) => progreso.retos[r.id] === undefined)
    .sort((a, b) => Math.min(1, b.valor(progreso) / b.meta) - Math.min(1, a.valor(progreso) / a.meta));

  return (
    <ScrollView style={estilo.llena} contentContainerStyle={estilo.contenido}>
      <Decoracion />
      <Titulo>{t('LOGROS')}</Titulo>
      <View style={estilo.medalla} accessibilityLabel={t('Nivel {n}', { n: nivel })}>
        <Text style={estilo.nivelRotulo}>{t('NIVEL')}</Text>
        <Text style={estilo.nivelNumero}>{nivel}</Text>
      </View>
      <View style={estilo.bloque}>
        <View style={estilo.barra}>
          <View style={[estilo.relleno, { width: `${Math.round(llenado * 100)}%` }]} />
        </View>
        <Text style={estilo.centro}>
          {nivel >= NIVEL_MAX
            ? t('¡Nivel máximo!')
            : t('Faltan {n} puntos para el nivel {nivel}', { n: hasta - xp, nivel: nivel + 1 })}
        </Text>
        <Text style={estilo.centro}>{t('Hoy: {n}/{max} tareas con puntos', { n: progreso.hoy.tareas, max: TOPE_DIARIO })}</Text>
      </View>

      <View style={estilo.pestanas}>
        <Boton texto={t('Retos')} fondo={color.pink} marcado={pestana === 'retos'} onPress={() => setPestana('retos')} style={estilo.pestana} />
        <Boton texto={t('Desbloqueado')} fondo={color.sky} marcado={pestana === 'desbloqueado'} onPress={() => setPestana('desbloqueado')} style={estilo.pestana} />
      </View>

      {pestana === 'retos' ? (
        <View style={estilo.bloque}>
          {enMarcha.map((r) => {
            const valor = Math.min(r.meta, r.valor(progreso));
            return (
              <View key={r.id} style={[estilo.reto, { backgroundColor: color.papel }]}>
                <View style={estilo.retoTexto}>
                  <Text style={estilo.nombre}>{nombreEn(r.nombre, idioma, { n: r.meta })}</Text>
                  {r.meta > 1 && (
                    <>
                      <View style={estilo.mini}>
                        <View style={[estilo.relleno, { width: `${(valor / r.meta) * 100}%` }]} />
                      </View>
                      <Text style={estilo.pequeno}>{`${valor}/${r.meta}`}</Text>
                    </>
                  )}
                </View>
                <Text style={estilo.puntos}>{`+${r.xp}`}</Text>
              </View>
            );
          })}
          {hechos.length > 0 && <Text style={estilo.seccion}>{t('Conseguidos')}</Text>}
          {hechos.map((r) => (
            <View key={r.id} style={[estilo.reto, { backgroundColor: color.mint }]}>
              <Text style={[estilo.nombre, estilo.retoTexto]}>{`✓ ${nombreEn(r.nombre, idioma, { n: r.meta })}`}</Text>
              <Text style={estilo.puntos}>{`+${r.xp}`}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={estilo.bloque}>
          {categorias.map((c) => {
            const lista = objetos.filter((o) => o.categoria === c.id);
            const tengo = lista.filter((o) => desbloqueado(o, nivel)).length;
            return (
              <View key={c.id}>
                <Text style={estilo.seccion}>{`${nombreEn(c.nombre, idioma)} · ${t('{n} de {total}', { n: tengo, total: lista.length })}`}</Text>
                <View style={estilo.rejilla}>
                  {lista.map((o) => {
                    const abierto = desbloqueado(o, nivel);
                    return (
                      <Pressable
                        key={o.id}
                        accessibilityRole="button"
                        accessibilityLabel={abierto ? nombreEn(o.nombre, idioma) : t('Bloqueado. Se desbloquea en el nivel {n}', { n: o.nivel })}
                        onPress={() => setDetalle(o)}
                      >
                        {abierto ? (
                          <Muestra objeto={o} />
                        ) : (
                          <View style={[estilo.circulo, estilo.bloqueado]}>
                            <Candado />
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      )}

      {detalle && (
        <Ventana titulo={desbloqueado(detalle, nivel) ? nombreEn(detalle.nombre, idioma) : t('Bloqueado')} onCerrar={() => setDetalle(undefined)}>
          {desbloqueado(detalle, nivel) ? (
            <>
              <View style={estilo.centrado}>
                <Muestra objeto={detalle} tamano={72} />
              </View>
              <Text style={estilo.centro}>{t('Ya lo tienes. Lo eliges al crear una nota o al editar una carpeta.')}</Text>
            </>
          ) : (
            <>
              <View style={estilo.centrado}>
                <View style={[estilo.circulo, estilo.bloqueado, { width: 72, height: 72, borderRadius: 36 }]}>
                  <Candado tamano={26} />
                </View>
              </View>
              <Text style={estilo.centro}>{t('Se desbloquea en el nivel {n}.', { n: detalle.nivel })}</Text>
              <Text style={estilo.pequeno}>{t('Pronto podrás desbloquearlo viendo 3 anuncios o comprándolo.')}</Text>
            </>
          )}
        </Ventana>
      )}
    </ScrollView>
  );
}

const estilo = StyleSheet.create({
  llena: { flex: 1 },
  contenido: { paddingBottom: 40, flexGrow: 1 },
  medalla: {
    alignSelf: 'center',
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 3,
    borderColor: color.ink,
    backgroundColor: color.violet,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    boxShadow: `4px 4px 0px ${color.sombra}`,
  },
  nivelRotulo: { fontFamily: letra.fuerte, fontSize: 11, color: color.ink },
  nivelNumero: { fontFamily: letra.rotulador, fontSize: 40, lineHeight: 46, color: color.ink },
  bloque: { width: '100%', maxWidth: 420, alignSelf: 'center', paddingHorizontal: 20, marginTop: 12, gap: 8 },
  barra: { height: 18, borderWidth: 2, borderColor: color.ink, borderRadius: 99, backgroundColor: color.papel, overflow: 'hidden' },
  mini: { height: 10, borderWidth: 2, borderColor: color.ink, borderRadius: 99, backgroundColor: color.bg, overflow: 'hidden' },
  relleno: { height: '100%', backgroundColor: color.pink },
  centro: { fontFamily: letra.texto, fontSize: 14, color: color.ink, textAlign: 'center' },
  pestanas: { flexDirection: 'row', gap: 10, justifyContent: 'center', marginTop: 16, paddingHorizontal: 20 },
  pestana: { flex: 1, maxWidth: 170 },
  reto: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 2, borderColor: color.ink, borderRadius: 8, padding: 9 },
  retoTexto: { flex: 1, gap: 4 },
  nombre: { fontFamily: letra.texto, fontSize: 14, color: color.ink },
  pequeno: { fontFamily: letra.texto, fontSize: 12, color: color.ink },
  puntos: { fontFamily: letra.fuerte, fontSize: 14, color: color.ink },
  seccion: { fontFamily: letra.rotulador, fontSize: 16, color: color.royal, marginTop: 10, marginBottom: 6 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  circulo: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: color.ink, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  bloqueado: { borderStyle: 'dashed', backgroundColor: color.sombra },
  rayas: { width: '60%', height: 2, backgroundColor: '#8fb3cf', marginVertical: 3 },
  centrado: { alignItems: 'center' },
});
