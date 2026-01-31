'use client';

import { useState } from 'react';
import { ChevronRight, TrendingUp, TrendingDown, Minus, Clock, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Patient } from '@/lib/types';

interface PatientQueueProps {
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  selectedPatientId?: string;
}

const getAcuityColor = (level: number) => {
  switch (level) {
    case 1:
      return 'bg-destructive text-destructive-foreground';
    case 2:
      return 'bg-chart-4 text-foreground';
    case 3:
      return 'bg-chart-3 text-foreground';
    case 4:
      return 'bg-primary text-primary-foreground';
    case 5:
      return 'bg-muted text-muted-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getRiskColor = (score: number) => {
  if (score >= 75) return 'text-destructive';
  if (score >= 50) return 'text-chart-3';
  return 'text-success';
};

const getTrendIcon = (trend: Patient['trend']) => {
  switch (trend) {
    case 'deteriorating':
      return <TrendingDown className="h-3.5 w-3.5 text-destructive" />;
    case 'improving':
      return <TrendingUp className="h-3.5 w-3.5 text-success" />;
    default:
      return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
  }
};

const getLocationLabel = (location: Patient['current_location']) => {
  switch (location) {
    case 'waiting_room':
      return 'Waiting';
    case 'ed_bed':
      return 'ED Bed';
    case 'observation':
      return 'Obs';
    case 'icu':
      return 'ICU';
    default:
      return location;
  }
};

const formatTime = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

export function PatientQueue({ patients, onSelectPatient, selectedPatientId }: PatientQueueProps) {
  const [filter, setFilter] = useState<'all' | 'critical' | 'deteriorating'>('all');

  const filteredPatients = patients
    .filter((p) => {
      if (filter === 'critical') return p.acuity_level <= 2;
      if (filter === 'deteriorating') return p.trend === 'deteriorating';
      return true;
    })
    .sort((a, b) => {
      // Sort by acuity first, then risk score
      if (a.acuity_level !== b.acuity_level) return a.acuity_level - b.acuity_level;
      return b.risk_score - a.risk_score;
    });

  return (
    <Card className="flex h-full flex-col border-border bg-card">
      <CardHeader className="flex-shrink-0 border-b border-border pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">Patient Queue</CardTitle>
          <Badge variant="secondary" className="bg-muted text-muted-foreground">
            {patients.length} total
          </Badge>
        </div>
        <div className="mt-3 flex gap-2">
          {(['all', 'critical', 'deteriorating'] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'h-7 text-xs capitalize',
                filter === f 
                  ? 'bg-primary text-primary-foreground' 
                  : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        <div className="divide-y divide-border">
          {filteredPatients.map((patient) => (
            <button
              key={patient.patient_id}
              type="button"
              className={cn(
                'w-full cursor-pointer p-4 text-left transition-colors hover:bg-muted/50',
                selectedPatientId === patient.patient_id && 'bg-muted/70'
              )}
              onClick={() => onSelectPatient(patient)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge className={cn('h-5 w-5 justify-center p-0 text-xs font-bold', getAcuityColor(patient.acuity_level))}>
                      {patient.acuity_level}
                    </Badge>
                    <span className="truncate font-medium text-foreground">{patient.name}</span>
                    {getTrendIcon(patient.trend)}
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {patient.chief_complaint}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTime(patient.arrival_time)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {getLocationLabel(patient.current_location)}
                    </span>
                    <span className={cn('font-semibold', getRiskColor(patient.risk_score))}>
                      Risk: {patient.risk_score}
                    </span>
                  </div>
                  {patient.flags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {patient.flags.slice(0, 2).map((flag) => (
                        <Badge 
                          key={flag} 
                          variant="outline" 
                          className="border-border bg-muted/50 text-xs text-muted-foreground"
                        >
                          {flag}
                        </Badge>
                      ))}
                      {patient.flags.length > 2 && (
                        <Badge variant="outline" className="border-border text-xs text-muted-foreground">
                          +{patient.flags.length - 2}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
