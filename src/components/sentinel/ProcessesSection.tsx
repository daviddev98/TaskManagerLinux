import { useState } from 'react';
import {
  AlertOctagon,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type {
  AlgoritmoMemoria,
  EstadoProceso,
  ProcesosResponse,
} from '@/types/sentinel';

interface ProcessesSectionProps {
  data: ProcesosResponse | null;
  algoritmoMemoria: AlgoritmoMemoria;
  searchQuery?: string;
  busy: boolean;
  onCrearProceso: (payload: {
    pid?: number;
    nombre?: string;
    prioridad: number;
    tiempo_rafaga: number;
    tiempo_llegada: number;
    memoria_bloques: number;
    estado: EstadoProceso;
    algoritmo_memoria: AlgoritmoMemoria;
  }) => Promise<void>;
  onCambiarEstado: (
    pid: number,
    estado: EstadoProceso,
    segundosBloqueado?: number
  ) => Promise<void>;
  onEliminarProceso: (pid: number) => Promise<void>;
}

function EstadoBadge({
  estado,
  tiempoBloqueado,
}: {
  estado: EstadoProceso;
  tiempoBloqueado: number;
}) {
  switch (estado) {
    case 'Sospechoso':
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertOctagon className="size-3" />
          Sospechoso ({tiempoBloqueado}s)
        </Badge>
      );
    case 'Bloqueado':
      return <Badge variant="warning">Bloqueado ({tiempoBloqueado}s)</Badge>;
    case 'Listo':
      return <Badge variant="info">Listo</Badge>;
    case 'Ejecución':
      return <Badge variant="success">Ejecución</Badge>;
    case 'Terminado':
      return <Badge variant="secondary">Terminado</Badge>;
    default:
      return <Badge variant="outline">Nuevo</Badge>;
  }
}

export function ProcessesSection({
  data,
  algoritmoMemoria,
  searchQuery = '',
  busy,
  onCrearProceso,
  onCambiarEstado,
  onEliminarProceso,
}: ProcessesSectionProps) {
  const [open, setOpen] = useState(false);
  const [pid, setPid] = useState('');
  const [nombre, setNombre] = useState('');
  const [prioridad, setPrioridad] = useState('2');
  const [rafaga, setRafaga] = useState('5');
  const [llegada, setLlegada] = useState('0');
  const [memoria, setMemoria] = useState('4');
  const [estado, setEstado] = useState<EstadoProceso>('Listo');

  const query = searchQuery.trim().toLowerCase();
  const todos = data?.procesos ?? [];
  const procesos = query
    ? todos.filter(
        (p) =>
          p.nombre.toLowerCase().includes(query) ||
          String(p.pid).includes(query) ||
          p.estado.toLowerCase().includes(query)
      )
    : todos;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCrearProceso({
      pid: pid.trim() ? Number(pid) : undefined,
      nombre: nombre.trim() || undefined,
      prioridad: Number(prioridad) || 3,
      tiempo_rafaga: Number(rafaga) || 4,
      tiempo_llegada: Number(llegada) || 0,
      memoria_bloques: Number(memoria) || 0,
      estado,
      algoritmo_memoria: algoritmoMemoria,
    });
    setOpen(false);
    setPid('');
    setNombre('');
    setRafaga('5');
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2 text-base">
          Procesos
          <Badge variant="secondary">{procesos.length}</Badge>
          {(data?.sospechosos ?? 0) > 0 && (
            <Badge variant="destructive">{data?.sospechosos} sospechoso(s)</Badge>
          )}
        </CardTitle>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" disabled={busy}>
              <Plus className="size-4" />
              Nueva tarea
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo proceso</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="proc-pid">PID</Label>
                  <Input
                    id="proc-pid"
                    type="number"
                    min={1}
                    placeholder="Auto"
                    value={pid}
                    onChange={(e) => setPid(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="proc-name">Nombre</Label>
                  <Input
                    id="proc-name"
                    placeholder="worker-http"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="proc-prio">Prioridad</Label>
                  <Input
                    id="proc-prio"
                    type="number"
                    min={1}
                    max={10}
                    required
                    value={prioridad}
                    onChange={(e) => setPrioridad(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="proc-burst">Ráfaga</Label>
                  <Input
                    id="proc-burst"
                    type="number"
                    min={1}
                    required
                    value={rafaga}
                    onChange={(e) => setRafaga(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="proc-arrival">Llegada</Label>
                  <Input
                    id="proc-arrival"
                    type="number"
                    min={0}
                    value={llegada}
                    onChange={(e) => setLlegada(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="proc-mem">Bloques RAM</Label>
                  <Input
                    id="proc-mem"
                    type="number"
                    min={0}
                    max={32}
                    value={memoria}
                    onChange={(e) => setMemoria(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Estado</Label>
                  <Select
                    value={estado}
                    onValueChange={(val) => setEstado(val as EstadoProceso)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Nuevo">Nuevo</SelectItem>
                      <SelectItem value="Listo">Listo</SelectItem>
                      <SelectItem value="Bloqueado">Bloqueado</SelectItem>
                      <SelectItem value="Sospechoso">Sospechoso</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={busy}>
                  Crear
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>PID</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-center">Prioridad</TableHead>
              <TableHead className="text-center">Ráfaga</TableHead>
              <TableHead className="text-center">Llegada</TableHead>
              <TableHead className="text-center">Memoria</TableHead>
              <TableHead className="text-center">Espera / Retorno</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {procesos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                  Sin procesos
                </TableCell>
              </TableRow>
            ) : (
              procesos.map((proc) => {
                const esSospechoso = proc.estado === 'Sospechoso';
                return (
                  <TableRow
                    key={proc.pid}
                    className={
                      esSospechoso
                        ? 'bg-red-500/10 hover:bg-red-500/15 border-l-2 border-l-red-500'
                        : undefined
                    }
                  >
                    <TableCell className="font-mono font-medium">{proc.pid}</TableCell>
                    <TableCell className="font-medium">{proc.nombre}</TableCell>
                    <TableCell>
                      <EstadoBadge
                        estado={proc.estado}
                        tiempoBloqueado={proc.tiempo_bloqueado}
                      />
                    </TableCell>
                    <TableCell className="text-center font-mono">{proc.prioridad}</TableCell>
                    <TableCell className="text-center font-mono bg-sky-500/5">
                      {proc.tiempo_rafaga}u
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      t={proc.tiempo_llegada}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs bg-sky-500/10">
                      {proc.memoria_bloques > 0
                        ? `${proc.memoria_bloques * 16} MB`
                        : '0 MB'}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs">
                      {proc.tiempo_espera !== null && proc.tiempo_retorno !== null
                        ? `${proc.tiempo_espera}u / ${proc.tiempo_retorno}u`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        {proc.estado === 'Sospechoso' || proc.estado === 'Bloqueado' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => onCambiarEstado(proc.pid, 'Listo')}
                          >
                            <PlayCircle className="size-3.5 text-emerald-400" />
                            Reanudar
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => onCambiarEstado(proc.pid, 'Bloqueado', 45)}
                          >
                            <PauseCircle className="size-3.5 text-amber-400" />
                            Bloquear
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Finalizar tarea"
                          disabled={busy}
                          onClick={() => onEliminarProceso(proc.pid)}
                        >
                          <Trash2 className="size-3.5 text-red-400" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
