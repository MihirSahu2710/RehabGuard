import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ClinicalAlert,
  DailyLog,
  ExerciseItem,
  NewDailyLogInput,
  NewPatientInput,
  Patient,
  PhysioFollowUp,
} from '../types/clinical';
import { evaluateRagStatus } from './ragEngine';
import {
  EXERCISE_TEMPLATES,
  INITIAL_ALERTS,
  INITIAL_FOLLOWUPS,
  INITIAL_PATIENTS,
} from './seedData';

const STORAGE_KEY = 'rehabguard_mvp_clinical_state_v1';

interface ClinicalState {
  patients: Patient[];
  alerts: ClinicalAlert[];
  followUps: PhysioFollowUp[];
}

interface ClinicalContextValue extends ClinicalState {
  resetCounter: number;
  getPatientByToken: (token: string) => Patient | undefined;
  getPatientById: (id: string) => Patient | undefined;
  submitDailyLog: (input: NewDailyLogInput) => {
    ok: boolean;
    message: string;
    ragStatus?: Patient['ragStatus'];
  };
  updateAlertStatus: (
    alertId: string,
    status: ClinicalAlert['status'],
    resolutionNote?: string
  ) => void;
  addFollowUp: (followUp: Omit<PhysioFollowUp, 'id'>) => void;
  toggleFollowUpStatus: (followUpId: string) => void;
  enrollDemoPatient: (input: NewPatientInput) => Patient;
  updatePatientExercises: (patientId: string, exercises: ExerciseItem[]) => void;
  resetDemoData: () => void;
}

const ClinicalContext = createContext<ClinicalContextValue | null>(null);

function loadInitialState(): ClinicalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClinicalState;
      if (Array.isArray(parsed.patients) && parsed.patients.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to seed data if storage is unavailable or corrupted
  }
  return {
    patients: INITIAL_PATIENTS,
    alerts: INITIAL_ALERTS,
    followUps: INITIAL_FOLLOWUPS,
  };
}

