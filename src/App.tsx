import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Monitor,
  Moon,
  RefreshCw,
  Search,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import { AlertsPanel } from '@/components/sentinel/AlertsPanel';
import { FileSystemSection } from '@/components/sentinel/FileSystemSection';
import { MemorySection } from '@/components/sentinel/MemorySection';
import { ProcessesSection } from '@/components/sentinel/ProcessesSection';
import { SchedulerSection } from '@/components/sentinel/SchedulerSection';
import {
  Sidebar,
  type NavSection,
  type ThemeMode,
} from '@/components/sentinel/Sidebar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TooltipProvider } from '@/components/ui/tooltip';
import { sentinelApi } from '@/lib/api';
import type {
  AlertasResponse,
  AlgoritmoMemoria,
  ArchivosResponse,
  EstadoProceso,
  MemoriaResponse,
  PlanificacionResponse,
  ProcesosResponse,
  TipoAnomalia,
} from '@/types/sentinel';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('procesos');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = window.localStorage.getItem('aria-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('aria-theme', theme);
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) {
      favicon.href = theme === 'dark' ? '/aria-logo.png' : '/aria-logo-light.png';
    }
  }, [theme]);

  const [procesos, setProcesos] = useState<ProcesosResponse | null>(null);
  const [memoria, setMemoria] = useState<MemoriaResponse | null>(null);
  const [archivos, setArchivos] = useState<ArchivosResponse | null>(null);
  const [alertas, setAlertas] = useState<AlertasResponse | null>(null);
  const [planificacion, setPlanificacion] = useState<PlanificacionResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(
    null
  );

  const cargarTodo = useCallback(async (silencioso = false) => {
    if (!silencioso) setLoading(true);
    try {
      const [procRes, memRes, fsRes, alertRes, planRes] = await Promise.all([
        sentinelApi.getProcesos(),
        sentinelApi.getMemoria(),
        sentinelApi.getArchivos(),
        sentinelApi.getAlertas(),
        sentinelApi.getUltimaPlanificacion(),
      ]);
      setProcesos(procRes);
      setMemoria(memRes);
      setArchivos(fsRes);
      setAlertas(alertRes);
      if (planRes.ultima_planificacion) {
        setPlanificacion(planRes.ultima_planificacion);
      }
    } catch (err) {
      setStatusMsg({
        tipo: 'error',
        texto:
          err instanceof Error
            ? `Error de conexión: ${err.message}`
            : 'No se pudo conectar con la API.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      cargarTodo(true);
    }, 5000);
    return () => window.clearInterval(id);
  }, [autoRefresh, cargarTodo]);

  const ejecutarAccion = async (
    fn: () => Promise<string | void>,
    limpiarPlanificacion = false
  ) => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const mensaje = await fn();
      if (limpiarPlanificacion) setPlanificacion(null);
      await cargarTodo(true);
      if (mensaje) {
        setStatusMsg({ tipo: 'ok', texto: mensaje });
      }
    } catch (err) {
      setStatusMsg({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'Error al ejecutar la acción.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCrearProceso = (payload: {
    pid?: number;
    nombre?: string;
    prioridad: number;
    tiempo_rafaga: number;
    tiempo_llegada: number;
    memoria_bloques: number;
    estado: EstadoProceso;
    algoritmo_memoria: AlgoritmoMemoria;
  }) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.crearProceso(payload);
      return r.advertencia ? `${r.mensaje} (${r.advertencia})` : r.mensaje;
    });

  const handleCambiarEstado = (
    pid: number,
    estado: EstadoProceso,
    segundosBloqueado?: number
  ) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.cambiarEstadoProceso(pid, estado, segundosBloqueado);
      return r.mensaje;
    });

  const handleEliminarProceso = (pid: number) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.eliminarProceso(pid);
      return r.mensaje;
    });

  const handlePlanificar = (algoritmo: 'FCFS' | 'Round Robin', quantum: number) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.ejecutarPlanificacion(algoritmo, quantum);
      setPlanificacion(r);
      return `${r.algoritmo} ejecutado (${r.resultados.length} procesos).`;
    });

  const handleCambiarAlgoritmoMem = (algoritmo: AlgoritmoMemoria) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.cambiarAlgoritmoMemoria(algoritmo);
      return r.mensaje;
    });

  const handleAsignarMemoria = (payload: {
    nombre: string;
    bloques: number;
    algoritmo: AlgoritmoMemoria;
  }) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.asignarMemoria(payload);
      return r.mensaje;
    });

  const handleLiberarMemoria = (pid: number) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.liberarMemoria(pid);
      return r.mensaje;
    });

  const handleCrearArchivo = (nombre: string, bloques: number) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.crearArchivo(nombre, bloques);
      return r.mensaje;
    });

  const handleEliminarArchivo = (id: number) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.eliminarArchivo(id);
      return r.mensaje;
    });

  const handleCorromperArchivo = (id: number, tipo: 'rota' | 'bucle') =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.corromperArchivo(id, tipo);
      return r.mensaje;
    });

  const handleRepararArchivo = (id: number) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.repararArchivo(id);
      return r.mensaje;
    });

  const handleSimularAnomalia = (tipo: TipoAnomalia) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.simularAnomalia(tipo);
      return r.mensaje;
    });

  const handleEnviarCorreo = (payload: { alerta_id?: string; para?: string }) =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.enviarAlertaCorreo(payload);
      return r.mensaje;
    });

  const handleReset = () =>
    ejecutarAccion(async () => {
      const r = await sentinelApi.resetSistema();
      return r.mensaje;
    }, true);

  const alertCount = alertas?.total ?? 0;

  return (
    <TooltipProvider>
      <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground">
        {/* Barra superior estilo Administrador de tareas */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-sidebar px-4">
          <div className="flex items-center gap-2.5">
            <Monitor className="size-4 text-primary" />
            <span className="text-sm font-semibold tracking-tight">aria</span>
          </div>

          {/* Buscador central */}
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre o PID"
              className="h-8 bg-background pl-8 pr-7 text-xs border-border/80"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {alertCount > 0 && (
              <Button
                size="sm"
                variant="destructive"
                className="h-7 px-2.5 text-xs"
                onClick={() => setActiveSection('alertas')}
              >
                <ShieldAlert className="size-3.5" />
                {alertCount} alerta{alertCount === 1 ? '' : 's'}
              </Button>
            )}
            <Button
              size="sm"
              variant={autoRefresh ? 'secondary' : 'ghost'}
              className="h-7 px-2.5 text-xs"
              onClick={() => setAutoRefresh((v) => !v)}
            >
              <Activity
                className={
                  autoRefresh
                    ? 'size-3.5 text-emerald-600 dark:text-emerald-400'
                    : 'size-3.5'
                }
              />
              {autoRefresh ? '5s' : 'Off'}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-7"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              aria-label="Cambiar tema"
            >
              {theme === 'dark' ? (
                <Sun className="size-3.5" />
              ) : (
                <Moon className="size-3.5" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-7"
              disabled={loading || busy}
              onClick={() => cargarTodo()}
              title="Actualizar"
            >
              <RefreshCw className={loading ? 'size-3.5 animate-spin' : 'size-3.5'} />
            </Button>
          </div>
        </header>

        {/* Cuerpo: Sidebar izquierdo + Panel principal */}
        <div className="flex min-h-0 flex-1">
          <Sidebar
            active={activeSection}
            collapsed={sidebarCollapsed}
            theme={theme}
            alertCount={alertCount}
            processCount={procesos?.total ?? 0}
            busy={busy}
            onSelect={setActiveSection}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            onReset={handleReset}
          />

          <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6">
            <div className="mx-auto max-w-6xl space-y-4">
              {/* Barra compacta de métricas */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setActiveSection('procesos')}
                  className="rounded-lg border border-border bg-card p-3 text-left transition-colors hover:bg-accent/50 cursor-pointer"
                >
                  <div className="text-xs text-muted-foreground">Procesos</div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-xl font-semibold">
                      {procesos?.total ?? 0}
                    </span>
                    {(procesos?.sospechosos ?? 0) > 0 && (
                      <span className="text-xs font-medium text-red-600 dark:text-red-400">
                        {procesos?.sospechosos} sosp.
                      </span>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('memoria')}
                  className="rounded-lg border border-border bg-card p-3 text-left transition-colors hover:bg-accent/50 cursor-pointer"
                >
                  <div className="text-xs text-muted-foreground">Memoria</div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-xl font-semibold">
                      {memoria ? `${memoria.porcentaje_uso}%` : '—'}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {memoria ? `${memoria.mb_ocupados}/${memoria.total_mb} MB` : ''}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('archivos')}
                  className="rounded-lg border border-border bg-card p-3 text-left transition-colors hover:bg-accent/50 cursor-pointer"
                >
                  <div className="text-xs text-muted-foreground">Disco FAT</div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-xl font-semibold">
                      {archivos?.archivos.length ?? 0}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {archivos
                        ? `${archivos.bloques_usados}/${archivos.total_bloques} blq`
                        : ''}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('alertas')}
                  className={`rounded-lg border p-3 text-left transition-colors hover:bg-accent/50 cursor-pointer ${
                    alertCount > 0
                      ? 'border-red-500/50 bg-red-500/5'
                      : 'border-border bg-card'
                  }`}
                >
                  <div className="text-xs text-muted-foreground">Alertas</div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span
                      className={`font-mono text-xl font-semibold ${
                        alertCount > 0 ? 'text-red-400' : ''
                      }`}
                    >
                      {alertCount}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {alertCount > 0 ? 'Activas' : 'OK'}
                    </span>
                  </div>
                </button>
              </div>

              {/* Mensaje de estado */}
              {statusMsg && (
                <Alert variant={statusMsg.tipo === 'error' ? 'destructive' : 'default'}>
                  <AlertDescription className="flex items-center justify-between gap-4">
                    <span>{statusMsg.texto}</span>
                    <button
                      type="button"
                      className="text-xs opacity-75 hover:opacity-100 cursor-pointer"
                      onClick={() => setStatusMsg(null)}
                    >
                      <X className="size-3.5" />
                    </button>
                  </AlertDescription>
                </Alert>
              )}

              {/* Vista activa según sidebar */}
              {activeSection === 'procesos' && (
                <ProcessesSection
                  data={procesos}
                  algoritmoMemoria={memoria?.algoritmo ?? 'primer_ajuste'}
                  searchQuery={searchQuery}
                  busy={busy}
                  onCrearProceso={handleCrearProceso}
                  onCambiarEstado={handleCambiarEstado}
                  onEliminarProceso={handleEliminarProceso}
                />
              )}

              {activeSection === 'planificacion' && (
                <SchedulerSection
                  planificacion={planificacion}
                  busy={busy}
                  onPlanificar={handlePlanificar}
                />
              )}

              {activeSection === 'memoria' && (
                <MemorySection
                  data={memoria}
                  busy={busy}
                  onCambiarAlgoritmo={handleCambiarAlgoritmoMem}
                  onAsignarMemoria={handleAsignarMemoria}
                  onLiberarMemoria={handleLiberarMemoria}
                />
              )}

              {activeSection === 'archivos' && (
                <FileSystemSection
                  data={archivos}
                  searchQuery={searchQuery}
                  busy={busy}
                  onCrearArchivo={handleCrearArchivo}
                  onEliminarArchivo={handleEliminarArchivo}
                  onCorromperArchivo={handleCorromperArchivo}
                  onRepararArchivo={handleRepararArchivo}
                />
              )}

              {activeSection === 'alertas' && (
                <AlertsPanel
                  data={alertas}
                  busy={busy}
                  onSimularAnomalia={handleSimularAnomalia}
                  onEnviarCorreo={handleEnviarCorreo}
                  onReset={handleReset}
                />
              )}

              {activeSection === 'resumen' && (
                <div className="space-y-4">
                  <AlertsPanel
                    data={alertas}
                    busy={busy}
                    onSimularAnomalia={handleSimularAnomalia}
                    onEnviarCorreo={handleEnviarCorreo}
                    onReset={handleReset}
                  />
                  <ProcessesSection
                    data={procesos}
                    algoritmoMemoria={memoria?.algoritmo ?? 'primer_ajuste'}
                    searchQuery={searchQuery}
                    busy={busy}
                    onCrearProceso={handleCrearProceso}
                    onCambiarEstado={handleCambiarEstado}
                    onEliminarProceso={handleEliminarProceso}
                  />
                  <SchedulerSection
                    planificacion={planificacion}
                    busy={busy}
                    onPlanificar={handlePlanificar}
                  />
                  <MemorySection
                    data={memoria}
                    busy={busy}
                    onCambiarAlgoritmo={handleCambiarAlgoritmoMem}
                    onAsignarMemoria={handleAsignarMemoria}
                    onLiberarMemoria={handleLiberarMemoria}
                  />
                  <FileSystemSection
                    data={archivos}
                    searchQuery={searchQuery}
                    busy={busy}
                    onCrearArchivo={handleCrearArchivo}
                    onEliminarArchivo={handleEliminarArchivo}
                    onCorromperArchivo={handleCorromperArchivo}
                    onRepararArchivo={handleRepararArchivo}
                  />
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}

export default App;
