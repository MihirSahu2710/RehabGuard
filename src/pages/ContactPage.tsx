import React, { useState } from 'react';
import { Loader2, Mail, MapPin, PhoneCall, Send, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { StatusBanner } from '../components/shared/StatusBanner';
import { RevealSection } from '../components/motion/MotionPrimitives';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Orthopedic Clinician / Hospital');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFeedback({
        type: 'error',
        message: 'Please enter your name before submitting.',
      });
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setFeedback({
        type: 'error',
        message: 'Please provide a valid email address.',
      });
      return;
    }
    if (message.trim().length < 10) {
      setFeedback({
        type: 'error',
        message: 'Please write a short message (at least 10 characters).',
      });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setFeedback({
        type: 'success',
        message: `Thank you, ${name.trim()}! Your demo inquiry under "${role}" has been recorded locally for this IEB Minor Project demonstration.`,
      });
      setName('');
      setEmail('');
      setMessage('');
    }, 280);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        badge="Contact & Demo Feedback"
        title="Get in Touch with the RehabGuard Team"
        subtitle="Questions about our 90-day post-operative coordination model, IEB Minor Project evaluation, or hospital B2B2C workflow? Send a simulated inquiry below."
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="card-surface space-y-5 p-6">
              <h2 className="text-lg font-extrabold text-navy-900">
                Project &amp; Demo Information
              </h2>
              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-bold text-navy-900">Demo Contact Email</p>
                    <p>team@rehabguard-demo.example</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70">
                    <PhoneCall className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-bold text-navy-900">Academic Track</p>
                    <p>IEB Minor Project 2026–27</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-bold text-navy-900">Focus Geography</p>
                    <p>Indian Orthopedic Hospitals &amp; Home Caregivers</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-teal-200/80 bg-teal-50/70 p-4 text-xs text-teal-950">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                  Demonstration MVP Transparency
                </div>
                <p className="mt-1 leading-relaxed text-slate-700">
                  This form simulates inquiry submission for project walkthroughs. No real
                  hospital systems, WhatsApp endpoints, or external email servers are
                  connected.
                </p>
              </div>
            </div>
          </div>

          <div className="card-surface p-7 lg:col-span-7">
            <h2 className="text-xl font-extrabold text-navy-900">Send a Message</h2>
            <p className="mt-1 text-xs text-slate-500">
              All fields marked * are validated before submission.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  I am inquiring as a
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                >
                  <option value="Orthopedic Clinician / Hospital">
                    Orthopedic Clinician / Hospital
                  </option>
                  <option value="Physiotherapist">Physiotherapist</option>
                  <option value="IEB Evaluator / Mentor">IEB Evaluator / Mentor</option>
                  <option value="Patient / Family Member">Patient / Family Member</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Message *
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share feedback or ask about RehabGuard's post-op recovery flow..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              {feedback && (
                <StatusBanner
                  type={feedback.type}
                  title={
                    feedback.type === 'success'
                      ? 'Demo Message Submitted'
                      : 'Please Fix Form Errors'
                  }
                  message={feedback.message}
                  onDismiss={() => setFeedback(null)}
                />
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary py-3 px-6"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Inquiry
                  </>
                )}
              </button>
            </form>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
