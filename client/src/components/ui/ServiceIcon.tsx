import { Armchair, Building2, DoorClosed, Fence, Layers, LayoutPanelLeft, Rows3, Shapes, Sofa, Warehouse, Zap, type LucideProps } from 'lucide-react';

const MAP = {
  gate: Fence,
  railing: Rows3,
  glass: LayoutPanelLeft,
  laser: Zap,
  corten: Layers,
  door: DoorClosed,
  building: Building2,
  furniture: Armchair,
  sculpture: Shapes,
  structure: Warehouse,
  interior: Sofa,
} as const;

export default function ServiceIcon({ name, ...props }: { name?: string } & LucideProps) {
  const Icon = MAP[(name ?? 'building') as keyof typeof MAP] ?? Building2;
  return <Icon aria-hidden="true" {...props} />;
}
