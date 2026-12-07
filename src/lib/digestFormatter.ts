import { Patient } from '../types/clinical';
import { getAdherencePercent } from './ragEngine';

export interface WhatsAppDigestData {
  timestamp: string;
  recipientLabel: string;
  statusTag: string;
  headerLine: string;
  metricsLines: string[];
  clinicalNoteLine: string;
  footerLine: string;
}

export function buildWhatsAppDigest(
  patient: Patient,
  overrideStatus?: 'green' | 'amber' | 'red'
): WhatsAppDigestData {
  const latestLog = patient.logs[patient.logs.length - 1];
  const effectiveStatus = overrideStatus ?? patient.ragStatus;
  const totalCount = latestLog ? latestLog.totalPrescribed : patient.exercises.length;
  const aid = latestLog ? latestLog.mobilityAid : 'Walker';

  let completedCount = latestLog ? latestLog.completedExerciseIds.length : 0;
  let adherence = latestLog ? getAdherencePercent(latestLog) : 0;
  let walkMins = latestLog ? latestLog.walkingMinutes : 0;
  let pain = latestLog ? latestLog.painScore : 2;
  let swelling: string = latestLog ? latestLog.swellingLevel : 'mild';

  if (overrideStatus === 'green') {
    completedCount = totalCount;
    adherence = 100;
    walkMins = patient.walkingTargetMinutes;
    pain = 2;
    swelling = 'mild';
  } else if (overrideStatus === 'amber') {
    completedCount = Math.max(1, Math.floor(totalCount / 2));
    adherence = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 50;
    walkMins = Math.max(8, Math.round(patient.walkingTargetMinutes * 0.6));
    pain = 5;
    swelling = 'moderate';
  } else if (overrideStatus === 'red') {
    completedCount = Math.min(1, totalCount);
    adherence = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 25;
    walkMins = 4;
    pain = 8;
    swelling = 'severe';
  }

  const statusTag =
    effectiveStatus === 'green'
      ? '🟢 STATUS: GREEN (ON TRACK)'
      : effectiveStatus === 'amber'
      ? '🟡 STATUS: AMBER (MONITORING)'
      : '🔴 STATUS: RED (CLINICAL REVIEW)';

  const statusExplanation =
    effectiveStatus === 'green'
      ? `Dr. ${patient.physiotherapistName.replace(/^Dr\.\s*/i, '')}'s team reviewed today's check-in. Recovery milestones are progressing safely.`
      : effectiveStatus === 'amber'
      ? `Slight elevation noted today. Assigned physiotherapist (${patient.physiotherapistName}) has queued a routine check-in call.`
      : `Priority review triggered from today's caregiver update. Hospital triage team (${patient.hospitalName}) has been alerted for follow-up.`;

  return {
    timestamp: '6:00 PM IST',
    recipientLabel: `${patient.familyMemberName} (${patient.familyRelation})`,
    statusTag,
    headerLine: `*RehabGuard 6 PM Recovery Digest*\nPatient: *${patient.name}* (Day ${patient.postOpDay} of 90 • ${patient.surgeryType})`,
    metricsLines: [
      `✅ Exercises: ${completedCount}/${totalCount} completed (${adherence}%)`,
      `🚶 Walking: ${walkMins} / ${patient.walkingTargetMinutes} mins (${aid})`,
      `🩺 Pain & Swelling: Pain ${pain}/10 • ${swelling} swelling`,
    ],
    clinicalNoteLine: statusExplanation,
    footerLine: 'Simulated 6 PM WhatsApp Digest Preview • Your Recovery. Our Responsibility.',
  };
}
