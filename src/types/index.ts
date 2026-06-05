export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type AcuityTrend = 'improving' | 'stable' | 'worsening';
export type EngagementLevel = 'high' | 'medium' | 'low';

export type PageId =
  | 'overview'
  | 'ask-mydata'
  | 'clinical-notes'
  | 'structured-extraction'
  | 'cohorts'
  | 'trends'
  | 'patient-detail'
  | 'audit-trail';

export interface Patient {
  id: string;
  name: string;
  age: number;
  cohort: string;
  clinician: string;
  riskLevel: RiskLevel;
  acuityTrend: AcuityTrend;
  themes: string[];
  lastVisit: string;
  engagementLevel: EngagementLevel;
  noteCount: number;
  suggestedAction: string;
}

export interface ExtractedSignals {
  symptoms: string[];
  anxietyTrend: string;
  depressionTrend: string;
  sleepQuality: string;
  medicationAdherence: string;
  appointmentAdherence: string;
  riskFlags: string[];
  protectiveFactors: string[];
  treatmentResponse: string;
  suggestedFollowUp: string;
  acuityTrend: string;
  confidenceScore: number;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  date: string;
  clinician: string;
  cohort: string;
  riskLevel: RiskLevel;
  themes: string[];
  excerpt: string;
  fullText: string;
  tags: string[];
  signals: ExtractedSignals;
}

export interface CohortGroup {
  id: string;
  name: string;
  description: string;
  patientCount: number;
  noteCount: number;
  confidence: number;
  color: string;
  colorDark: string;
  suggestedAction: string;
  trend: 'improving' | 'stable' | 'worsening';
}

export interface AuditEntry {
  id: string;
  query: string;
  sourceNotes: number;
  patientsAffected: number;
  confidence: string;
  generatedAt: string;
  action: string;
  sources: SourceExcerpt[];
}

export interface SourceExcerpt {
  patientId: string;
  date: string;
  clinician: string;
  excerpt: string;
  signals: string[];
}

export interface TrendPoint {
  month: string;
  value: number;
}
