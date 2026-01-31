'use client';

import { useState, useCallback } from 'react';
import { Header } from '@/components/dashboard/header';
import { HospitalStats } from '@/components/dashboard/hospital-stats';
import { PatientQueue } from '@/components/dashboard/patient-queue';
import { PatientDetails } from '@/components/dashboard/patient-details';
import { DecisionPanel } from '@/components/dashboard/decision-panel';
import { AlertsPanel } from '@/components/dashboard/alerts-panel';
import { EventTimeline } from '@/components/dashboard/event-timeline';
import { NotificationDispatch } from '@/components/dashboard/notification-dispatch';
import { mockWorldState, mockPatients, mockAlerts, mockDecisions, mockNotifications } from '@/lib/mock-data';
import type { Patient, SystemAlert } from '@/lib/types';

export default function Dashboard() {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(mockPatients[3]); // Maria Garcia - critical
  const [alerts, setAlerts] = useState<SystemAlert[]>(mockAlerts);

  const handleSelectPatient = useCallback((patient: Patient) => {
    setSelectedPatient(patient);
  }, []);

  const handleAcknowledgeAlert = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
  }, []);

  const handleDismissAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
  }, []);

  const handleApproveDecision = useCallback(() => {
    // In a real app, this would send the approval to the backend
    console.log('Decision approved for patient:', selectedPatient?.patient_id);
  }, [selectedPatient]);

  const handleRejectDecision = useCallback(() => {
    // In a real app, this would open a modal for override options
    console.log('Decision overridden for patient:', selectedPatient?.patient_id);
  }, [selectedPatient]);

  // Get decision for selected patient
  const currentDecision = selectedPatient
    ? mockDecisions.find((d) => d.patient_id === selectedPatient.patient_id)
    : null;

  const unacknowledgedAlertCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header alertCount={unacknowledgedAlertCount} />
      
      <main className="flex-1 p-4 lg:p-6">
        {/* Hospital Stats */}
        <section className="mb-6">
          <HospitalStats worldState={mockWorldState} />
        </section>

        {/* Main Grid */}
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
          {/* Patient Queue - Left Column */}
          <div className="lg:col-span-3">
            <div className="sticky top-6 h-[calc(100vh-16rem)]">
              <PatientQueue
                patients={mockPatients}
                onSelectPatient={handleSelectPatient}
                selectedPatientId={selectedPatient?.patient_id}
              />
            </div>
          </div>

          {/* Center Column - Patient Details & Decision */}
          <div className="space-y-4 lg:col-span-5 lg:space-y-6">
            {selectedPatient ? (
              <>
                <PatientDetails patient={selectedPatient} />
                
                {currentDecision && (
                  <DecisionPanel
                    decision={currentDecision}
                    patientName={selectedPatient.name}
                    onApprove={handleApproveDecision}
                    onReject={handleRejectDecision}
                  />
                )}

                <EventTimeline
                  events={selectedPatient.recent_events}
                  patientName={selectedPatient.name}
                />
              </>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border bg-card">
                <p className="text-muted-foreground">Select a patient to view details</p>
              </div>
            )}
          </div>

          {/* Right Column - Alerts & Notifications */}
          <div className="lg:col-span-4 space-y-4 lg:space-y-6">
            <AlertsPanel
              alerts={alerts}
              onAcknowledge={handleAcknowledgeAlert}
              onDismiss={handleDismissAlert}
            />
            <NotificationDispatch notifications={mockNotifications} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card px-6 py-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>ACOS v1.0 - Adaptive Care Orchestration System</span>
          <span>
            Last sync: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </footer>
    </div>
  );
}
