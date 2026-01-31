'use client';

import React from "react"

import { Activity, Thermometer, Wind, Droplets, Heart, Brain, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Patient, VitalsData, LabResult } from '@/lib/types';

interface PatientDetailsProps {
  patient: Patient;
}

const isVitalsData = (data: unknown): data is VitalsData => {
  return typeof data === 'object' && data !== null && 'heart_rate' in data;
};

const isLabResult = (data: unknown): data is LabResult => {
  return typeof data === 'object' && data !== null && 'test_name' in data;
};

const VitalCard = ({ 
  icon: Icon, 
  label, 
  value, 
  unit, 
  isAbnormal 
}: { 
  icon: React.ElementType; 
  label: string; 
  value: string | number; 
  unit: string;
  isAbnormal?: boolean;
}) => (
  <div className={cn(
    'flex items-center gap-3 rounded-lg border p-3',
    isAbnormal ? 'border-destructive/50 bg-destructive/10' : 'border-border bg-muted/30'
  )}>
    <div className={cn(
      'flex h-8 w-8 items-center justify-center rounded-md',
      isAbnormal ? 'bg-destructive/20' : 'bg-muted'
    )}>
      <Icon className={cn('h-4 w-4', isAbnormal ? 'text-destructive' : 'text-muted-foreground')} />
    </div>
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('text-sm font-semibold', isAbnormal ? 'text-destructive' : 'text-foreground')}>
        {value} <span className="text-xs font-normal text-muted-foreground">{unit}</span>
      </p>
    </div>
  </div>
);

export function PatientDetails({ patient }: PatientDetailsProps) {
  const latestVitals = patient.recent_events.find(e => e.type === 'vitals');
  const latestLab = patient.recent_events.find(e => e.type === 'lab_result');
  
  const vitals = latestVitals && isVitalsData(latestVitals.data) ? latestVitals.data : null;
  const lab = latestLab && isLabResult(latestLab.data) ? latestLab.data : null;

  return (
    <Card className="border-border bg-card">
      <CardHeader className="border-b border-border pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-foreground">{patient.name}</CardTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {patient.age} y/o | {patient.patient_id}
            </p>
          </div>
          <Badge 
            variant="outline" 
            className={cn(
              'border-0',
              patient.trend === 'deteriorating' && 'bg-destructive/20 text-destructive',
              patient.trend === 'improving' && 'bg-success/20 text-success',
              patient.trend === 'stable' && 'bg-muted text-muted-foreground'
            )}
          >
            {patient.trend.charAt(0).toUpperCase() + patient.trend.slice(1)}
          </Badge>
        </div>
        <p className="mt-2 text-sm text-foreground">{patient.chief_complaint}</p>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {/* Risk Score */}
        <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className={cn(
              'h-4 w-4',
              patient.risk_score >= 75 ? 'text-destructive' : 
              patient.risk_score >= 50 ? 'text-chart-3' : 'text-success'
            )} />
            <span className="text-sm font-medium text-foreground">Risk Score</span>
          </div>
          <span className={cn(
            'text-xl font-bold',
            patient.risk_score >= 75 ? 'text-destructive' : 
            patient.risk_score >= 50 ? 'text-chart-3' : 'text-success'
          )}>
            {patient.risk_score}
          </span>
        </div>

        {/* Flags */}
        {patient.flags.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Active Flags
            </p>
            <div className="flex flex-wrap gap-1.5">
              {patient.flags.map((flag) => (
                <Badge 
                  key={flag} 
                  variant="outline" 
                  className="border-chart-4/50 bg-chart-4/10 text-xs text-chart-4"
                >
                  {flag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Latest Vitals */}
        {vitals && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Latest Vitals
            </p>
            <div className="grid grid-cols-2 gap-2">
              <VitalCard 
                icon={Heart} 
                label="Heart Rate" 
                value={vitals.heart_rate} 
                unit="bpm"
                isAbnormal={vitals.heart_rate > 100 || vitals.heart_rate < 60}
              />
              <VitalCard 
                icon={Activity} 
                label="Blood Pressure" 
                value={`${vitals.blood_pressure_systolic}/${vitals.blood_pressure_diastolic}`} 
                unit="mmHg"
                isAbnormal={vitals.blood_pressure_systolic > 140 || vitals.blood_pressure_systolic < 90}
              />
              <VitalCard 
                icon={Wind} 
                label="Resp Rate" 
                value={vitals.respiratory_rate} 
                unit="/min"
                isAbnormal={vitals.respiratory_rate > 20 || vitals.respiratory_rate < 12}
              />
              <VitalCard 
                icon={Droplets} 
                label="SpO2" 
                value={vitals.oxygen_saturation} 
                unit="%"
                isAbnormal={vitals.oxygen_saturation < 94}
              />
              <VitalCard 
                icon={Thermometer} 
                label="Temp" 
                value={vitals.temperature.toFixed(1)} 
                unit="°C"
                isAbnormal={vitals.temperature > 38 || vitals.temperature < 36}
              />
              {vitals.gcs_score !== undefined && (
                <VitalCard 
                  icon={Brain} 
                  label="GCS" 
                  value={vitals.gcs_score} 
                  unit="/15"
                  isAbnormal={vitals.gcs_score < 15}
                />
              )}
            </div>
          </div>
        )}

        {/* Latest Lab */}
        {lab && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Latest Lab Result
            </p>
            <div className={cn(
              'rounded-lg border p-3',
              lab.is_critical ? 'border-destructive/50 bg-destructive/10' : 'border-border'
            )}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{lab.test_name}</span>
                {lab.is_critical && (
                  <Badge className="bg-destructive text-destructive-foreground">CRITICAL</Badge>
                )}
              </div>
              <p className={cn(
                'mt-1 text-lg font-bold',
                lab.is_critical ? 'text-destructive' : 'text-foreground'
              )}>
                {lab.value} {lab.unit}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Reference: {lab.reference_range}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
