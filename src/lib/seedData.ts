import {
  ClinicalAlert,
  DailyLog,
  ExerciseItem,
  Patient,
  PhysioFollowUp,
  SurgeryType,
} from '../types/clinical';
import { evaluateRagStatus } from './ragEngine';

export const EXERCISE_TEMPLATES: Record<SurgeryType, ExerciseItem[]> = {
  'Total Knee Replacement (TKR)': [
    {
      id: 'ex-ankle',
      name: 'Ankle Pumps',
      targetSets: 3,
      targetReps: '15 reps',
      instructions: 'Point toes gently forward and pull back toward shin to boost circulation.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-quad',
      name: 'Isometric Quad Sets',
      targetSets: 3,
      targetReps: '10 holds (5s)',
      instructions: 'Press back of knee flat against the bed while tightening thigh muscle.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-heel',
      name: 'Assisted Heel Slides',
      targetSets: 2,
      targetReps: '10 reps',
      instructions: 'Slide heel slowly toward hip until mild stretch; do not force past sharp pain.',
      phase: 'Days 15–45',
    },
    {
      id: 'ex-slr',
      name: 'Straight Leg Raises',
      targetSets: 2,
      targetReps: '10 reps',
      instructions: 'Keep knee straight, lift leg 6 inches off bed, hold 3 seconds, lower gently.',
      phase: 'Days 15–45',
    },
  ],
  'Total Hip Replacement (THR)': [
    {
      id: 'ex-glute',
      name: 'Gluteal Squeezes',
      targetSets: 3,
      targetReps: '12 holds',
      instructions: 'Tighten buttock muscles gently for 5 seconds while lying flat.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-abduct',
      name: 'Supine Hip Abduction',
      targetSets: 2,
      targetReps: '10 reps',
      instructions: 'Slide operated leg smoothly out to the side keeping toes pointed upward.',
      phase: 'Days 15–45',
    },
    {
      id: 'ex-march',
      name: 'Supported Standing March',
      targetSets: 2,
      targetReps: '12 reps',
      instructions: 'Hold kitchen counter or walker; lift knee no higher than hip crease.',
      phase: 'Days 15–45',
    },
    {
      id: 'ex-ankle-hip',
      name: 'Ankle Pumps & Rotations',
      targetSets: 3,
      targetReps: '15 reps',
      instructions: 'Pump ankles hourly during waking hours to prevent stiffness.',
      phase: 'Days 1–14',
    },
  ],
  'ACL Reconstruction': [
    {
      id: 'ex-ext',
      name: 'Prone Knee Extension Hang',
      targetSets: 3,
      targetReps: '2 min hold',
      instructions: 'Ensure full knee straightening using towel roll under ankle.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-quad-acl',
      name: 'Quad Activation & Patellar Mobilization',
      targetSets: 3,
      targetReps: '15 reps',
      instructions: 'Activate thigh cleanly before progressing to standing weight shifts.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-mini-squat',
      name: 'Supported Mini Wall Squats',
      targetSets: 2,
      targetReps: '12 reps',
      instructions: 'Squat gently to 30–40° angle keeping knees aligned over second toe.',
      phase: 'Days 15–45',
    },
    {
      id: 'ex-balance',
      name: 'Single-Leg Weight Shift',
      targetSets: 2,
      targetReps: '30 sec x 3',
      instructions: 'Shift controlled weight onto operated leg near rail support.',
      phase: 'Days 46–90',
    },
  ],
  'Lumbar Spine ORIF': [
    {
      id: 'ex-pelvic',
      name: 'Supine Pelvic Tilts',
      targetSets: 2,
      targetReps: '10 reps',
      instructions: 'Flatten lower back gently against mattress using core bracing.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-heel-spine',
      name: 'Alternating Heel Slides',
      targetSets: 2,
      targetReps: '10 reps/side',
      instructions: 'Keep spine neutral without twisting pelvis.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-bird-dog',
      name: 'Modified Core Bracing',
      targetSets: 2,
      targetReps: '8 holds (5s)',
      instructions: 'Gentle abdominal brace while breathing steadily.',
      phase: 'Days 15–45',
    },
  ],
  'Proximal Femur Fixation': [
    {
      id: 'ex-fem-ankle',
      name: 'Ankle Pumps',
      targetSets: 3,
      targetReps: '15 reps',
      instructions: 'Continuous ankle movement while resting in bed.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-fem-quad',
      name: 'Thigh Tightening Sets',
      targetSets: 3,
      targetReps: '10 reps',
      instructions: 'Press knee downward gently without hip flexion.',
      phase: 'Days 1–14',
    },
    {
      id: 'ex-fem-sit',
      name: 'Seated Knee Extension',
      targetSets: 2,
      targetReps: '10 reps',
      instructions: 'Straighten lower leg smoothly from chair edge with support.',
      phase: 'Days 15–45',
    },
  ],
};