export const ClinicalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ClinicalState>(loadInitialState);
  const [resetCounter, setResetCounter] = useState(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in demo environment
    }
  }, [state]);

  const getPatientByToken = useCallback(
    (token: string) => stateRef.current.patients.find((p) => p.token === token),
    []
  );

  const getPatientById = useCallback(
    (id: string) => stateRef.current.patients.find((p) => p.id === id),
    []
  );

  const submitDailyLog = useCallback((input: NewDailyLogInput) => {
    const patient = stateRef.current.patients.find((p) => p.id === input.patientId);
    if (!patient) {
      return { ok: false, message: 'Patient record not found for this QR code.' };
    }
    if (input.walkingMinutes < 0 || input.walkingMinutes > 240) {
      return {
        ok: false,
        message: 'Please enter valid walking minutes between 0 and 240.',
      };
    }

    const now = new Date();
    const todayIso = now.toISOString().slice(0, 10);
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newLog: DailyLog = {
      id: `${patient.id}-log-${Date.now()}`,
      patientId: patient.id,
      date: todayIso,
      postOpDay: patient.postOpDay,
      completedExerciseIds: input.completedExerciseIds,
      totalPrescribed: patient.exercises.length,
      walkingMinutes: input.walkingMinutes,
      walkingTargetMinutes: patient.walkingTargetMinutes,
      mobilityAid: input.mobilityAid,
      painScore: input.painScore,
      swellingLevel: input.swellingLevel,
      redFlags: input.redFlags,
      caregiverNote: input.caregiverNote.trim() || 'Daily recovery log submitted via QR portal.',
      loggedBy: patient.caregiverName,
      loggedAt: `Today, ${timeLabel}`,
    };

    const evaluation = evaluateRagStatus(newLog);

    setState((prev) => {
      const updatedPatients = prev.patients.map((p) => {
        if (p.id !== patient.id) return p;
        const filteredLogs = p.logs.filter((l) => l.date !== todayIso);
        return {
          ...p,
          ragStatus: evaluation.status,
          ragReason: evaluation.reason,
          logs: [...filteredLogs, newLog],
        };
      });

      let updatedAlerts = prev.alerts;
      if (evaluation.shouldCreateAlert && evaluation.alertSeverity) {
        const newAlert: ClinicalAlert = {
          id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
          patientId: patient.id,
          severity: evaluation.alertSeverity,
          triggerReason: evaluation.reason,
          status: 'open',
          createdAt: `Today, ${timeLabel}`,
        };
        updatedAlerts = [newAlert, ...prev.alerts];
      }

      return {
        ...prev,
        patients: updatedPatients,
        alerts: updatedAlerts,
      };
    });

    return {
      ok: true,
      ragStatus: evaluation.status,
      message:
        evaluation.status === 'red'
          ? 'Daily update saved. Red-status alert flagged in the Clinician Demo Dashboard.'
          : evaluation.status === 'amber'
          ? 'Daily update saved. Amber monitoring notice queued for physiotherapist review.'
          : 'Daily recovery update saved! Status is Green (On Track) and reflected in Family & Clinician portals.',
    };
  }, []);

  const updateAlertStatus = useCallback((
    alertId: string,
    status: ClinicalAlert['status'],
    resolutionNote?: string
  ) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === alertId
          ? {
              ...a,
              status,
              resolvedBy: status === 'resolved' ? 'Demo Clinician Team' : a.resolvedBy,
              resolutionNote: resolutionNote ?? a.resolutionNote,
            }
          : a
      ),
    }));
  }, []);

  const addFollowUp = useCallback((followUp: Omit<PhysioFollowUp, 'id'>) => {
    const entry: PhysioFollowUp = {
      ...followUp,
      id: `FU-${Math.floor(400 + Math.random() * 599)}`,
    };
    setState((prev) => ({
      ...prev,
      followUps: [entry, ...prev.followUps],
    }));
  }, []);

  const toggleFollowUpStatus = useCallback((followUpId: string) => {
    setState((prev) => ({
      ...prev,
      followUps: prev.followUps.map((f) =>
        f.id === followUpId
          ? { ...f, status: f.status === 'completed' ? 'scheduled' : 'completed' }
          : f
      ),
    }));
  }, []);

  const enrollDemoPatient = useCallback((input: NewPatientInput): Patient => {
    const idNum = 107 + stateRef.current.patients.length;
    const id = `RG-2026-${idNum}`;
    const slug = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 14);
    const token = `demo-${slug || 'patient'}-${idNum}`;
    const exercises = EXERCISE_TEMPLATES[input.surgeryType];
    const todayIso = new Date().toISOString().slice(0, 10);

    const starterLog: DailyLog = {
      id: `${id}-log-1`,
      patientId: id,
      date: todayIso,
      postOpDay: 1,
      completedExerciseIds: exercises.slice(0, 2).map((e) => e.id),
      totalPrescribed: exercises.length,
      walkingMinutes: Math.max(5, Math.round(input.walkingTargetMinutes * 0.5)),
      walkingTargetMinutes: input.walkingTargetMinutes,
      mobilityAid: 'Walker',
      painScore: 3,
      swellingLevel: 'mild',
      redFlags: [],
      caregiverNote: 'Discharged today with RehabGuard QR care packet.',
      loggedBy: input.caregiverName,
      loggedAt: 'Today, Discharge Desk',
    };

    const newPatient: Patient = {
      id,
      token,
      name: input.name,
      age: input.age,
      gender: input.gender,
      city: input.city,
      surgeryType: input.surgeryType,
      hospitalName: input.hospitalName,
      surgeonName: input.surgeonName,
      physiotherapistName: input.physiotherapistName,
      dischargeDate: todayIso,
      postOpDay: 1,
      bundleTier: '90-Day Recovery Bundle (₹4,000)',
      caregiverName: input.caregiverName,
      caregiverRelation: input.caregiverRelation,
      familyMemberName: input.familyMemberName,
      familyRelation: input.familyRelation,
      ragStatus: 'green',
      ragReason: 'Newly discharged — baseline POD-1 check-in recorded',
      walkingTargetMinutes: input.walkingTargetMinutes,
      targetMilestone: 'Safe indoor walking & early range of motion',
      exercises,
      logs: [starterLog],
    };

    setState((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
    }));

    return newPatient;
  }, []);

  const updatePatientExercises = useCallback((
    patientId: string,
    exercises: ExerciseItem[]
  ) => {
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId ? { ...p, exercises } : p
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh: ClinicalState = {
      patients: INITIAL_PATIENTS,
      alerts: INITIAL_ALERTS,
      followUps: INITIAL_FOLLOWUPS,
    };
    setState(fresh);
    setResetCounter((c) => c + 1);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<ClinicalContextValue>(
    () => ({
      ...state,
      resetCounter,
      getPatientByToken,
      getPatientById,
      submitDailyLog,
      updateAlertStatus,
      addFollowUp,
      toggleFollowUpStatus,
      enrollDemoPatient,
      updatePatientExercises,
      resetDemoData,
    }),
    [
      state,
      resetCounter,
      getPatientByToken,
      getPatientById,
      submitDailyLog,
      updateAlertStatus,
      addFollowUp,
      toggleFollowUpStatus,
      enrollDemoPatient,
      updatePatientExercises,
      resetDemoData,
    ]
  );

  return (
    <ClinicalContext.Provider value={value}>
      {children}
    </ClinicalContext.Provider>
  );
};

export function useClinicalStore() {
  const ctx = useContext(ClinicalContext);
  if (!ctx) {
    throw new Error('useClinicalStore must be used inside ClinicalProvider');
  }
  return ctx;
}
