import React, { useState } from 'react';
import { Dumbbell, Plus, Trash2 } from 'lucide-react';
import { ExerciseItem } from '../../types/clinical';

interface ExercisePrescriptionEditorProps {
  patientName: string;
  exercises: ExerciseItem[];
  onSaveExercises: (updated: ExerciseItem[]) => void;
}

export const ExercisePrescriptionEditor: React.FC<
  ExercisePrescriptionEditorProps
> = ({ patientName, exercises, onSaveExercises }) => {
  const [name, setName] = useState('');
  const [reps, setReps] = useState('10 reps');
  const [setsInput, setSetsInput] = useState('2');
  const [instructions, setInstructions] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const parsedSets = Number(setsInput);
    const clampedSets = Number.isFinite(parsedSets)
      ? Math.max(1, Math.min(5, Math.round(parsedSets)))
      : 2;
    const item: ExerciseItem = {
      id: `ex-custom-${Date.now()}`,
      name: name.trim(),
      targetSets: clampedSets,
      targetReps: reps.trim() || '10 reps',
      instructions:
        instructions.trim() ||
        'Perform gently within pain-free range as guided by your physiotherapist.',
      phase: 'Days 15–45',
    };
    onSaveExercises([...exercises, item]);
    setName('');
    setInstructions('');
  };

  return (
    <div className="border-t border-slate-100 pt-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-4 w-4 text-teal-600" />
          <h3 className="text-sm font-bold text-navy-900">
            Prescribed Exercises ({exercises.length})
          </h3>
        </div>
        <span className="text-[11px] font-medium text-teal-700">
          Syncs live to {patientName}&apos;s QR Portal
        </span>
      </div>

      <div className="space-y-2">
        {exercises.map((ex) => (
          <div
            key={ex.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs"
          >
            <div className="min-w-0">
              <p className="truncate font-bold text-navy-900">{ex.name}</p>
              <p className="font-mono text-[11px] text-slate-500">
                {ex.targetSets} sets × {ex.targetReps}
              </p>
            </div>
            {exercises.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onSaveExercises(exercises.filter((item) => item.id !== ex.id))
                }
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                aria-label={`Remove ${ex.name}`}
                title="Remove exercise"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
        <input
          type="text"
          aria-label="New exercise name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add exercise (e.g., Seated Knee Bend)"
          className="min-h-[36px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none sm:col-span-5"
        />
        <input
          type="text"
          inputMode="numeric"
          value={setsInput}
          onChange={(e) => setSetsInput(e.target.value)}
          aria-label="Target sets"
          className="min-h-[36px] rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs focus:border-teal-500 focus:outline-none sm:col-span-2"
        />
        <input
          type="text"
          aria-label="Target reps"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          placeholder="10 reps"
          className="min-h-[36px] rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs focus:border-teal-500 focus:outline-none sm:col-span-3"
        />
        <button
          type="submit"
          className="btn-secondary min-h-[36px] px-3 py-1.5 text-xs sm:col-span-2"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>
    </div>
  );
};
