// Adaptive Care Orchestration System Types

export interface WorldState {
  icu_occupancy_percent: number;
  waiting_room_count: number;
  available_nurses: number;
  current_shift_load: 'low' | 'medium' | 'high' | 'critical';
}

export interface VitalsData {
  heart_rate: number;
  blood_pressure_systolic: number;
  blood_pressure_diastolic: number;
  respiratory_rate: number;
  oxygen_saturation: number;
  temperature: number;
  gcs_score?: number;
}

export interface LabResult {
  test_name: string;
  value: number;
  unit: string;
  reference_range: string;
  is_critical: boolean;
}

export interface PatientEvent {
  timestamp: string;
  type: 'vitals' | 'lab_result' | 'assessment' | 'intervention' | 'decision';
  data: VitalsData | LabResult | Record<string, unknown>;
}

export interface Patient {
  patient_id: string;
  name: string;
  age: number;
  chief_complaint: string;
  arrival_time: string;
  current_location: 'waiting_room' | 'ed_bed' | 'observation' | 'icu';
  acuity_level: 1 | 2 | 3 | 4 | 5;
  risk_score: number;
  trend: 'stable' | 'improving' | 'deteriorating';
  recent_events: PatientEvent[];
  flags: string[];
}

export type DecisionAction = 
  | 'escalate_to_icu'
  | 'continue_observation'
  | 'escalate_priority'
  | 'request_consult'
  | 'reassess_in_30'
  | 'reassess_in_60'
  | 'discharge_ready';

// Devil's Advocate Module - Forces agent to argue against itself before finalizing decisions
export interface ClinicalRedTeam {
  skeptical_counterpoint: string; // The strongest argument AGAINST the recommended action
  defense_rebuttal: string; // Why the decision holds despite the counter-argument
}

export interface AgentDecision {
  patient_id: string;
  timestamp: string;
  recommended_action: DecisionAction;
  urgency: 'immediate' | 'soon' | 'routine';
  confidence: number;
  reasoning: string[];
  key_factors: string[];
  clinical_red_team: ClinicalRedTeam; // Required: Agent must defend its decision
  alternatives: {
    action: DecisionAction;
    reasoning: string;
  }[];
  requires_clinician_approval: boolean;
}

export interface SystemAlert {
  id: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  patient_id?: string;
  acknowledged: boolean;
}

export type RecipientRole = 'BEDSIDE_NURSE' | 'CHARGE_NURSE' | 'RRT_LEAD' | 'BED_MANAGER';
export type UrgencyFlag = 'ROUTINE' | 'ASAP' | 'STAT';
export type NotificationChannel = 'EMR_NOTE' | 'PAGER_TEXT' | 'HUD_ALERT';

export interface NotificationPayload {
  id: string;
  patient_id: string;
  decision_id: string;
  recipient_role: RecipientRole;
  urgency_flag: UrgencyFlag;
  channel: NotificationChannel;
  suggested_message: string; // SBAR style, < 25 words
  timestamp: string;
  sent: boolean;
  acknowledged_by?: string;
  acknowledged_at?: string;
}
