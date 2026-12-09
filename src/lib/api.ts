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

// Usa '/api' por defecto (funciona tanto con Vite dev proxy como con Nginx en la VM)
const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data as T;
}

export const sentinelApi = {
  // Procesos
  getProcesos: () => request<ProcesosResponse>('/procesos'),

  crearProceso: (payload: {
    pid?: number;
    nombre?: string;
    prioridad: number;
    tiempo_rafaga: number;
    tiempo_llegada?: number;
    memoria_bloques?: number;
    estado?: EstadoProceso;
    algoritmo_memoria?: AlgoritmoMemoria;
  }) =>
    request<{ mensaje: string; advertencia?: string | null }>('/procesos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  cambiarEstadoProceso: (pid: number, estado: EstadoProceso, segundos_bloqueado?: number) =>
    request<{ mensaje: string }>(`/procesos/${pid}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado, segundos_bloqueado }),
    }),

  eliminarProceso: (pid: number) =>
    request<{ mensaje: string }>(`/procesos/${pid}`, {
      method: 'DELETE',
    }),

  // Planificación
  getUltimaPlanificacion: () =>
    request<{ ultima_planificacion: PlanificacionResponse | null }>('/planificar'),

  ejecutarPlanificacion: (algoritmo: 'FCFS' | 'Round Robin', quantum = 2) =>
    request<PlanificacionResponse>('/planificar', {
      method: 'POST',
      body: JSON.stringify({ algoritmo, quantum }),
    }),

  // Memoria
  getMemoria: () => request<MemoriaResponse>('/memoria'),

  cambiarAlgoritmoMemoria: (algoritmo: AlgoritmoMemoria) =>
    request<{ mensaje: string; memoria: MemoriaResponse }>('/memoria/algoritmo', {
      method: 'PATCH',
      body: JSON.stringify({ algoritmo }),
    }),

  asignarMemoria: (payload: {
    nombre?: string;
    bloques: number;
    algoritmo?: AlgoritmoMemoria;
  }) =>
    request<{ mensaje: string; memoria: MemoriaResponse }>('/memoria/asignar', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  liberarMemoria: (pid: number) =>
    request<{ mensaje: string; memoria: MemoriaResponse }>('/memoria/liberar', {
      method: 'POST',
      body: JSON.stringify({ pid }),
    }),

  // Archivos FAT
  getArchivos: () => request<ArchivosResponse>('/archivos'),

  crearArchivo: (nombre: string, bloques: number) =>
    request<{ mensaje: string; sistema_archivos: ArchivosResponse }>('/archivos', {
      method: 'POST',
      body: JSON.stringify({ nombre, bloques }),
    }),

  eliminarArchivo: (id: number) =>
    request<{ mensaje: string; sistema_archivos: ArchivosResponse }>(`/archivos/${id}`, {
      method: 'DELETE',
    }),

  corromperArchivo: (id: number, tipo: 'rota' | 'bucle') =>
    request<{ mensaje: string; sistema_archivos: ArchivosResponse }>(
      `/archivos/${id}/corromper`,
      {
        method: 'POST',
        body: JSON.stringify({ tipo }),
      }
    ),

  repararArchivo: (id: number) =>
    request<{ mensaje: string; sistema_archivos: ArchivosResponse }>(
      `/archivos/${id}/reparar`,
      {
        method: 'POST',
      }
    ),

  // Alertas y Simulación
  getAlertas: () => request<AlertasResponse>('/alertas'),

  enviarAlertaCorreo: (payload: { alerta_id?: string; para?: string }) =>
    request<{ ok: boolean; id: string | null; para: string; cantidad: number; mensaje: string }>(
      '/alertas/enviar-correo',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  simularAnomalia: (tipo: TipoAnomalia) =>
    request<{ mensaje: string }>('/simular/anomalia', {
      method: 'POST',
      body: JSON.stringify({ tipo }),
    }),

  resetSistema: () =>
    request<{ mensaje: string }>('/sistema/reset', {
      method: 'POST',
    }),
};
