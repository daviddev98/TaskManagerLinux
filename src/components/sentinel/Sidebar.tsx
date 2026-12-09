import {
  Activity,
  HardDrive,
  Layers,
  LayoutGrid,
  MemoryStick,
  Menu,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export type NavSection =
  | 'procesos'
  | 'planificacion'
  | 'memoria'
  | 'archivos'
  | 'alertas'
  | 'resumen';

export type ThemeMode = 'dark' | 'light';

interface SidebarProps {
  active: NavSection;
  collapsed: boolean;
  theme: ThemeMode;
  alertCount: number;
  processCount: number;
  busy: boolean;
  onSelect: (section: NavSection) => void;
  onToggleCollapse: () => void;
  onReset: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeDestructive?: boolean;
}

export function Sidebar({
  active,
  collapsed,
  theme,
  alertCount,
  processCount,
  busy,
  onSelect,
  onToggleCollapse,
  onReset,
}: SidebarProps) {
  const items: NavItem[] = [
    { id: 'procesos', label: 'Procesos', icon: LayoutGrid, badge: processCount },
    { id: 'planificacion', label: 'Planificación', icon: Activity },
    { id: 'memoria', label: 'Memoria', icon: MemoryStick },
    { id: 'archivos', label: 'Archivos FAT', icon: HardDrive },
    {
      id: 'alertas',
      label: 'Alertas',
      icon: ShieldAlert,
      badge: alertCount > 0 ? alertCount : undefined,
      badgeDestructive: alertCount > 0,
    },
    { id: 'resumen', label: 'Vista general', icon: Layers },
  ];

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col justify-between border-r border-border bg-sidebar transition-[width] duration-200 select-none',
        collapsed ? 'w-14' : 'w-52'
      )}
    >
      <div className="flex flex-col">
        {/* Logo aria ajustado al ancho del sidebar según el tema */}
        <div
          className={cn(
            'flex items-center justify-center border-b border-border/60 transition-all duration-200',
            collapsed ? 'px-1.5 py-2.5' : 'px-4 py-3'
          )}
        >
          <img
            src={theme === 'dark' ? '/aria-logo.png' : '/aria-logo-light.png'}
            alt="aria"
            className="w-full h-auto object-contain select-none"
            draggable={false}
          />
        </div>

        <div className="flex flex-col gap-1 p-2">
          {/* Botón hamburguesa estilo Task Manager */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleCollapse}
                className="mb-1 flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
                aria-label="Alternar navegación"
              >
                <Menu className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {collapsed ? 'Expandir menú' : 'Contraer menú'}
            </TooltipContent>
          </Tooltip>

          {/* Elementos de navegación */}
          <nav className="flex flex-col gap-1">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;

              const button = (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={cn(
                    'group relative flex h-10 w-full items-center gap-3 rounded-md px-2.5 text-sm transition-colors cursor-pointer',
                    isActive
                      ? 'bg-accent text-foreground font-medium'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  )}
                >
                  {/* Barra vertical azul característica de Windows 11 */}
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-primary" />
                  )}

                  <span className="relative flex size-5 shrink-0 items-center justify-center">
                    <Icon
                      className={cn(
                        'size-[18px]',
                        isActive
                          ? 'text-primary'
                          : item.badgeDestructive
                            ? 'text-red-400'
                            : 'text-muted-foreground group-hover:text-foreground'
                      )}
                    />
                    {collapsed && item.badgeDestructive && (
                      <span className="absolute -top-1 -right-1 size-2 rounded-full bg-red-500" />
                    )}
                  </span>

                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate text-left">{item.label}</span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 font-mono text-[11px] leading-none',
                            item.badgeDestructive
                              ? 'bg-red-500/20 text-red-400 font-semibold'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );

              if (collapsed) {
                return (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>{button}</TooltipTrigger>
                    <TooltipContent side="right">
                      {item.label}
                      {item.badge !== undefined ? ` (${item.badge})` : ''}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return button;
            })}
          </nav>
        </div>
      </div>

      {/* Acción inferior estilo ícono de configuración en Task Manager */}
      <div className="border-t border-border p-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              disabled={busy}
              onClick={onReset}
              className="flex h-10 w-full items-center gap-3 rounded-md px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="size-[18px] shrink-0" />
              {!collapsed && <span className="truncate">Restablecer</span>}
            </button>
          </TooltipTrigger>
          {collapsed && <TooltipContent side="right">Restablecer estado</TooltipContent>}
        </Tooltip>
      </div>
    </aside>
  );
}