function buildHistoricalLogs(
  patientId: string,
  currentPod: number,
  exercises: ExerciseItem[],
  walkingTarget: number,
  pattern: 'improving' | 'pain_spike' | 'low_adherence',
  caregiverName: string
): DailyLog[] {
  const daysCount = 10;
  const logs: DailyLog[] = [];
  const baseDate = new Date('2026-12-07T12:00:00');

  for (let i = daysCount - 1; i >= 0; i--) {
    const dayDate = new Date(baseDate);
    dayDate.setDate(baseDate.getDate() - i);
    const pod = Math.max(1, currentPod - i);
    const step = daysCount - 1 - i; // 0 (oldest) to 9 (today)

    let painScore = Math.max(1, Math.round(6 - step * 0.45));
    let swellingLevel: DailyLog['swellingLevel'] = step < 4 ? 'moderate' : 'mild';
    let completedCount = step < 3 ? Math.max(2, exercises.length - 1) : exercises.length;
    let walkingMinutes = Math.min(walkingTarget + 4, Math.round(6 + step * (walkingTarget / 10)));
    let redFlags: DailyLog['redFlags'] = [];

    if (pattern === 'pain_spike' && i === 0) {
      painScore = 8;
      swellingLevel = 'severe';
      completedCount = 1;
      walkingMinutes = 4;
      redFlags = ['calf_pain'];
    } else if (pattern === 'pain_spike' && i === 1) {
      painScore = 6;
      swellingLevel = 'moderate';
      completedCount = 2;
      walkingMinutes = 8;
    } else if (pattern === 'low_adherence' && i <= 2) {
      painScore = i === 0 ? 5 : 4;
      swellingLevel = i === 0 ? 'moderate' : 'mild';
      completedCount = i === 0 ? 1 : 2;
      walkingMinutes = Math.max(6, Math.round(walkingTarget * 0.45));
    }

    const completedExerciseIds = exercises.slice(0, completedCount).map((e) => e.id);

    logs.push({
      id: `${patientId}-log-${pod}`,
      patientId,
      date: dayDate.toISOString().slice(0, 10),
      postOpDay: pod,
      completedExerciseIds,
      totalPrescribed: exercises.length,
      walkingMinutes,
      walkingTargetMinutes: walkingTarget,
      mobilityAid: pod > 25 ? 'Cane' : 'Walker',
      painScore,
      swellingLevel,
      redFlags,
      caregiverNote:
        i === 0 && pattern === 'pain_spike'
          ? 'Patient felt sudden pain behind knee and tightness in calf after standing.'
          : i === 0 && pattern === 'low_adherence'
          ? 'Skipped afternoon exercises due to fatigue and mild knee warmth.'
          : 'Completed morning routine comfortably after warm compress.',
      loggedBy: caregiverName,
      loggedAt: i === 0 ? 'Today, 4:45 PM' : `${i}d ago`,
    });
  }

  return logs;
}

