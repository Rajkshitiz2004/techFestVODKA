'use client';

import { Activity, TestTube, Stethoscope, Syringe, Brain } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PatientEvent } from '@/lib/types';

interface EventTimelineProps {
  events: PatientEvent[];
  patientName: string;
}

const getEventStyles = (type: PatientEvent['type']) => {
  switch (type) {
    case 'vitals':
      return {
        icon: Activity,
        color: 'text-primary',
        bgColor: 'bg-primary/20',
        label: 'Vitals',
      };
    case 'lab_result':
      return {
        icon: TestTube,
        color: 'text-chart-2',
        bgColor: 'bg-chart-2/20',
        label: 'Lab Result',
      };
    case 'assessment':
      return {
        icon: Stethoscope,
        color: 'text-chart-3',
        bgColor: 'bg-chart-3/20',
        label: 'Assessment',
      };
    case 'intervention':
      return {
        icon: Syringe,
        color: 'text-chart-4',
        bgColor: 'bg-chart-4/20',
        label: 'Intervention',
      };
    case 'decision':
      return {
        icon: Brain,
        color: 'text-chart-5',
        bgColor: 'bg-chart-5/20',
        label: 'Decision',
      };
    default:
      return {
        icon: Activity,
        color: 'text-muted-foreground',
        bgColor: 'bg-muted',
        label: type,
      };
  }
};

const formatTime = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

const formatEventData = (type: PatientEvent['type'], data: PatientEvent['data']): string => {
  if (type === 'vitals' && 'heart_rate' in data) {
    const vitals = data as { heart_rate: number; oxygen_saturation: number; blood_pressure_systolic: number; blood_pressure_diastolic: number };
    return `HR ${vitals.heart_rate} | SpO2 ${vitals.oxygen_saturation}% | BP ${vitals.blood_pressure_systolic}/${vitals.blood_pressure_diastolic}`;
  }
  if (type === 'lab_result' && 'test_name' in data) {
    const lab = data as { test_name: string; value: number; unit: string };
    return `${lab.test_name}: ${lab.value} ${lab.unit}`;
  }
  if (type === 'intervention' && 'intervention' in data) {
    const intervention = data as { intervention: string; settings?: string };
    return `${intervention.intervention}${intervention.settings ? ` (${intervention.settings})` : ''}`;
  }
  if (type === 'assessment' && 'pain_score' in data) {
    const assessment = data as { pain_score: number; previous_pain_score?: number; response_to_treatment?: string };
    return `Pain ${assessment.pain_score}/10${assessment.response_to_treatment ? ` - ${assessment.response_to_treatment}` : ''}`;
  }
  return JSON.stringify(data);
};

export function EventTimeline({ events, patientName }: EventTimelineProps) {
  const sortedEvents = [...events].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <Card className="border-border bg-card">
      <CardHeader className="border-b border-border pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          Event Timeline - {patientName}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute bottom-0 left-7 top-0 w-px bg-border" />
          
          <div className="space-y-0">
            {sortedEvents.map((event, idx) => {
              const styles = getEventStyles(event.type);
              const Icon = styles.icon;
              
              return (
                <div key={idx} className="relative flex gap-4 p-4">
                  {/* Timeline dot */}
                  <div className={cn(
                    'relative z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full',
                    styles.bgColor
                  )}>
                    <Icon className={cn('h-3 w-3', styles.color)} />
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline" 
                        className={cn('border-0 text-xs', styles.bgColor, styles.color)}
                      >
                        {styles.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatTime(event.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-foreground">
                      {formatEventData(event.type, event.data)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {events.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Activity className="h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">No events recorded</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
