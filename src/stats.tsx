// Stats: en el móvil, el calendario del mes; en el ordenador, la gráfica de completadas. Debajo, las tareas hechas.
import { t } from './idioma';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Postit } from './datos';
import { Boton, Decoracion, NotaHecha, Titulo } from './piezas';
import { color, letra, nivelesStats } from './tema';
import { LETRA_GRANDE, Text, useEscalaLetra } from './texto';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'] as const;
const SEMANAS = 14; // columnas de la gráfica
// Las filas de la gráfica van como en GitHub: de domingo a sábado, con lunes, miércoles y viernes rotulados.
const DIAS = ['', 'Lun', '', 'Mié', '', 'Vie', ''] as const;

const mesCorto = (fecha: Date) => t(MESES[fecha.getMonth()]).slice(0, 3);
const claveDia = (fecha: Date) => `${fecha.getFullYear()}-${fecha.getMonth()}-${fecha.getDate()}`;
const mismoMes = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const nivel = (cuantas = 0) => nivelesStats[cuantas === 0 ? 0 : cuantas === 1 ? 1 : cuantas < 4 ? 2 : 3];
// Para el calendario del mes: en la semana española el lunes es el primer día.
const diaSemana = (fecha: Date) => (fecha.getDay() + 6) % 7;

export function Stats({
  postits,
  ordenador,
  commits,
  fallo,
  repo,
  onRepo,
}: {
  postits: Postit[];
  ordenador: boolean;
  commits?: Record<string, number>; // de GitHub; sin ellos se cuentan las tareas completadas
  fallo?: boolean;
  repo?: string; // en las Stats de una carpeta: su repositorio de GitHub
  onRepo?: () => void; // si está, sale el botón para elegirlo
}) {
  const hoy = new Date();
  const grande = useEscalaLetra() > LETRA_GRANDE; // con letra grande, las tareas completadas van de dos en dos
  const [atras, setAtras] = useState(0); // meses hacia atrás en el calendario
  const mes = new Date(hoy.getFullYear(), hoy.getMonth() - atras, 1);

  const hechas = postits.filter((p) => p.estado === 'hecho').sort((a, b) => (b.completado ?? 0) - (a.completado ?? 0));
  const porDia: Record<string, number> = {};
  for (const p of hechas) {
    if (!p.completado) continue;
    const clave = claveDia(new Date(p.completado));
    porDia[clave] = (porDia[clave] ?? 0) + 1;
  }
  const actividad = commits ?? porDia;
  // En el móvil, las del mes que se mira. Las que no tienen fecha salen en el mes actual.
  const lista = ordenador
    ? hechas
    : hechas.filter((p) => (p.completado ? mismoMes(new Date(p.completado), mes) : atras === 0));

  return (
    <ScrollView style={estilo.llena} contentContainerStyle={estilo.contenido}>
      <Decoracion />
      <Titulo>{t('STATS')}</Titulo>
      {onRepo && (
        <View style={estilo.repo}>
          <Boton texto={repo ? `GitHub: ${repo}` : t('Conectar con GitHub')} etiqueta={t('Elegir repositorio de GitHub')} fondo={color.mint} onPress={onRepo} />
        </View>
      )}
      {fallo && <Text style={estilo.aviso}>{t('No se han podido leer tus commits.')}</Text>}
      {ordenador ? (
        <Grafica hoy={hoy} porDia={actividad} deGithub={!!commits} />
      ) : (
        <>
          <View style={estilo.mes}>
            <Boton texto="‹" etiqueta={t('Mes anterior')} fondo={color.violet} redondo style={estilo.flecha} onPress={() => setAtras(atras + 1)} />
            <Text style={estilo.rotulo}>{`${t(MESES[mes.getMonth()])} ${mes.getFullYear()}`}</Text>
            <Boton
              texto="›"
              etiqueta={t('Mes siguiente')}
              fondo={color.violet}
              redondo
              style={estilo.flecha}
              onPress={() => setAtras(Math.max(0, atras - 1))}
            />
          </View>
          <View style={estilo.calendario}>
            {Array.from({ length: diaSemana(mes) }, (_, i) => (
              <View key={`hueco${i}`} style={estilo.casilla} />
            ))}
            {Array.from({ length: new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate() }, (_, i) => {
              const cuantas = actividad[claveDia(new Date(mes.getFullYear(), mes.getMonth(), i + 1))] ?? 0;
              return (
                <View key={i} style={estilo.casilla} accessibilityLabel={t(commits ? 'Día {dia}, {n} commits' : 'Día {dia}, {n} completadas', { dia: i + 1, n: cuantas })}>
                  <View style={[estilo.dia, { backgroundColor: nivel(cuantas) }]}>
                    <Text style={estilo.numero}>{i + 1}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}
      <Text style={[estilo.rotulo, estilo.seccion]}>{t('Tareas completadas')}</Text>
      <View style={estilo.notas}>
        {lista.map((p) => (
          <View key={p.id} style={ordenador ? estilo.cuarto : grande ? estilo.mitad : estilo.tercio}>
            <NotaHecha texto={p.texto} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// Barras de los últimos cuatro meses y, al lado, un cuadrito por día.
function Grafica({ hoy, porDia, deGithub }: { hoy: Date; porDia: Record<string, number>; deGithub: boolean }) {
  const meses = [3, 2, 1, 0].map((atras) => {
    const mes = new Date(hoy.getFullYear(), hoy.getMonth() - atras, 1);
    const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    let cuantas = 0;
    for (let dia = 1; dia <= dias; dia++) cuantas += porDia[claveDia(new Date(mes.getFullYear(), mes.getMonth(), dia))] ?? 0;
    return { mes, cuantas };
  });
  const maximo = Math.max(1, ...meses.map((m) => m.cuantas));
  // La última columna es la semana actual.
  const domingo = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - hoy.getDay() - (SEMANAS - 1) * 7);
  const semanas = Array.from({ length: SEMANAS }, (_, s) =>
    Array.from({ length: 7 }, (_, d) => new Date(domingo.getFullYear(), domingo.getMonth(), domingo.getDate() + s * 7 + d)),
  );

  return (
    <>
      <Text style={[estilo.rotulo, estilo.seccion]}>{t('Commits')}</Text>
      <View style={estilo.graficas}>
        <View style={estilo.barras}>
          {meses.map(({ mes, cuantas }) => (
            <View key={mes.getMonth()} style={estilo.columnaBarra} accessibilityLabel={t(deGithub ? '{mes}, {n} commits' : '{mes}, {n} completadas', { mes: mesCorto(mes), n: cuantas })}>
              <View style={[estilo.barra, { height: (cuantas / maximo) * 90 }]} />
              <Text style={estilo.leyenda}>{mesCorto(mes)}</Text>
            </View>
          ))}
        </View>
        <View style={estilo.semanas}>
          <View style={estilo.semana}>
            <Text style={[estilo.leyenda, estilo.cabeza]} />
            {DIAS.map((dia, i) => (
              <Text key={i} style={[estilo.leyenda, estilo.nombreDia]}>
                {dia && t(dia)}
              </Text>
            ))}
          </View>
          {semanas.map((semana, s) => (
            <View key={s} style={estilo.semana}>
              <View style={estilo.cabeza}>
                {/* El nombre del mes va sobre la primera semana que lo empieza. */}
                {semana[0].getDate() <= 7 && <Text style={[estilo.leyenda, estilo.nombreMes]}>{mesCorto(semana[0])}</Text>}
              </View>
              {semana.map((dia) => (
                <View
                  key={dia.getDate()}
                  style={[estilo.cuadro, { backgroundColor: nivel(porDia[claveDia(dia)]) }, dia > hoy && estilo.futuro]}
                />
              ))}
            </View>
          ))}
        </View>
      </View>
    </>
  );
}

const estilo = StyleSheet.create({
  llena: { flex: 1 },
  repo: { alignSelf: 'center', width: '100%', maxWidth: 340, paddingHorizontal: 20, marginTop: 12 },
  contenido: { paddingBottom: 30, flexGrow: 1 },
  rotulo: { fontFamily: letra.rotulador, fontSize: 18, color: color.royal },
  seccion: { marginTop: 20, marginBottom: 10, paddingHorizontal: 22 },
  mes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 14, marginBottom: 12 },
  flecha: { width: 34, height: 34 },
  calendario: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, width: '100%', maxWidth: 420, alignSelf: 'center' },
  casilla: { width: `${100 / 7}%`, padding: 2 },
  dia: { height: 28, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  numero: { fontFamily: letra.texto, fontSize: 11, color: color.ink },
  notas: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16 },
  tercio: { width: `${100 / 3}%`, padding: 5 },
  mitad: { width: '50%', padding: 5 },
  cuarto: { width: '25%', padding: 8 },
  graficas: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: 28, paddingHorizontal: 22 },
  barras: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, borderBottomWidth: 2, borderBottomColor: color.ink, paddingHorizontal: 2 },
  columnaBarra: { width: 28, alignItems: 'center' },
  barra: { width: 22, backgroundColor: color.sky },
  semanas: { flexDirection: 'row', gap: 3 },
  semana: { gap: 3 },
  cabeza: { height: 14, width: 12 },
  nombreMes: { position: 'absolute', width: 30 },
  nombreDia: { height: 12, lineHeight: 12, width: 26 },
  aviso: { fontFamily: letra.fuerte, fontSize: 13, color: '#a3173f', textAlign: 'center', marginTop: 8 },
  leyenda: { fontFamily: letra.texto, fontSize: 11, color: color.ink },
  cuadro: { width: 12, height: 12, borderRadius: 2 },
  futuro: { opacity: 0 },
});
