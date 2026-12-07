export type RagStatus = 'red' | 'amber' | 'green';

export type SwellingLevel = 'none' | 'mild' | 'moderate' | 'severe';

export type MobilityAid = 'Walker' | 'Cane' | 'Crutches' | 'Unassisted';

export type RedFlagSymptom = 'fever' | 'wound_drainage' | 'calf_pain' | 'sudden_numbness';

export type SurgeryType =
  | 'Total Knee Replacement (TKR)'
  | 'Total Hip Replacement (THR)'
  | 'ACL Reconstruction'
  | 'Lumbar Spine ORIF'
  | 'Proximal Femur Fixation';

export interface ExerciseItem {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  instructions: string;
  phase: 'Days 1–14' | 'Days 15–45' | 'Days 46–90';
}

export interface DailyLog {
  id: string;
  patientId: string;
  date: string; // YYYY-MM-DD
  postOpDay: number;
  completedExerciseIds: string[];
  totalPrescribed: number;
  walkingMinutes: number;
  walkingTargetMinutes: number;
  mobilityAid: MobilityAid;
  painScore: number; // 0 - 10
  swellingLevel: SwellingLevel;
  redFlags: RedFlagSymptom[];
  caregiverNote: string;
  loggedBy: string;
  loggedAt: string; // ISO string or readable time
}

export interface ClinicalAlert {
  id: string;
  patientId: string;
  severity: 'red' | 'amber';
  triggerReason: string;
  status: 'open' | 'acknowledged' | 'resolved';
  createdAt: string;
  resolvedBy?: string;
  resolutionNote?: string;
}

export interface PhysioFollowUp {
  id: string;
  patientId: string;
  scheduledDate: string;
  mode: 'Video Tele-Rehab' | 'Home Visit' | 'OPD Review';
  status: 'scheduled' | 'completed' | 'missed';
  physiotherapist: string;
  romDegrees?: string;
  clinicianNotes: string;
}

export interface Patient {
  id: string;
  token: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  city: string;
  surgeryType: SurgeryType;
  hospitalName: string;
  surgeonName: string;
  physiotherapistName: string;
  dischargeDate: string;
  postOpDay: number;
  bundleTier: '90-Day Recovery Bundle (₹4,000)' | 'Continuity Plan (₹699/mo)';
  caregiverName: string;
  caregiverRelation: string;
  familyMemberName: string;
  familyRelation: string;
  ragStatus: RagStatus;
  ragReason: string;
  walkingTargetMinutes: number;
  targetMilestone: string;
  exercises: ExerciseItem[];
  logs: DailyLog[];
}

export interface NewDailyLogInput {
  patientId: string;
  completedExerciseIds: string[];
  walkingMinutes: number;
  mobilityAid: MobilityAid;
  painScore: number;
  swellingLevel: SwellingLevel;
  redFlags: RedFlagSymptom[];
  caregiverNote: string;
}

export interface NewPatientInput {
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  city: string;
  surgeryType: SurgeryType;
  hospitalName: string;
  surgeonName: string;
  physiotherapistName: string;
  caregiverName: string;
  caregiverRelation: string;
  familyMemberName: string;
  familyRelation: string;
  walkingTargetMinutes: number;
}
