import { DailyLog, RagStatus, RedFlagSymptom } from '../types/clinical';

export interface RagEvaluation {
  status: RagStatus;
  reason: string;
  shouldCreateAlert: boolean;
  alertSeverity?: 'red' | 'amber';
}

const RED_FLAG_LABELS: Record<RedFlagSymptom, string> = {
  fever: 'Post-op fever reported',
  wound_drainage: 'Incision redness/drainage noted',
  calf_pain: 'Acute calf pain/tightness (DVT screen)',
  sudden_numbness: 'New distal numbness reported',
};

export function evaluateRagStatus(log: DailyLog): RagEvaluation {
  const adherencePct =
    log.totalPrescribed > 0
      ? Math.round((log.completedExerciseIds.length / log.totalPrescribed) * 100)
      : 100;

  if (log.redFlags.length > 0) {
    const flagSummary = log.redFlags.map((f) => RED_FLAG_LABELS[f]).join(', ');
    return {
      status: 'red',
      reason: `Clinical red flag: ${flagSummary}`,
      shouldCreateAlert: true,
      alertSeverity: 'red',
    };
  }

  if (log.painScore >= 7) {
    return {
      status: 'red',
      reason: `Severe pain score (${log.painScore}/10) logged on POD-${log.postOpDay}`,
      shouldCreateAlert: true,
      alertSeverity: 'red',
    };
  }

  if (log.swellingLevel === 'severe') {
    return {
      status: 'red',
      reason: `Severe surgical-site swelling reported on POD-${log.postOpDay}`,
      shouldCreateAlert: true,
      alertSeverity: 'red',
    };
  }

  if (log.painScore >= 4 || log.swellingLevel === 'moderate') {
    const details = [
      log.painScore >= 4 ? `Pain ${log.painScore}/10` : null,
      log.swellingLevel === 'moderate' ? 'Moderate swelling' : null,
    ]
      .filter(Boolean)
      .join(' • ');
    return {
      status: 'amber',
      reason: `${details} — physiotherapist review recommended`,
      shouldCreateAlert: true,
      alertSeverity: 'amber',
    };
  }

  if (adherencePct < 60) {
    return {
      status: 'amber',
      reason: `Low exercise adherence (${adherencePct}%) on POD-${log.postOpDay}`,
      shouldCreateAlert: true,
      alertSeverity: 'amber',
    };
  }

  return {
    status: 'green',
    reason: `On track: Pain ${log.painScore}/10, ${adherencePct}% exercises completed, ${log.walkingMinutes} min walk`,
    shouldCreateAlert: false,
  };
}

export function getAdherencePercent(log: DailyLog): number {
  if (log.totalPrescribed <= 0) return 0;
  return Math.round((log.completedExerciseIds.length / log.totalPrescribed) * 100);
}
