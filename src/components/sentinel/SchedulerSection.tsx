import { useState } from 'react';
import { Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { colorPorPid } from '@/lib/colors';
import type { PlanificacionResponse } from '@/types/sentinel';

interface SchedulerSectionProps {
  planificacion: PlanificacionResponse | null;
  busy: boolean;
  onPlanificar: (algoritmo: 'FCFS' | 'Round Robin', quantum: number) => Promise<void>;
}

export function SchedulerSection({
  planificacion,
  busy,
  onPlanificar,
}: SchedulerSectionProps) {
  const [algoritmo, setAlgoritmo] = useState<'FCFS' | 'Round Robin'>('FCFS');
  const [quantum, setQuantum] = useState('2');

  const handleEjecutar = async () => {
    await onPlanificar(algoritmo, Math.max(1, Number(quantum) || 2));
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          Planificación de CPU
          {planificacion && (
            <Badge variant="info">
              {planificacion.algoritmo}
              {planificacion.quantum ? ` (q=${planificacion.quantum})` : ''}
            </Badge>
          )}
        </CardTitle>

        <div className="flex flex-wrap items-end gap-2">
          <div className="w-40 space-y-1">
            <Label className="text-xs text-muted-foreground">Algoritmo</Label>
            <Select
              value={algoritmo}
              onValueChange={(v) => setAlgoritmo(v as 'FCFS' | 'Round Robin')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FCFS">FCFS</SelectItem>
                <SelectItem value="Round Robin">Round Robin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {algoritmo === 'Round Robin' && (
            <div className="w-24 space-y-1">
              <Label htmlFor="rr-quantum" className="text-xs text-muted-foreground">
                Quantum
              </Label>
              <Input
                id="rr-quantum"
                type="number"
                min={1}
                max={10}
                value={quantum}
                onChange={(e) => setQuantum(e.target.value)}
              />
            </div>
          )}

          <Button onClick={handleEjecutar} disabled={busy}>
            <Play className="size-4" />
            Ejecutar
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {!planificacion ? (
          <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
            Sin ejecución registrada
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Espera promedio</div>
                <div className="mt-1 font-mono text-2xl font-bold">
                  {planificacion.promedios.tiempo_espera} u
                </div>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Retorno promedio</div>
                <div className="mt-1 font-mono text-2xl font-bold">
                  {planificacion.promedios.tiempo_retorno} u
                </div>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Orden (PID)</div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {planificacion.orden_ejecucion.map((pid, idx) => (
                    <Badge
                      key={`${pid}-${idx}`}
                      variant="outline"
                      className="font-mono text-[11px]"
                    >
                      {pid}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Gantt</span>
                <span>Total: {planificacion.tiempo_total} u</span>
              </div>
              <div className="flex w-full overflow-x-auto rounded-lg border bg-muted/20 p-2">
                <div className="flex min-w-full gap-1">
                  {planificacion.gantt.map((slice, i) => {
                    const col = colorPorPid(slice.pid);
                    const flexGrow = Math.max(1, slice.duracion);
                    return (
                      <div
                        key={`${slice.pid}-${slice.inicio}-${i}`}
                        style={{ flex: `${flexGrow} 1 0%` }}
                        className={`min-w-[54px] rounded-md border px-2 py-2 text-center ${col.bg} ${col.border} ${col.text}`}
                      >
                        <div className="font-mono text-xs font-bold">P{slice.pid}</div>
                        <div className="truncate text-[10px] font-medium opacity-90">
                          {slice.inicio}→{slice.fin}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PID</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead className="text-center">Llegada</TableHead>
                  <TableHead className="text-center">Ráfaga</TableHead>
                  <TableHead className="text-center">Inicio</TableHead>
                  <TableHead className="text-center">Fin</TableHead>
                  <TableHead className="text-center">Espera</TableHead>
                  <TableHead className="text-center">Retorno</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {planificacion.resultados.map((r) => (
                  <TableRow key={r.pid}>
                    <TableCell className="font-mono font-medium">{r.pid}</TableCell>
                    <TableCell>{r.nombre}</TableCell>
                    <TableCell className="text-center font-mono">{r.tiempo_llegada}</TableCell>
                    <TableCell className="text-center font-mono">{r.tiempo_rafaga}</TableCell>
                    <TableCell className="text-center font-mono">{r.tiempo_inicio}</TableCell>
                    <TableCell className="text-center font-mono">{r.tiempo_fin}</TableCell>
                    <TableCell className="text-center font-mono font-semibold text-sky-600 dark:text-sky-400">
                      {r.tiempo_espera}
                    </TableCell>
                    <TableCell className="text-center font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {r.tiempo_retorno}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </CardContent>
    </Card>
  );
}
