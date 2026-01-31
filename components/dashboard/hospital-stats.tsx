'use client';

import { Bed, Users, UserCheck, Gauge } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { WorldState } from '@/lib/types';
import { cn } from '@/lib/utils';

interface HospitalStatsProps {
  worldState: WorldState;
}

const getLoadColor = (load: WorldState['current_shift_load']) => {
  switch (load) {
    case 'low':
      return 'text-success';
    case 'medium':
      return 'text-chart-3';
    case 'high':
      return 'text-chart-4';
    case 'critical':
      return 'text-destructive';
    default:
      return 'text-muted-foreground';
  }
};

const getOccupancyColor = (percent: number) => {
  if (percent >= 90) return 'bg-destructive';
  if (percent >= 75) return 'bg-chart-3';
  return 'bg-success';
};

export function HospitalStats({ worldState }: HospitalStatsProps) {
  const stats = [
    {
      label: 'ICU Occupancy',
      value: `${worldState.icu_occupancy_percent}%`,
      subValue: `${Math.round((100 - worldState.icu_occupancy_percent) / 6.5)} beds free`,
      icon: Bed,
      progress: worldState.icu_occupancy_percent,
      progressColor: getOccupancyColor(worldState.icu_occupancy_percent),
    },
    {
      label: 'Waiting Room',
      value: worldState.waiting_room_count,
      subValue: 'patients waiting',
      icon: Users,
    },
    {
      label: 'Available Nurses',
      value: worldState.available_nurses,
      subValue: 'on shift',
      icon: UserCheck,
    },
    {
      label: 'Shift Load',
      value: worldState.current_shift_load.toUpperCase(),
      subValue: 'current status',
      icon: Gauge,
      valueColor: getLoadColor(worldState.current_shift_load),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </p>
                <p className={cn('mt-1 text-2xl font-bold', stat.valueColor || 'text-foreground')}>
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{stat.subValue}</p>
                {stat.progress !== undefined && (
                  <div className="mt-2">
                    <Progress 
                      value={stat.progress} 
                      className="h-1.5 bg-muted"
                    />
                  </div>
                )}
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