const rawPatients: Array<Omit<Patient, 'ragStatus' | 'ragReason'>> = [
  {
    id: 'RG-2026-101',
    token: 'tkr-ramesh-101',
    name: 'Ramesh Kulkarni',
    age: 68,
    gender: 'Male',
    city: 'Pune',
    surgeryType: 'Total Knee Replacement (TKR)',
    hospitalName: 'Sahyadri Ortho Care (Demo)',
    surgeonName: 'Dr. Arvind Deshpande',
    physiotherapistName: 'Dr. Sneha Kulkarni, PT',
    dischargeDate: '2026-11-19',
    postOpDay: 18,
    bundleTier: '90-Day Recovery Bundle (₹4,000)',
    caregiverName: 'Sunita Kulkarni',
    caregiverRelation: 'Spouse',
    familyMemberName: 'Rohan Kulkarni',
    familyRelation: 'Son (Bengaluru)',
    walkingTargetMinutes: 20,
    targetMilestone: 'Walk 20 mins with walker & achieve 95° knee flexion',
    exercises: EXERCISE_TEMPLATES['Total Knee Replacement (TKR)'],
    logs: buildHistoricalLogs(
      'RG-2026-101',
      18,
      EXERCISE_TEMPLATES['Total Knee Replacement (TKR)'],
      20,
      'improving',
      'Sunita Kulkarni'
    ),
  },
  {
    id: 'RG-2026-102',
    token: 'tkr-meenakshi-102',
    name: 'Meenakshi Iyer',
    age: 72,
    gender: 'Female',
    city: 'Chennai',
    surgeryType: 'Total Knee Replacement (TKR)',
    hospitalName: 'Apollo Reach Demo Unit',
    surgeonName: 'Dr. Karthik Subramanian',
    physiotherapistName: 'Dr. Priya Nair, PT',
    dischargeDate: '2026-11-23',
    postOpDay: 14,
    bundleTier: '90-Day Recovery Bundle (₹4,000)',
    caregiverName: 'Lakshmi Raman',
    caregiverRelation: 'Home Nurse',
    familyMemberName: 'Vikram Iyer',
    familyRelation: 'Son (Mumbai)',
    walkingTargetMinutes: 15,
    targetMilestone: 'Safe indoor walker ambulation & swelling control',
    exercises: EXERCISE_TEMPLATES['Total Knee Replacement (TKR)'],
    logs: buildHistoricalLogs(
      'RG-2026-102',
      14,
      EXERCISE_TEMPLATES['Total Knee Replacement (TKR)'],
      15,
      'pain_spike',
      'Lakshmi Raman'
    ),
  },
  {
    id: 'RG-2026-103',
    token: 'thr-harpreet-103',
    name: 'Harpreet Singh Gill',
    age: 64,
    gender: 'Male',
    city: 'Chandigarh',
    surgeryType: 'Total Hip Replacement (THR)',
    hospitalName: 'Fortis Ortho Demo Center',
    surgeonName: 'Dr. Manpreet Bedi',
    physiotherapistName: 'Dr. Aman Grewal, PT',
    dischargeDate: '2026-11-12',
    postOpDay: 25,
    bundleTier: '90-Day Recovery Bundle (₹4,000)',
    caregiverName: 'Gurpreet Kaur',
    caregiverRelation: 'Daughter-in-law',
    familyMemberName: 'Simran Gill',
    familyRelation: 'Daughter (Delhi)',
    walkingTargetMinutes: 25,
    targetMilestone: 'Transition from walker to single-point cane',
    exercises: EXERCISE_TEMPLATES['Total Hip Replacement (THR)'],
    logs: buildHistoricalLogs(
      'RG-2026-103',
      25,
      EXERCISE_TEMPLATES['Total Hip Replacement (THR)'],
      25,
      'low_adherence',
      'Gurpreet Kaur'
    ),
  },
  {
    id: 'RG-2026-104',
    token: 'acl-ananya-104',
    name: 'Ananya Deshmukh',
    age: 29,
    gender: 'Female',
    city: 'Bengaluru',
    surgeryType: 'ACL Reconstruction',
    hospitalName: 'Manipal Sports Ortho (Demo)',
    surgeonName: 'Dr. Nikhil Rao',
    physiotherapistName: 'Dr. Pooja Hegde, PT',
    dischargeDate: '2026-10-30',
    postOpDay: 38,
    bundleTier: '90-Day Recovery Bundle (₹4,000)',
    caregiverName: 'Meera Deshmukh',
    caregiverRelation: 'Mother',
    familyMemberName: 'Sanjay Deshmukh',
    familyRelation: 'Father (Pune)',
    walkingTargetMinutes: 30,
    targetMilestone: 'Full knee extension (0°) & unassisted gait',
    exercises: EXERCISE_TEMPLATES['ACL Reconstruction'],
    logs: buildHistoricalLogs(
      'RG-2026-104',
      38,
      EXERCISE_TEMPLATES['ACL Reconstruction'],
      30,
      'improving',
      'Meera Deshmukh'
    ),
  },
  {
    id: 'RG-2026-105',
    token: 'spine-suresh-105',
    name: 'Suresh Nair',
    age: 57,
    gender: 'Male',
    city: 'Kochi',
    surgeryType: 'Lumbar Spine ORIF',
    hospitalName: 'Aster Spine & Ortho (Demo)',
    surgeonName: 'Dr. Rajesh Menon',
    physiotherapistName: 'Dr. Divya Thomas, PT',
    dischargeDate: '2026-11-05',
    postOpDay: 32,
    bundleTier: 'Continuity Plan (₹699/mo)',
    caregiverName: 'Usha Nair',
    caregiverRelation: 'Spouse',
    familyMemberName: 'Arjun Nair',
    familyRelation: 'Son (Hyderabad)',
    walkingTargetMinutes: 20,
    targetMilestone: 'Pain-free 20 min posture walks twice daily',
    exercises: EXERCISE_TEMPLATES['Lumbar Spine ORIF'],
    logs: buildHistoricalLogs(
      'RG-2026-105',
      32,
      EXERCISE_TEMPLATES['Lumbar Spine ORIF'],
      20,
      'improving',
      'Usha Nair'
    ),
  },
  {
    id: 'RG-2026-106',
    token: 'femur-kavita-106',
    name: 'Kavita Joshi',
    age: 74,
    gender: 'Female',
    city: 'Jaipur',
    surgeryType: 'Proximal Femur Fixation',
    hospitalName: 'Apex Trauma & Ortho (Demo)',
    surgeonName: 'Dr. Vivek Sharma',
    physiotherapistName: 'Dr. Neha Rathore, PT',
    dischargeDate: '2026-11-16',
    postOpDay: 21,
    bundleTier: '90-Day Recovery Bundle (₹4,000)',
    caregiverName: 'Mahesh Joshi',
    caregiverRelation: 'Spouse',
    familyMemberName: 'Nidhi Joshi',
    familyRelation: 'Daughter (Noida)',
    walkingTargetMinutes: 15,
    targetMilestone: 'Confident weight-bearing transfer & stair readiness',
    exercises: EXERCISE_TEMPLATES['Proximal Femur Fixation'],
    logs: buildHistoricalLogs(
      'RG-2026-106',
      21,
      EXERCISE_TEMPLATES['Proximal Femur Fixation'],
      15,
      'low_adherence',
      'Mahesh Joshi'
    ),
  },
];

