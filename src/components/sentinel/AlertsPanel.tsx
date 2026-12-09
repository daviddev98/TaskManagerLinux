import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Flame,
  HardDrive,
  Loader2,
  Mail,
  MemoryStick,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import type { AlertasResponse, TipoAnomalia } from '@/types/sentinel';

interface AlertsPanelProps {
  data: AlertasResponse | null;
  busy: boolean;
  onSimularAnomalia: (tipo: TipoAnomalia) => Promise<void>;
  onEnviarCorreo: (payload: { alerta_id?: string; para?: string }) => Promise<void>;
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
  onEnviarCorreo,
  onReset,
}: AlertsPanelProps) {
  const alertas = data?.alertas ?? [];
  const [mailDialogOpen, setMailDialogOpen] = useState(false);
  const [destinatario, setDestinatario] = useState('david.duartejdcd@gmail.com');
  const [sendingId, setSendingId] = useState<string | null>(null);

  const handleEnviarIndividual = async (alertaId: string) => {
    setSendingId(alertaId);
    try {
      await onEnviarCorreo({
        alerta_id: alertaId,
        para: destinatario.trim() || undefined,
      });
    } finally {
      setSendingId(null);
    }
  };

  const handleEnviarTodas = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingId('ALL');
    try {
      await onEnviarCorreo({
        para: destinatario.trim() || undefined,
      });
      setMailDialogOpen(false);
    } finally {
      setSendingId(null);
    }
  };

  return (
    <Card className={alertas.length > 0 ? 'border-red-500/40' : undefined}>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldAlert
            className={
              alertas.length > 0
                ? 'size-4 text-red-500 dark:text-red-400'
                : 'size-4 text-emerald-600 dark:text-emerald-400'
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
          <Dialog open={mailDialogOpen} onOpenChange={setMailDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" disabled={busy || alertas.length === 0}>
                <Mail className="size-3.5" />
                Enviar correo
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Enviar alertas por correo</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEnviarTodas} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="alert-email-to">Destinatario</Label>
                  <Input
                    id="alert-email-to"
                    type="email"
                    required
                    value={destinatario}
                    onChange={(e) => setDestinatario(e.target.value)}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
                <div className="text-xs text-muted-foreground">
                  Se enviarán {alertas.length} alerta{alertas.length === 1 ? '' : 's'} activa
                  {alertas.length === 1 ? '' : 's'} vía Resend.
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setMailDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={busy || sendingId === 'ALL'}>
                    {sendingId === 'ALL' ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Send className="size-3.5" />
                    )}
                    Enviar
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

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
              const enviandoEsta = sendingId === alerta.id;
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
                  <AlertDescription className="mt-1 space-y-2.5">
                    <p>{alerta.descripcion}</p>
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 border-current/25 bg-background/60 px-2.5 text-xs"
                        disabled={busy || enviandoEsta}
                        onClick={() => handleEnviarIndividual(alerta.id)}
                      >
                        {enviandoEsta ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <Mail className="size-3" />
                        )}
                        {enviandoEsta ? 'Enviando...' : 'Enviar correo'}
                      </Button>
                    </div>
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
