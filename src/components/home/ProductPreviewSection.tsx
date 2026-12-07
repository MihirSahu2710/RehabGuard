import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  QrCode,
  Stethoscope,
  Users,
} from 'lucide-react';
import { RagBadge } from '../shared/RagBadge';
import {
  ImageReveal,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../motion/MotionPrimitives';
import { Card, Container } from '../ui';

export const ProductPreviewSection: React.FC = () => {
  return (
    <section className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
      <Container>
        <RevealSection className="mx-auto max-w-3xl text-center">
          <span className="type-eyebrow">Section 8 • Interactive Product Preview</span>
          <h2 className="type-h1 mt-2 text-navy-900">
            Three Purpose-Built Portals. One Shared Timeline.
          </h2>
          <p className="type-body mt-3 text-[#64748B]">
            Explore live sample screens of our Caregiver QR check-in, Clinician RAG
            triage console, and Family 6:00 PM digest portal (all running on fictional
            MVP demo data).
          </p>
        </RevealSection>

        <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Preview 1: Caregiver Portal Screen */}
          <StaggerItem className="flex">
            <ImageReveal delay={0.02} className="flex w-full">
              <Card interactive padding="none" className="flex w-full flex-col overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                  <span className="font-mono text-[11px] font-semibold text-navy-900">
                    /c/tkr-ramesh-101
                  </span>
                </div>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                  Mobile QR
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="rounded-xl bg-navy-900 p-3.5 text-white">
                    <p className="font-mono text-[10px] text-teal-300">
                      QR VERIFIED • ZERO LOGIN
                    </p>
                    <p className="mt-0.5 text-sm font-bold">Ramesh Kulkarni • POD-18</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-teal-300 bg-mint-50 px-3 py-2 text-xs">
                      <span className="flex items-center gap-2 font-semibold text-navy-900">
                        <CheckCircle2 className="h-4 w-4 text-teal-600" />
                        Ankle Pumps (3×15)
                      </span>
                      <span className="font-mono text-[10px] text-teal-700">DONE</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-teal-300 bg-mint-50 px-3 py-2 text-xs">
                      <span className="flex items-center gap-2 font-semibold text-navy-900">
                        <CheckCircle2 className="h-4 w-4 text-teal-600" />
                        Quad Sets (3×10)
                      </span>
                      <span className="font-mono text-[10px] text-teal-700">DONE</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                    <span className="font-medium text-[#64748B]">Walking &amp; Pain</span>
                    <span className="font-mono font-bold text-navy-900">
                      20m • Pain 2/10
                    </span>
                  </div>
                </div>

                <Link
                  to="/caregiver"
                  className="btn-primary mt-5 w-full py-2.5 text-xs"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Open Caregiver Screen
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
            </ImageReveal>
          </StaggerItem>

          {/* Preview 2: Clinician Console Screen */}
          <StaggerItem className="flex">
            <ImageReveal delay={0.1} className="flex w-full">
              <Card interactive padding="none" className="flex w-full flex-col overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-navy-900" />
                  <span className="font-mono text-[11px] font-semibold text-navy-900">
                    /clinician
                  </span>
                </div>
                <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[10px] font-bold text-navy-900">
                  RAG Console
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    <div className="rounded-xl border border-rose-200 bg-rose-50 py-2">
                      <span className="block text-base font-extrabold text-rose-700">
                        1
                      </span>
                      <span className="text-[10px] font-bold text-rose-600">RED</span>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50 py-2">
                      <span className="block text-base font-extrabold text-amber-700">
                        2
                      </span>
                      <span className="text-[10px] font-bold text-amber-700">AMBER</span>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 py-2">
                      <span className="block text-base font-extrabold text-emerald-700">
                        3
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700">GREEN</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs">
                      <span className="font-bold text-navy-900">Meenakshi Iyer</span>
                      <RagBadge status="red" size="sm" />
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs">
                      <span className="font-bold text-navy-900">Harpreet Gill</span>
                      <RagBadge status="amber" size="sm" />
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs">
                      <span className="font-bold text-navy-900">Ananya Deshmukh</span>
                      <RagBadge status="green" size="sm" />
                    </div>
                  </div>
                </div>

                <Link to="/clinician" className="btn-navy mt-5 w-full py-2.5 text-xs">
                  <Stethoscope className="h-3.5 w-3.5" />
                  Open Clinician Console
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
            </ImageReveal>
          </StaggerItem>

          {/* Preview 3: Family Dashboard & 6 PM Digest */}
          <StaggerItem className="flex">
            <ImageReveal delay={0.18} className="flex w-full">
              <Card interactive padding="none" className="flex w-full flex-col overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="font-mono text-[11px] font-semibold text-navy-900">
                    /family
                  </span>
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  6 PM Digest
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-200 bg-[#efeae2] p-3 text-xs">
                    <div className="mb-2 flex items-center gap-1.5 font-bold text-[#075e54]">
                      <MessageCircle className="h-3.5 w-3.5" />
                      Simulated 6:00 PM WhatsApp
                    </div>
                    <div className="rounded-xl bg-white p-2.5 text-[11px] leading-relaxed text-[#1E293B] shadow-saas-xs">
                      <p className="font-bold text-navy-900">
                        🟢 STATUS: GREEN (ON TRACK)
                      </p>
                      <p className="mt-1">✅ Exercises: 4/4 (100%)</p>
                      <p>🚶 Walking: 20 / 20 mins</p>
                      <p>🩺 Pain: 2/10 • Mild swelling</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span className="text-navy-900">90-Day Timeline</span>
                      <span className="font-mono text-teal-700">Phase 2</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full w-2/5 rounded-full bg-teal-600" />
                    </div>
                  </div>
                </div>

                <Link
                  to="/family"
                  className="btn-secondary mt-5 w-full py-2.5 text-xs"
                >
                  <Users className="h-3.5 w-3.5 text-teal-700" />
                  Open Family Portal
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
            </ImageReveal>
          </StaggerItem>
        </StaggerGrid>
      </Container>
    </section>
  );
};
