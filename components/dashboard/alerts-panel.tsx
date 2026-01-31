'use client';

import { AlertTriangle, Info, AlertCircle, X, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SystemAlert } from '@/lib/types';

interface AlertsPanelProps {
  alerts: SystemAlert[];
  onAcknowledge: (alertId: string) => void;
  onDismiss: (alertId: string) => void;
}

const getSeverityStyles = (severity: SystemAlert['severity']) => {
  switch (severity) {
    case 'critical':
      return {
        icon: AlertTriangle,
        iconColor: 'text-destructive',
        bgColor: 'bg-destructive/10',
        borderColor: 'border-destructive/30',
        badgeColor: 'bg-destructive text-destructive-foreground',
      };
    case 'warning':
      return {
        icon: AlertCircle,
        iconColor: 'text-chart-3',
        bgColor: 'bg-chart-3/10',
        borderColor: 'border-chart-3/30',
        badgeColor: 'bg-chart-3 text-foreground',
      };
    default:
      return {
        icon: Info,
        iconColor: 'text-primary',
        bgColor: 'bg-primary/10',
        borderColor: 'border-primary/30',
        badgeColor: 'bg-primary text-primary-foreground',
      };
  }
};

const formatTime = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

export function AlertsPanel({ alerts, onAcknowledge, onDismiss }: AlertsPanelProps) {
  const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <Card className="flex h-full flex-col border-border bg-card">
      <CardHeader className="flex-shrink-0 border-b border-border pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">System Alerts</CardTitle>
          {unacknowledgedCount > 0 && (
            <Badge className="bg-destructive text-destructive-foreground">
              {unacknowledgedCount} new
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        <div className="divide-y divide-border">
          {alerts.map((alert) => {
            const styles = getSeverityStyles(alert.severity);
            const Icon = styles.icon;
            
            return (
              <div
                key={alert.id}
                className={cn(
                  'p-4 transition-colors',
                  !alert.acknowledged && styles.bgColor,
                  alert.acknowledged && 'opacity-60'
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                    styles.bgColor
                  )}>
                    <Icon className={cn('h-4 w-4', styles.iconColor)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge className={cn('text-xs uppercase', styles.badgeColor)}>
                            {alert.severity}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(alert.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-foreground">{alert.title}</p>
                      </div>
                      {!alert.acknowledged && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:bg-muted hover:text-foreground"
                            onClick={() => onAcknowledge(alert.id)}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:bg-muted hover:text-foreground"
                            onClick={() => onDismiss(alert.id)}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{alert.message}</p>
                    {alert.patient_id && (
                      <Badge 
                        variant="outline" 
                        className="mt-2 border-border text-xs text-muted-foreground"
                      >
                        {alert.patient_id}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {alerts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Info className="h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">No active alerts</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
