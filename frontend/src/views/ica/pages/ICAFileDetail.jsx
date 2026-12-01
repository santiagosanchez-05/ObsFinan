import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth, ROLES } from '../../../shared/AuthContext';
import RoleGate from '../../../shared/RoleGate';
import {
  ArrowLeft,
  Trash2,
  FileSpreadsheet,
  Search,
  Filter,
  Download,
  BarChart3,
  Users,
  Info,
  CheckCircle2,
  Loader2,
  X,
  ShieldCheck,
} from 'lucide-react';

// Etiqueta corta + texto completo de cada una de las 32 preguntas
const PREGUNTAS = [
  ['q01ContributesFinancially', 'Contribuye económicamente', '¿Usted contribuye económicamente en su hogar y/o participa en la toma de decisiones financieras?'],
  ['q02Age', 'Edad', '¿Qué edad tiene?'],
  ['q03Sex', 'Sexo', '¿Cuál es su sexo?'],
  ['q04EducationLevel', 'Nivel de instrucción', 'Nivel de instrucción más alto alcanzado'],
  ['q05InsurancePurpose', 'Para qué sirve un seguro', '¿Para qué sirve un seguro?'],
  ['q06MandatoryInsuranceActivity', 'Actividad con seguro obligatorio', '¿En cuáles de las siguientes actividades necesita un seguro obligatorio?'],
  ['q07MeaningPolicyholder', "Significado 'tomador'", "¿Conoce el significado del término 'tomador' en un seguro?"],
  ['q08MeaningClaim', "Significado 'siniestro'", "¿Conoce el significado del término 'siniestro'?"],
  ['q09MeaningPremium', "Significado 'prima'", "¿Conoce el significado del término 'prima'?"],
  ['q10MeaningDeductible', "Significado 'franquicia'", "¿Conoce el significado del término 'franquicia'?"],
  ['q11MeaningExclusions', "Significado 'exclusiones'", "¿Conoce el significado del término 'exclusiones'?"],
  ['q12WhoSellsInsurance', 'Quién vende seguros', '¿Quién puede vender un seguro?'],
  ['q13WhoIsHarmedByFraud', 'A quién perjudica el fraude', '¿A quién perjudica más el fraude en el seguro?'],
  ['q14WhereToFileClaim', 'Dónde reclamar', '¿A dónde acudiría en primer lugar si tuviera que hacer una reclamación?'],
  ['q15HowAcquiredKnowledge', 'Cómo adquirió conocimientos', '¿De qué forma ha adquirido sus conocimientos en materia de seguros?'],
  ['q16BestMethodToImprove', 'Método para mejorar conocimientos', '¿Qué método considera más adecuado para mejorar sus conocimientos sobre seguros?'],
  ['q17WhoImprovesEducation', 'Quién mejora la educación', '¿Quién cree usted que se ocupa de mejorar la educación en materia de seguros de la población?'],
  ['q18HowToProtectYourself', 'Cómo protegerse', '¿Qué haría para protegerse y proteger a su familia y patrimonio de un posible riesgo?'],
  ['q19AnnualInsuranceSpend', 'Gasto anual en seguros', '¿Cuál es su gasto anual estimado en seguros?'],
  ['q20RetirementPreparation', 'Preparación para jubilación', '¿Qué está haciendo para preparar su jubilación?'],
  ['q21InsuranceCultureLevel', 'Nivel de cultura aseguradora', '¿Qué nivel de cultura aseguradora considera que tiene?'],
  ['q22HasLifeInsurance', 'Tiene seguro de vida', '¿Actualmente tiene un seguro de vida?'],
  ['q23LifeInsuranceDuration', 'Tiempo con seguro de vida', '¿Cuánto tiempo ha tenido su seguro de vida?'],
  ['q24ReasonAcquired', 'Razón de adquisición', '¿Cuál fue la razón principal por la que decidió adquirir un seguro de vida?'],
  ['q25PolicyReviewFrequency', 'Frecuencia de revisión de póliza', '¿Con qué frecuencia revisa o actualiza su póliza de seguro de vida?'],
  ['q26WouldSwitchProvider', 'Cambiaría de aseguradora', '¿Cambiaría de aseguradora o de plan?'],
  ['q27SatisfactionCurrentPolicy', 'Satisfacción con seguro actual', '¿Qué tan satisfecho está con su seguro de vida actual?'],
  ['q28LikelihoodFuturePurchase', 'Probabilidad de adquirir a futuro', '¿Qué tan probable es que considere adquirir un seguro de vida en el futuro?'],
  ['q29BarriersToPurchase', 'Barreras para contratar', '¿Cuáles son las principales barreras que le impiden contratar un seguro de vida?'],
  ['q30TrustInInsurers', 'Confianza en aseguradoras', '¿En qué medida confía en las aseguradoras en Bolivia?'],
  ['q31IncomePercentageWilling', '% de ingresos dispuesto', '¿Qué porcentaje de sus ingresos estaría dispuesto a destinar mensualmente para contratarlo?'],
  ['q32MostImportantFactor', 'Factor más importante', '¿Qué factor considera más importante al momento de decidir si contratar un seguro de vida?'],
];