export const INITIAL_PATIENTS: Patient[] = rawPatients.map((p) => {
  const latest = p.logs[p.logs.length - 1];
  const evalResult = evaluateRagStatus(latest);
  return {
    ...p,
    ragStatus: evalResult.status,
    ragReason: evalResult.reason,
  };
});

export const INITIAL_ALERTS: ClinicalAlert[] = [
  {
    id: 'ALT-901',
    patientId: 'RG-2026-102',
    severity: 'red',
    triggerReason:
      'Pain spiked to 8/10 with severe swelling & calf tightness reported on POD-14.',
    status: 'open',
    createdAt: 'Today, 4:45 PM',
  },
  {
    id: 'ALT-902',
    patientId: 'RG-2026-103',
    severity: 'amber',
    triggerReason:
      'Exercise adherence dropped to 25% (1/4) with Pain 5/10 and moderate swelling.',
    status: 'open',
    createdAt: 'Today, 3:10 PM',
  },
  {
    id: 'ALT-903',
    patientId: 'RG-2026-106',
    severity: 'amber',
    triggerReason: 'Exercise adherence dropped to 33% on POD-21; caregiver noted fatigue.',
    status: 'acknowledged',
    createdAt: 'Today, 1:20 PM',
  },
];

export const INITIAL_FOLLOWUPS: PhysioFollowUp[] = [
  {
    id: 'FU-301',
    patientId: 'RG-2026-102',
    scheduledDate: '2026-12-08 • 10:30 AM',
    mode: 'Video Tele-Rehab',
    status: 'scheduled',
    physiotherapist: 'Dr. Priya Nair, PT',
    romDegrees: '82° flexion',
    clinicianNotes: 'Urgent vascular & swelling inspection prior to advancing heel slides.',
  },
  {
    id: 'FU-302',
    patientId: 'RG-2026-101',
    scheduledDate: '2026-12-09 • 11:00 AM',
    mode: 'Video Tele-Rehab',
    status: 'scheduled',
    physiotherapist: 'Dr. Sneha Kulkarni, PT',
    romDegrees: '94° flexion',
    clinicianNotes: 'Progressing cleanly; evaluate readiness to reduce walker dependency.',
  },
  {
    id: 'FU-303',
    patientId: 'RG-2026-103',
    scheduledDate: '2026-12-08 • 4:00 PM',
    mode: 'Home Visit',
    status: 'scheduled',
    physiotherapist: 'Dr. Aman Grewal, PT',
    romDegrees: '88° hip flexion',
    clinicianNotes: 'Re-engage patient with simplified 2-exercise morning cadence.',
  },
  {
    id: 'FU-304',
    patientId: 'RG-2026-104',
    scheduledDate: '2026-12-05 • 5:00 PM',
    mode: 'OPD Review',
    status: 'completed',
    physiotherapist: 'Dr. Pooja Hegde, PT',
    romDegrees: '0°–125° ROM',
    clinicianNotes: 'Cleared for Phase 3 balance progressions; family digest remains Green.',
  },
];
