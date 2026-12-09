import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCode2,
  Link2Off,
  Plus,
  RefreshCw,
  Trash2,
  Wrench,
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ArchivosResponse } from '@/types/sentinel';

interface FileSystemSectionProps {
  data: ArchivosResponse | null;
  searchQuery?: string;
  busy: boolean;
  onCrearArchivo: (nombre: string, bloques: number) => Promise<void>;
  onEliminarArchivo: (id: number) => Promise<void>;
  onCorromperArchivo: (id: number, tipo: 'rota' | 'bucle') => Promise<void>;
  onRepararArchivo: (id: number) => Promise<void>;
}

export function FileSystemSection({
  data,
  searchQuery = '',
  busy,
  onCrearArchivo,
  onEliminarArchivo,
  onCorromperArchivo,
  onRepararArchivo,
}: FileSystemSectionProps) {
  const [open, setOpen] = useState(false);
  const [nombre, setNombre] = useState('');
  const [bloques, setBloques] = useState('3');

  if (!data) return null;

  const query = searchQuery.trim().toLowerCase();
  const archivosFiltrados = query
    ? data.archivos.filter((a) => a.nombre.toLowerCase().includes(query))
    : data.archivos;

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    await onCrearArchivo(nombre.trim(), Math.max(1, Number(bloques) || 2));
    setNombre('');
    setBloques('3');
    setOpen(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2 text-base">
          Archivos FAT
          <Badge variant="secondary">
            {data.bloques_usados}/{data.total_bloques} bloques
          </Badge>
        </CardTitle>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" disabled={busy}>
              <Plus className="size-4" />
              Nuevo archivo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo archivo</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCrear} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="fat-name">Nombre</Label>
                <Input
                  id="fat-name"
                  required
                  placeholder="reporte.log"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fat-blocks">Bloques (libres: {data.bloques_libres})</Label>
                <Input
                  id="fat-blocks"
                  type="number"
                  min={1}
                  max={Math.max(1, data.bloques_libres)}
                  required
                  value={bloques}
                  onChange={(e) => setBloques(e.target.value)}
                />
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

      <CardContent className="space-y-6">
        <div className="space-y-3">
          {archivosFiltrados.length === 0 ? (
            <div className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">
              Sin archivos
            </div>
          ) : (
            archivosFiltrados.map((archivo) => {
              const corrupto = archivo.estado !== 'Saludable';
              return (
                <div
                  key={archivo.id}
                  className={`rounded-lg border p-4 transition-colors ${
                    corrupto
                      ? 'border-red-500/50 bg-red-500/10'
                      : 'border-border bg-muted/20'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileCode2
                        className={
                          corrupto ? 'size-4 text-red-400' : 'size-4 text-sky-400'
                        }
                      />
                      <span className="font-mono text-sm font-semibold">
                        {archivo.nombre}
                      </span>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        B{archivo.bloque_inicial}
                      </Badge>
                      {archivo.estado === 'Saludable' ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="size-3" />
                          OK
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="size-3" />
                          {archivo.estado}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {corrupto ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => onRepararArchivo(archivo.id)}
                        >
                          <Wrench className="size-3.5 text-emerald-400" />
                          Reparar
                        </Button>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => onCorromperArchivo(archivo.id, 'rota')}
                          >
                            <Link2Off className="size-3.5 text-amber-400" />
                            Romper
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => onCorromperArchivo(archivo.id, 'bucle')}
                          >
                            <RefreshCw className="size-3.5 text-red-400" />
                            Bucle
                          </Button>
                        </>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => onEliminarArchivo(archivo.id)}
                      >
                        <Trash2 className="size-3.5 text-muted-foreground hover:text-red-400" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {archivo.cadena.map((bloque, idx) => {
                      const esRepeticionBucle =
                        archivo.estado === 'Bucle detectado' &&
                        idx === archivo.cadena.length - 1;
                      return (
                        <div
                          key={`${archivo.id}-${bloque}-${idx}`}
                          className="flex items-center gap-1.5"
                        >
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-xs font-medium ${
                              esRepeticionBucle
                                ? 'border-red-500 bg-red-500/20 text-red-800 dark:text-red-200'
                                : 'border-sky-500/40 bg-sky-500/15 text-sky-800 dark:text-sky-200'
                            }`}
                          >
                            B{bloque}
                            {esRepeticionBucle ? ' (↻)' : ''}
                          </span>
                          {idx < archivo.cadena.length - 1 && (
                            <ArrowRight className="size-3.5 text-muted-foreground" />
                          )}
                        </div>
                      );
                    })}

                    <ArrowRight className="size-3.5 text-muted-foreground" />
                    {archivo.estado === 'Saludable' ? (
                      <Badge variant="secondary" className="font-mono text-[11px]">
                        EOF
                      </Badge>
                    ) : archivo.estado === 'Bucle detectado' ? (
                      <Badge variant="destructive" className="font-mono text-[11px]">
                        BUCLE
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="font-mono text-[11px]">
                        ROTO
                      </Badge>
                    )}
                  </div>

                  {archivo.detalle_error && (
                    <p className="mt-2 text-xs text-red-600 dark:text-red-300">{archivo.detalle_error}</p>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Tabla FAT</div>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
            {data.tabla_fat.map((entry) => {
              let estilo = 'border-dashed border-border bg-muted/15 text-muted-foreground';
              let destino = 'LIBRE';

              if (entry.tipo === 'eof') {
                estilo = 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                destino = 'EOF';
              } else if (entry.tipo === 'enlace') {
                estilo = 'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300';
                destino = `→ B${entry.siguiente}`;
              } else if (entry.tipo === 'corrupto') {
                estilo = 'border-red-500 bg-red-500/20 text-red-700 dark:text-red-200 font-bold';
                destino = 'ERR';
              }

              return (
                <Tooltip key={entry.bloque}>
                  <TooltipTrigger asChild>
                    <div
                      className={`flex flex-col items-center justify-center rounded-md border py-1.5 font-mono text-[11px] ${estilo}`}
                    >
                      <span className="text-[10px] opacity-75">B{entry.bloque}</span>
                      <span className="font-semibold">{destino}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="space-y-0.5">
                      <div className="font-semibold">Bloque #{entry.bloque}</div>
                      <div>{entry.archivo ?? 'Libre'}</div>
                      <div>FAT: {entry.siguiente === null ? 'null' : entry.siguiente}</div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
