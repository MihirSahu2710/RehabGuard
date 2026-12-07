import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { NewPatientInput, SurgeryType } from '../../types/clinical';
import { StatusBanner } from '../shared/StatusBanner';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';
import { Button, Input, Select } from '../ui';

const SURGERY_OPTIONS: SurgeryType[] = [
  'Total Knee Replacement (TKR)',
  'Total Hip Replacement (THR)',
  'ACL Reconstruction',
  'Lumbar Spine ORIF',
  'Proximal Femur Fixation',
];

interface EnrollPatientModalProps {
  open: boolean;
  onClose: () => void;
  onEnroll: (input: NewPatientInput) => void;
}

export const EnrollPatientModal: React.FC<EnrollPatientModalProps> = ({
  open,
  onClose,
  onEnroll,
}) => {
  const prefersReduced = useReducedMotion();
  const [name, setName] = useState('');
  const [ageInput, setAgeInput] = useState('65');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [city, setCity] = useState('Pune');
  const [hospitalName, setHospitalName] = useState('Sahyadri Ortho Care (Demo)');
  const [surgeryType, setSurgeryType] = useState<SurgeryType>(
    'Total Knee Replacement (TKR)'
  );
  const [walkingTargetInput, setWalkingTargetInput] = useState('15');
  const [caregiverName, setCaregiverName] = useState('');
  const [familyMemberName, setFamilyMemberName] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setError(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !caregiverName.trim()) {
      setError(
        'Patient name and primary caregiver name are required to generate a discharge QR.'
      );
      return;
    }
    const parsedAge = ageInput.trim() === '' ? NaN : Number(ageInput);
    const parsedWalk =
      walkingTargetInput.trim() === '' ? 15 : Number(walkingTargetInput);
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 115) {
      setError('Please enter a valid patient age between 1 and 115.');
      return;
    }

    setError(null);
    setEnrolling(true);
    setTimeout(() => {
      onEnroll({
        name: name.trim(),
        age: Math.round(parsedAge),
        gender,
        city: city.trim() || 'Pune',
        surgeryType,
        hospitalName: hospitalName.trim() || 'Sahyadri Ortho Care (Demo)',
        surgeonName: 'Dr. Arvind Deshpande',
        physiotherapistName: 'Dr. Sneha Kulkarni, PT',
        caregiverName: caregiverName.trim(),
        caregiverRelation: 'Family Caregiver',
        familyMemberName: familyMemberName.trim() || 'Family Contact',
        familyRelation: 'Son/Daughter',
        walkingTargetMinutes: Math.max(
          5,
          Math.min(60, Number.isFinite(parsedWalk) ? Math.round(parsedWalk) : 15)
        ),
      });
      setEnrolling(false);
      setName('');
      setCaregiverName('');
      setFamilyMemberName('');
    }, 220);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enroll-modal-title"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-saas-lg"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 id="enroll-modal-title" className="text-lg font-bold text-navy-900">
                  Enroll Fictional Discharge Patient
                </h3>
                <p className="text-xs text-[#64748B]">
                  Generates a live demo Caregiver QR card immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onClose();
                }}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              {error && (
                <StatusBanner
                  type="error"
                  title="Check Required Fields"
                  message={error}
                  onDismiss={() => setError(null)}
                />
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <Input
                    label="Patient Full Name *"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Mohan Verma"
                  />
                </div>
                <div className="sm:col-span-1">
                  <Input
                    label="Age"
                    type="text"
                    inputMode="numeric"
                    value={ageInput}
                    onChange={(e) => setAgeInput(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Select
                    label="Gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Select
                    label="Orthopedic Surgery"
                    value={surgeryType}
                    onChange={(e) => setSurgeryType(e.target.value as SurgeryType)}
                  >
                    {SURGERY_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
                <Input
                  label="Walk Goal (m)"
                  type="text"
                  inputMode="numeric"
                  value={walkingTargetInput}
                  onChange={(e) => setWalkingTargetInput(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="City"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <Input
                  label="Discharging Hospital (Demo)"
                  type="text"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Primary Caregiver Name *"
                  type="text"
                  value={caregiverName}
                  onChange={(e) => setCaregiverName(e.target.value)}
                  placeholder="e.g., Asha Verma"
                />
                <Input
                  label="Family Digest Recipient"
                  type="text"
                  value={familyMemberName}
                  onChange={(e) => setFamilyMemberName(e.target.value)}
                  placeholder="e.g., Siddharth Verma"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setError(null);
                    onClose();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={enrolling}>
                  Create Patient &amp; QR
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