function formatearFecha(valor) {
  if (!valor) return '-';

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) return '-';

  return fecha.toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
function textoEvento(evento) {
  if (!evento) return 'Sin evento asignado';
  const fecha = evento.fecha ? formatearFecha(evento.fecha) : null;
  return fecha ? `${evento.nombre} · ${fecha}` : evento.nombre;
}
export default function ICAFileDetail() {
  const { id } = useParams();
  const { token } = useAuth();

  const [archivo, setArchivo] = useState(null);
  const [registros, setRegistros] = useState([]);
  const [puntaje, setPuntaje] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Búsqueda
  const [busqueda, setBusqueda] = useState('');

  // Filtros
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [filtroContribuye, setFiltroContribuye] = useState('');
  const [filtroSexo, setFiltroSexo] = useState('');
  const [filtroEducacion, setFiltroEducacion] = useState('');
  const [filtroSeguroVida, setFiltroSeguroVida] = useState('');

  // Modal y eliminación de archivo
  const [mostrarModalArchivo, setMostrarModalArchivo] = useState(false);
  const [eliminandoArchivo, setEliminandoArchivo] = useState(false);

  // Verificación de archivo
  const [verificandoArchivo, setVerificandoArchivo] = useState(false);

  // Descarga
  const [descargando, setDescargando] = useState(false);

  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 10;

  useEffect(() => {
    let cancelado = false;

    async function cargarDetalle() {
      setCargando(true);
      setError('');

      try {
        const res = await fetch(`/api/ica/registros/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || 'No se pudo cargar el detalle del registro'
          );
        }

        if (!cancelado) {
          setArchivo(data.archivo);
          setRegistros(data.registros || []);
          setPuntaje(data.puntaje ?? null);
          setPaginaActual(1);
        }
      } catch (err) {
        if (!cancelado) {
          setError(
            err.message || 'Error de conexión con el servidor'
          );
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    cargarDetalle();

    return () => {
      cancelado = true;
    };
  }, [id, token]);

  // Buscar y filtrar registros
  const registrosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return registros.filter((registro) => {
      // Búsqueda libre en las 32 respuestas
      if (texto) {
        const coincide = PREGUNTAS.some(([campo]) => {
          const valor = registro[campo];

          if (valor === null || valor === undefined) {
            return false;
          }

          return String(valor).toLowerCase().includes(texto);
        });

        if (!coincide) {
          return false;
        }
      }

      // Contribución económica
      if (
        filtroContribuye &&
        String(registro.q01ContributesFinancially) !== filtroContribuye
      ) {
        return false;
      }

      // Sexo
      if (
        filtroSexo &&
        String(registro.q03Sex) !== filtroSexo
      ) {
        return false;
      }

      // Nivel de instrucción
      if (
        filtroEducacion &&
        String(registro.q04EducationLevel) !== filtroEducacion
      ) {
        return false;
      }

      // Seguro de vida
      if (
        filtroSeguroVida &&
        String(registro.q22HasLifeInsurance) !== filtroSeguroVida
      ) {
        return false;
      }

      return true;
    });
  }, [
    registros,
    busqueda,
    filtroContribuye,
    filtroSexo,
    filtroEducacion,
    filtroSeguroVida,
  ]);

  // Volver a la primera página cuando cambia búsqueda o filtros
  useEffect(() => {
    setPaginaActual(1);
  }, [
    busqueda,
    filtroContribuye,
    filtroSexo,
    filtroEducacion,
    filtroSeguroVida,
  ]);

  const totalPaginas = Math.ceil(
    registrosFiltrados.length / registrosPorPagina
  );

  const indiceInicio =
    (paginaActual - 1) * registrosPorPagina;

  const indiceFin =
    indiceInicio + registrosPorPagina;

  const registrosPagina = registrosFiltrados.slice(
    indiceInicio,
    indiceFin
  );

  const hayFiltrosActivos =
    filtroContribuye ||
    filtroSexo ||
    filtroEducacion ||
    filtroSeguroVida;

  function limpiarFiltros() {
    setFiltroContribuye('');
    setFiltroSexo('');
    setFiltroEducacion('');
    setFiltroSeguroVida('');
  }

  // Descargar el registro individual (se genera al vuelo en el backend).
  async function descargarArchivo(formatoDescarga = 'xlsx') {
    if (!archivo) return;

    setDescargando(true);
    setError('');

    try {
      const res = await fetch(`/api/ica/${id}/download?formato=${formatoDescarga}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        let mensaje = 'No se pudo descargar el registro';
        try {
          const data = await res.json();
          if (data.error) mensaje = data.error;
        } catch {
          // La respuesta no era JSON.
        }
        throw new Error(mensaje);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      const disposicion = res.headers.get('Content-Disposition') || '';
      const coincidencia = disposicion.match(/filename="(.+)"/);
      enlace.download = coincidencia ? coincidencia[1] : `registro_individual.${formatoDescarga}`;
      enlace.href = url;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'No se pudo descargar el registro');
    } finally {
      setDescargando(false);
    }
  }
  // Verificar archivo
  async function verificarArchivo() {
    if (!archivo) return;

    setVerificandoArchivo(true);
    setError('');

    try {
      const res = await fetch(`/api/ica/registros/${id}/verify`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || 'No se pudo verificar el registro'
        );
      }

      setArchivo((actual) => ({
        ...actual,
        estado: 'Verificado',
      }));
    } catch (err) {
      setError(
        err.message || 'No se pudo verificar el registro'
      );
    } finally {
      setVerificandoArchivo(false);
    }
  }

  // Elimina el registro individual (baja lógica).
  async function confirmarEliminacionArchivo() {
    if (!archivo) return;

    setEliminandoArchivo(true);
    setError('');

    const ruta = `/api/ica/${id}`;

    try {
      const res = await fetch(ruta, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || 'No se pudo eliminar el registro'
        );
      }

      window.location.href = '/ica/historial';
    } catch (err) {
      setError(
        err.message || 'No se pudo eliminar el registro'
      );
      setEliminandoArchivo(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-surface px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">

        {/* Breadcrumb */}
        <Link
          to="/ica/historial"
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
        >
          <ArrowLeft size={13} />
          Volver al Historial
        </Link>

        {/* Encabezado */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
            Detalle del registro
          </h1>

          <div className="flex items-center gap-2">

            {/* Eliminar archivo */}
            <button
              onClick={() => setMostrarModalArchivo(true)}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-brand-line bg-brand-soft px-4 py-2 text-xs font-semibold text-brand transition hover:bg-brand-soft sm:self-auto"
            >
              <Trash2 size={14} />
              Eliminar registro
            </button>

          </div>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 dark:bg-red-950/40 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        {cargando ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-line bg-card p-10 text-sm text-muted shadow-sm">
            <Loader2 size={16} className="animate-spin" />
            Cargando detalle del registro...
          </div>
        ) : archivo ? (
          <>
            {/* Tarjeta de metadatos */}
            <section className="mb-5 rounded-xl border border-line bg-card p-4 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#e5f5ea] dark:bg-white/10 text-[#2f9e58]">
                    <FileSpreadsheet size={20} />
                  </span>

                  <div>
                    <p className="text-sm font-bold text-ink">
                      {archivo.nombre}
                    </p>

                    <p className="mt-0.5 text-xs text-muted">
                      {archivo.comunidad} · {archivo.periodo}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 lg:border-l lg:border-line lg:pl-6">
                  <MetaItem
                    label="Comuna"
                    value={archivo.comunidad}
                  />
                  <MetaItem label="Evento" value={textoEvento(archivo.evento)} />
                  <MetaItem
                    label="Fecha de carga"
                    value={formatearFecha(archivo.fechaCarga)}
                  />

                  <MetaItem
                    label="Subido por"
                    value={archivo.subidoPor}
                  />

                  <MetaItem
                    label="Total registros"
                    value={`${archivo.totalRegistros} registros`}
                  />
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${archivo.estado === 'Verificado'
                    ? 'bg-[#eaf6ef] dark:bg-white/10 text-[#2f9e58]'
                    : archivo.estado === 'Rechazado'
                      ? 'bg-[#fdeaea] dark:bg-white/10 text-[#dc2626]'
                      : 'bg-[#fbf1de] dark:bg-white/10 text-[#b7891e]'
                    }`}
                >
                  <CheckCircle2 size={11} />
                  {archivo.estado}
                </span>
              </div>
            </section>

            {/* Tabla */}
            <section className="overflow-hidden rounded-xl border border-line bg-card shadow-sm">

              {/* Barra superior */}
              <div className="border-b border-line px-4 py-4">

                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

                  <h2 className="text-sm font-bold text-ink">
                    Respuestas de la encuesta
                  </h2>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">

                    {/* Búsqueda */}
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                      />

                      <input
                        type="text"
                        value={busqueda}
                        onChange={(e) =>
                          setBusqueda(e.target.value)
                        }
                        placeholder="Buscar en las respuestas..."
                        className="w-full rounded-lg border border-line bg-card py-2 pl-9 pr-8 text-xs text-ink-2 outline-none transition placeholder:text-muted focus:border-brand sm:w-[260px]"
                      />

                      {busqueda && (
                        <button
                          onClick={() => setBusqueda('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-brand"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>

                    {/* Filtros */}
                    <button
                      onClick={() =>
                        setMostrarFiltros(!mostrarFiltros)
                      }
                      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${mostrarFiltros || hayFiltrosActivos
                        ? 'border-brand-line bg-brand-soft text-brand'
                        : 'border-line bg-card text-ink-2 hover:bg-subtle'
                        }`}
                    >
                      <Filter size={14} />
                      Filtros

                      {hayFiltrosActivos && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[9px] text-white">
                          4
                        </span>
                      )}
                    </button>

                    {/* Descargar */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => descargarArchivo('xlsx')}
                        disabled={descargando}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-xs font-semibold text-ink-2 transition hover:bg-subtle hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {descargando ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} Excel
                      </button>
                      <button
                        onClick={() => descargarArchivo('json')}
                        disabled={descargando}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-xs font-semibold text-ink-2 transition hover:bg-subtle hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {descargando ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} JSON
                      </button>
                    </div>

                  </div>
                </div>

                {/* Panel de filtros */}
                {mostrarFiltros && (
                  <div className="mt-4 rounded-lg border border-line bg-subtle p-4">

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                      <FiltroSelect
                        label="Contribución económica"
                        value={filtroContribuye}
                        onChange={setFiltroContribuye}
                        opciones={[
                          ['Sí', 'Sí'],
                          ['No', 'No'],
                        ]}
                      />

                      <FiltroSelect
                        label="Sexo"
                        value={filtroSexo}
                        onChange={setFiltroSexo}
                        opciones={[
                          ['Mujer', 'Mujer'],
                          ['Hombre', 'Hombre'],
                        ]}
                      />

                      <FiltroSelect
                        label="Nivel de instrucción"
                        value={filtroEducacion}
                        onChange={setFiltroEducacion}
                        opciones={[
                          ['Bachiller', 'Bachiller'],
                          ['Técnico', 'Técnico'],
                          ['Universidad', 'Universidad'],
                          ['Postgrado', 'Postgrado'],
                        ]}
                      />

                      <FiltroSelect
                        label="¿Tiene seguro de vida?"
                        value={filtroSeguroVida}
                        onChange={setFiltroSeguroVida}
                        opciones={[
                          ['Sí', 'Sí'],
                          ['No', 'No'],
                        ]}
                      />

                    </div>

                    {hayFiltrosActivos && (
                      <div className="mt-3 flex justify-end">
                        <button
                          onClick={limpiarFiltros}
                          className="text-[11px] font-semibold text-brand hover:underline"
                        >
                          Limpiar filtros
                        </button>
                      </div>
                    )}

                  </div>
                )}

                {/* Resultado */}
                {(busqueda || hayFiltrosActivos) && (
                  <p className="mt-3 text-[10px] text-muted">
                    Mostrando {registrosFiltrados.length} de{' '}
                    {registros.length} registros
                  </p>
                )}

              </div>

              {/* Tabla */}
              <div className="overflow-x-auto">
                <table
                  className="w-full text-left text-xs"
                  style={{
                    minWidth: `${220 + PREGUNTAS.length * 160}px`,
                  }}
                >
                  <thead className="bg-subtle text-[9px] font-bold uppercase tracking-wider text-muted">
                    <tr>

                      <th className="sticky left-0 z-20 w-[55px] min-w-[55px] bg-subtle px-4 py-3">
                        #
                      </th>

                      {PREGUNTAS.map(
                        ([campo, corto, completo]) => (
                          <th
                            key={campo}
                            title={completo}
                            className="whitespace-nowrap px-4 py-3"
                          >
                            {corto}
                          </th>
                        )
                      )}

                    </tr>
                  </thead>

                  <tbody>
                    {registrosFiltrados.length === 0 ? (
                      <tr>
                        <td
                          colSpan={PREGUNTAS.length + 1}
                          className="px-4 py-8 text-left text-muted"
                        >
                          <span className="sticky left-4 inline-block max-w-[70vw]">No se encontraron entrevistas con los criterios seleccionados.</span>
                        </td>
                      </tr>
                    ) : (
                      registrosPagina.map((r, index) => (
                        <tr
                          key={r.id}
                          className="border-t border-line text-ink-2 hover:bg-brand-soft"
                        >

                          <td className="sticky left-0 z-10 bg-card px-4 py-3 font-semibold text-ink">
                            {indiceInicio + index + 1}
                          </td>

                          {PREGUNTAS.map(([campo]) => (
                            <td
                              key={campo}
                              className="whitespace-nowrap px-4 py-3"
                            >
                              {r[campo] || '—'}
                            </td>
                          ))}

                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paginación */}
              <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">

                <span>
                  Mostrando{' '}
                  {registrosFiltrados.length === 0
                    ? 0
                    : indiceInicio + 1}
                  -
                  {Math.min(
                    indiceFin,
                    registrosFiltrados.length
                  )}{' '}
                  de {registrosFiltrados.length} registros
                </span>

                {totalPaginas > 1 && (
                  <div className="flex items-center gap-1.5">

                    <button
                      onClick={() =>
                        setPaginaActual(paginaActual - 1)
                      }
                      disabled={paginaActual === 1}
                      className="rounded border border-line px-3 py-1.5 font-semibold text-ink-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Anterior
                    </button>

                    {Array.from(
                      { length: totalPaginas },
                      (_, index) => index + 1
                    ).map((pagina) => (
                      <button
                        key={pagina}
                        onClick={() =>
                          setPaginaActual(pagina)
                        }
                        className={`rounded px-3 py-1.5 font-semibold ${paginaActual === pagina
                          ? 'bg-maroon text-white'
                          : 'border border-line text-ink-2 hover:bg-subtle'
                          }`}
                      >
                        {pagina}
                      </button>
                    ))}

                    <button
                      onClick={() =>
                        setPaginaActual(paginaActual + 1)
                      }
                      disabled={
                        paginaActual === totalPaginas
                      }
                      className="rounded border border-line px-3 py-1.5 font-semibold text-ink-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Siguiente
                    </button>

                  </div>
                )}

              </div>
            </section>

            {/* Resumen */}
            <section className="mt-5 grid gap-3 lg:grid-cols-3">

              <SummaryCard
                icon={<BarChart3 size={16} />}
                iconClass="bg-[#eaf1fb] dark:bg-white/10 text-[#2f6fb0]"
                label="ICA de esta encuesta"
                value={puntaje?.ica != null ? puntaje.ica.toFixed(1) : '—'}
                suffix="pts"
                description="Calculado con la metodología del ICA (4 dimensiones ponderadas)."
              />

              <SummaryCard
                icon={<Users size={16} />}
                iconClass="bg-[#f6ecfb] dark:bg-white/10 text-[#a34fc4]"
                label="Dimensiones"
                value={
                  puntaje
                    ? `${puntaje.conocimiento ?? '—'} · ${puntaje.educacion ?? '—'} · ${puntaje.prevision ?? '—'} · ${puntaje.uso ?? '—'}`
                    : '—'
                }
                description="Conocimiento · Educación · Previsión · Uso y confianza (0 a 100)."
              />

              <article className="flex items-start gap-3 rounded-xl border border-line bg-card p-4 shadow-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fbf1de] dark:bg-white/10 text-[#b7891e]">
                  <Info size={16} />
                </span>

                <div>
                  <p className="text-xs font-bold text-ink">
                    Vista de revisión
                  </p>

                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    Las encuestas aprobadas cuentan en los tableros del ICA. Si eliminas este registro, se recalcula el ICA de su comuna y trimestre.
                  </p>
                </div>
              </article>

            </section>
          </>
        ) : null}
      </div>

      {/* Modal: eliminar archivo */}
      {mostrarModalArchivo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-card p-5 shadow-xl">

            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Trash2 size={17} />
              </span>

              <div>
                <h3 className="text-sm font-bold text-ink">
                  Eliminar registro
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Se eliminará este registro individual. Esta acción hará que deje de contar para los datos del ICA.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() =>
                  setMostrarModalArchivo(false)
                }
                disabled={eliminandoArchivo}
                className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-2 hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                onClick={confirmarEliminacionArchivo}
                disabled={eliminandoArchivo}
                className="inline-flex items-center gap-2 rounded-lg bg-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-maroon-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {eliminandoArchivo ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Trash2 size={13} />
                )}
                Eliminar registro
              </button>
            </div>

          </div>
        </div>
      )}

    </main>
  );
}

function FiltroSelect({
  label,
  value,
  onChange,
  opciones,
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-muted">
        {label}
      </span>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-line bg-card px-3 py-2 text-xs text-ink-2 outline-none focus:border-brand"
      >
        <option value="">Todos</option>

        {opciones.map(([valor, etiqueta]) => (
          <option key={valor} value={valor}>
            {etiqueta}
          </option>
        ))}
      </select>
    </label>
  );
}

function MetaItem({ label, value }) {
  return (
    <div>
      <span className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-muted">
        {label}
      </span>

      <p className="text-xs font-semibold text-ink-2">
        {value}
      </p>
    </div>
  );
}

function SummaryCard({
  icon,
  iconClass,
  label,
  value,
  suffix,
  description,
}) {
  return (
    <article className="rounded-xl border border-line bg-card p-4 shadow-sm">

      <div className="mb-2 flex items-center gap-2">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconClass}`}
        >
          {icon}
        </span>

        <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
          {label}
        </p>
      </div>

      <p className="text-2xl font-bold text-brand">
        {value}{' '}
        <span className="text-sm font-semibold text-ink">
          {suffix}
        </span>
      </p>

      <p className="mt-2 text-[11px] text-muted">
        {description}
      </p>

    </article>
  );
}