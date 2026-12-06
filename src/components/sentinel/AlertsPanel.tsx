import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Flame,
  HardDrive,
  MemoryStick,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AlertasResponse, TipoAnomalia } from '@/types/sentinel';

interface AlertsPanelProps {
  data: AlertasResponse | null;
  busy: boolean;
  onSimularAnomalia: (tipo: TipoAnomalia) => Promise<void>;
  onReset: () => Promise<void>;
}

const SEVERIDAD_CONFIG = {
  critica: {
    label: 'Crítica',
    badge: 'destructive' as const,
    alertVariant: 'destructive' as const,
  },
  alta: {
    label: 'Alta',
    badge: 'destructive' as const,
    alertVariant: 'destructive' as const,
  },
  media: {
    label: 'Media',
    badge: 'warning' as const,
    alertVariant: 'warning' as const,
  },
};

function ModuloIcon({ modulo }: { modulo: 'procesos' | 'memoria' | 'archivos' }) {
  if (modulo === 'procesos') return <Cpu className="size-3.5" />;
  if (modulo === 'memoria') return <MemoryStick className="size-3.5" />;
  return <HardDrive className="size-3.5" />;
}

export function AlertsPanel({
  data,
  busy,
  onSimularAnomalia,
  onReset,
}: AlertsPanelProps) {
  const alertas = data?.alertas ?? [];

  return (
    <Card className={alertas.length > 0 ? 'border-red-500/40' : undefined}>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldAlert
            className={
              alertas.length > 0 ? 'size-4 text-red-400' : 'size-4 text-emerald-400'
            }
          />
          Alertas
          {alertas.length > 0 ? (
            <Badge variant="destructive">{alertas.length}</Badge>
          ) : (
            <Badge variant="success">OK</Badge>
          )}
        </CardTitle>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => onSimularAnomalia('zombie')}
          >
            Zombie
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => onSimularAnomalia('memoria_llena')}
          >
            Memoria llena
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => onSimularAnomalia('memoria_fragmentada')}
          >
            Fragmentación
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => onSimularAnomalia('fat_rota')}
          >
            FAT rota
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => onSimularAnomalia('fat_bucle')}
          >
            FAT bucle
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => onReset()}
          >
            <RotateCcw className="size-3.5" />
            Restablecer
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {alertas.length === 0 ? (
          <Alert variant="success">
            <CheckCircle2 className="size-4" />
            <AlertTitle>Sin alertas activas</AlertTitle>
          </Alert>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {alertas.map((alerta) => {
              const cfg = SEVERIDAD_CONFIG[alerta.severidad];
              return (
                <Alert key={alerta.id} variant={cfg.alertVariant}>
                  {alerta.severidad === 'critica' ? (
                    <Flame className="size-4" />
                  ) : (
                    <AlertTriangle className="size-4" />
                  )}
                  <AlertTitle className="flex flex-wrap items-center justify-between gap-2">
                    <span>{alerta.titulo}</span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="gap-1 border-current/30 text-[11px]">
                        <ModuloIcon modulo={alerta.modulo} />
                        {alerta.modulo}
                      </Badge>
                      <Badge variant={cfg.badge} className="text-[11px]">
                        {cfg.label}
                      </Badge>
                    </div>
                  </AlertTitle>
                  <AlertDescription className="mt-1">
                    {alerta.descripcion}
                  </AlertDescription>
                </Alert>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
