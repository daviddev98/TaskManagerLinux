import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { colorPorPid } from '@/lib/colors';
import type { AlgoritmoMemoria, MemoriaResponse } from '@/types/sentinel';

interface MemorySectionProps {
  data: MemoriaResponse | null;
  busy: boolean;
  onCambiarAlgoritmo: (algoritmo: AlgoritmoMemoria) => Promise<void>;
  onAsignarMemoria: (payload: {
    nombre: string;
    bloques: number;
    algoritmo: AlgoritmoMemoria;
  }) => Promise<void>;
  onLiberarMemoria: (pid: number) => Promise<void>;
}

export function MemorySection({
  data,
  busy,
  onCambiarAlgoritmo,
  onAsignarMemoria,
  onLiberarMemoria,
}: MemorySectionProps) {
  const [nombreBloque, setNombreBloque] = useState('cache-job');
  const [cantidadBloques, setCantidadBloques] = useState('4');

  if (!data) return null;

  const usoCritico = data.porcentaje_uso >= 85;
  const fragAlta = data.huecos_libres >= 4 && data.indice_fragmentacion >= 40;

  const handleAsignar = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAsignarMemoria({
      nombre: nombreBloque.trim() || 'alloc-mem',
      bloques: Math.max(1, Number(cantidadBloques) || 1),
      algoritmo: data.algoritmo,
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          Memoria RAM
          <Badge variant={usoCritico ? 'destructive' : 'secondary'}>
            {data.mb_ocupados} / {data.total_mb} MB ({data.porcentaje_uso}%)
          </Badge>
          {fragAlta && (
            <Badge variant="warning">Fragmentación {data.indice_fragmentacion}%</Badge>
          )}
        </CardTitle>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={data.algoritmo}
            onValueChange={(val) => onCambiarAlgoritmo(val as AlgoritmoMemoria)}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="primer_ajuste">Primer Ajuste</SelectItem>
              <SelectItem value="mejor_ajuste">Mejor Ajuste</SelectItem>
            </SelectContent>
          </Select>

          <form onSubmit={handleAsignar} className="flex items-center gap-1.5">
            <Input
              className="h-9 w-32 text-xs"
              placeholder="Proceso"
              value={nombreBloque}
              onChange={(e) => setNombreBloque(e.target.value)}
            />
            <Input
              className="h-9 w-20 text-xs"
              type="number"
              min={1}
              max={32}
              value={cantidadBloques}
              onChange={(e) => setCantidadBloques(e.target.value)}
            />
            <Button size="sm" type="submit" disabled={busy}>
              <Plus className="size-3.5" />
              Asignar
            </Button>
          </form>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Ocupados: {data.bloques_ocupados} · Libres: {data.bloques_libres} · Huecos:{' '}
              {data.huecos_libres} (máx. {data.mayor_hueco_libre})
            </span>
            <span>Fragmentación: {data.indice_fragmentacion}%</span>
          </div>
          <Progress
            value={data.porcentaje_uso}
            indicatorClassName={
              usoCritico
                ? 'bg-red-500'
                : data.porcentaje_uso >= 65
                  ? 'bg-amber-500'
                  : 'bg-sky-500'
            }
          />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Bloques</div>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-16">
            {data.bloques.map((b) => {
              const col = colorPorPid(b.pid);
              return (
                <Tooltip key={b.indice}>
                  <TooltipTrigger asChild>
                    <div
                      className={`flex h-9 flex-col items-center justify-center rounded border text-[10px] font-mono transition-transform hover:scale-105 ${
                        b.ocupado
                          ? `${col.bg} ${col.border} ${col.text} font-bold`
                          : 'border-dashed border-border bg-muted/20 text-muted-foreground'
                      }`}
                    >
                      <span>{b.indice}</span>
                      <span className="text-[9px] leading-none opacity-80">
                        {b.ocupado ? `P${b.pid}` : '—'}
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="space-y-0.5">
                      <div className="font-semibold">
                        Bloque #{b.indice} ({data.mb_por_bloque} MB)
                      </div>
                      <div>
                        {b.ocupado ? `${b.proceso} (PID ${b.pid})` : 'Libre'}
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Particiones</div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rango</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Proceso</TableHead>
                <TableHead className="text-center">Tamaño</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.segmentos.map((seg) => (
                <TableRow key={`${seg.inicio}-${seg.fin}`}>
                  <TableCell className="font-mono text-xs">
                    [{seg.inicio} .. {seg.fin}]
                  </TableCell>
                  <TableCell>
                    {seg.estado === 'Ocupado' ? (
                      <Badge variant="info">Ocupado</Badge>
                    ) : (
                      <Badge variant="outline">Libre</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {seg.estado === 'Ocupado' ? (
                      <span>
                        {seg.proceso}{' '}
                        <span className="font-mono text-xs text-muted-foreground">
                          (PID {seg.pid})
                        </span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs">
                    {seg.tamano} blq ({seg.tamano_mb} MB)
                  </TableCell>
                  <TableCell className="text-right">
                    {seg.estado === 'Ocupado' && seg.pid !== null ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => onLiberarMemoria(seg.pid!)}
                      >
                        <Trash2 className="size-3.5 text-red-400" />
                        Liberar
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
