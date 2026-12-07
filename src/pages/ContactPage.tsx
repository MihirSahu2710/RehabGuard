import React, { useState } from 'react';
import { Mail, MapPin, PhoneCall, Send, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { StatusBanner } from '../components/shared/StatusBanner';
import { RevealSection } from '../components/motion/MotionPrimitives';
import { Button, Card, Container, Input, Select, Textarea } from '../components/ui';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Orthopedic Clinician / Hospital');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof fieldErrors = {};
    if (!name.trim()) nextErrors.name = 'Please enter your full name.';
    if (!email.includes('@') || !email.includes('.')) {
      nextErrors.email = 'Please provide a valid email address.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please write at least 10 characters.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFeedback({
        type: 'error',
        message:
          nextErrors.name ??
          nextErrors.email ??
          nextErrors.message ??
          'Please fix the highlighted fields.',
      });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setFieldErrors({});
      setFeedback({
        type: 'success',
        message: `Thank you, ${name.trim()}! Your demo inquiry under "${role}" has been recorded locally for this IEB Minor Project demonstration.`,
      });
      setName('');
      setEmail('');
      setMessage('');
    }, 220);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        badge="Contact & Demo Feedback"
        title="Get in Touch with the RehabGuard Team"
        subtitle="Questions about our 90-day post-operative coordination model, IEB Minor Project evaluation, or hospital B2B2C workflow? Send a simulated inquiry below."
      />

      <Container className="py-16">
        <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Card padding="md" className="space-y-5">
              <h2 className="type-h3 text-navy-900">Project &amp; Demo Information</h2>
              <div className="space-y-4 text-sm text-[#64748B]">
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

              <div className="rounded-xl border border-teal-200/80 bg-mint-100/70 p-4 text-xs text-navy-900">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                  Demonstration MVP Transparency
                </div>
                <p className="mt-1 leading-relaxed text-[#64748B]">
                  This form simulates inquiry submission for project walkthroughs. No real
                  hospital systems, WhatsApp endpoints, or external email servers are
                  connected.
                </p>
              </div>
            </Card>
          </div>

          <Card padding="lg" className="lg:col-span-7">
            <h2 className="type-h3 text-navy-900">Send a Message</h2>
            <p className="mt-1 text-xs text-[#64748B]">
              All fields marked * are validated before submission.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name *"
                  type="text"
                  value={name}
                  error={fieldErrors.name}
                  success={!fieldErrors.name && name.trim().length > 1 ? 'Looks good' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((f) => ({ ...f, name: undefined }));
                  }}
                  placeholder="Your name"
                />
                <Input
                  label="Email Address *"
                  type="email"
                  value={email}
                  error={fieldErrors.email}
                  success={
                    !fieldErrors.email && email.includes('@') && email.includes('.')
                      ? 'Valid email'
                      : undefined
                  }
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }));
                  }}
                  placeholder="you@example.com"
                />
              </div>

              <Select
                label="I am inquiring as a"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Orthopedic Clinician / Hospital">
                  Orthopedic Clinician / Hospital
                </option>
                <option value="Physiotherapist">Physiotherapist</option>
                <option value="IEB Evaluator / Mentor">IEB Evaluator / Mentor</option>
                <option value="Patient / Family Member">Patient / Family Member</option>
              </Select>

              <Textarea
                label="Message *"
                rows={4}
                value={message}
                error={fieldErrors.message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (fieldErrors.message)
                    setFieldErrors((f) => ({ ...f, message: undefined }));
                }}
                placeholder="Share feedback or ask about RehabGuard's post-op recovery flow..."
              />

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

              <Button type="submit" loading={submitting} size="lg">
                <Send className="h-4 w-4" />
                Submit Inquiry
              </Button>
            </form>
          </Card>
        </RevealSection>
      </Container>
    </div>
  );
};
