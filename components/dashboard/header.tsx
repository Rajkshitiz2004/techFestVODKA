'use client';

import { Activity, Bell, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface HeaderProps {
  alertCount: number;
}

export function Header({ alertCount }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <Activity className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground">ACOS</h1>
          <p className="text-xs text-muted-foreground">Adaptive Care Orchestration System</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-success" />
          <span className="text-muted-foreground">System Active</span>
        </div>
        
        <div className="h-6 w-px bg-border" />
        
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          {alertCount > 0 && (
            <Badge 
              className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center bg-destructive p-0 text-xs text-destructive-foreground"
            >
              {alertCount}
            </Badge>
          )}
        </Button>
        
        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>
    </header>
  );
}
