export type EstadoProceso =
  | 'Nuevo'
  | 'Listo'
  | 'Ejecución'
  | 'Bloqueado'
  | 'Terminado'
  | 'Sospechoso';

export interface Proceso {
  pid: number;
  nombre: string;
  prioridad: number;
  tiempo_rafaga: number;
  tiempo_llegada: number;
  memoria_bloques: number;
  estado: EstadoProceso;
  tiempo_bloqueado: number;
  bloqueado_desde: number | null;
  tiempo_espera: number | null;
  tiempo_retorno: number | null;
  creado_en: string;
}

export interface ProcesosResponse {
  total: number;
  sospechosos: number;
  procesos: Proceso[];
}

export interface GanttSlice {
  pid: number;
  nombre: string;
  inicio: number;
  fin: number;
  duracion: number;
}

export interface ResultadoPlanificacionProceso {
  pid: number;
  nombre: string;
  prioridad: number;
  tiempo_llegada: number;
  tiempo_rafaga: number;
  tiempo_inicio: number;
  tiempo_fin: number;
  tiempo_espera: number;
  tiempo_retorno: number;
}

export interface PlanificacionResponse {
  ok: boolean;
  algoritmo: 'FCFS' | 'Round Robin';
  quantum: number | null;
  re_simulado: boolean;
  ejecutado_en: string;
  tiempo_total: number;
  orden_ejecucion: number[];
  gantt: GanttSlice[];
  resultados: ResultadoPlanificacionProceso[];
  promedios: {
    tiempo_espera: number;
    tiempo_retorno: number;
  };
}

export type AlgoritmoMemoria = 'primer_ajuste' | 'mejor_ajuste';

export interface BloqueMemoria {
  indice: number;
  ocupado: boolean;
  pid: number | null;
  proceso: string | null;
}

export interface SegmentoMemoria {
  inicio: number;
  fin: number;
  tamano: number;
  tamano_mb: number;
  estado: 'Libre' | 'Ocupado';
  pid: number | null;
  proceso: string | null;
}

export interface MemoriaResponse {
  algoritmo: AlgoritmoMemoria;
  mb_por_bloque: number;
  total_bloques: number;
  total_mb: number;
  bloques_ocupados: number;
  bloques_libres: number;
  mb_ocupados: number;
  mb_libres: number;
  porcentaje_uso: number;
  huecos_libres: number;
  mayor_hueco_libre: number;
  indice_fragmentacion: number;
  segmentos: SegmentoMemoria[];
  bloques: BloqueMemoria[];
}

export interface ArchivoFAT {
  id: number;
  nombre: string;
  bloque_inicial: number;
  tamano_bloques: number;
  cadena: number[];
  estado: 'Saludable' | 'Cadena rota' | 'Bucle detectado';
  detalle_error: string | null;
  bloque_bucle: number | null;
  creado_en: string;
}

export interface EntradaFAT {
  bloque: number;
  siguiente: number | null;
  tipo: 'libre' | 'eof' | 'corrupto' | 'enlace';
  archivo: string | null;
}

export interface ArchivosResponse {
  total_bloques: number;
  bloques_usados: number;
  bloques_libres: number;
  archivos: ArchivoFAT[];
  tabla_fat: EntradaFAT[];
}

export interface Alerta {
  id: string;
  modulo: 'procesos' | 'memoria' | 'archivos';
  tipo: string;
  severidad: 'critica' | 'alta' | 'media';
  titulo: string;
  descripcion: string;
  entidad: string;
  detectado_en: string;
}

export interface AlertasResponse {
  total: number;
  criticas: number;
  altas: number;
  medias: number;
  alertas: Alerta[];
}

export type TipoAnomalia =
  | 'zombie'
  | 'memoria_llena'
  | 'memoria_fragmentada'
  | 'fat_rota'
  | 'fat_bucle';
