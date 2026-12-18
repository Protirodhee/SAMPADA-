import React, { useState } from 'react';
import {
  X,
  SlidersHorizontal,
  Scale,
  Award,
  CheckCircle2,
  AlertCircle,
  Users,
  HeartHandshake,
  ShieldCheck,
  TrendingUp,
  FileText,
  Lock,
} from 'lucide-react';

interface PublicImpactOptimizerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PublicImpactOptimizerModal: React.FC<PublicImpactOptimizerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [approvedId, setApprovedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const competingRequests = [
    {
      id: 'REQ-01',
      title: 'Free Ayushman Rural Health & Cataract Camp',
      applicant: 'District Health Society & NGO Partner',
      beneficiaries: 340,
      socialImpact: 98,
      govPriority: 'High (National Health Mission)',
      emergencyLevel: 'Moderate',
      accessibilityScore: 95,
      alternativeAvailability: 'Zero nearby medical-compliant venues',
      communityBenefit: 'Direct clinical screening & medicines for rural elderly',
      overallImpactScore: 96,
      recommended: true,
      tag: 'Healthcare Camp',
    },
    {
      id: 'REQ-02',
      title: 'PMKVY Youth Digital Literacy & Coding Mission',
      applicant: 'Skill Development Directorate',
      beneficiaries: 120,
      socialImpact: 88,
      govPriority: 'High (Digital India Initiative)',
      emergencyLevel: 'Low',
      accessibilityScore: 90,
      alternativeAvailability: '2 computer labs available in 4 km radius',
      communityBenefit: 'Vocational employment & certificate generation',
      overallImpactScore: 87,
      recommended: false,
      tag: 'Skill Training',
    },
    {
      id: 'REQ-03',
      title: 'Commercial Corporate Annual Dealer Convention',
      applicant: 'Private Regional Agro-Distributors Ltd.',
      beneficiaries: 65,
      socialImpact: 35,
      govPriority: 'Low (Commercial Category)',
      emergencyLevel: 'None',
      accessibilityScore: 80,
      alternativeAvailability: 'Multiple private banquet halls nearby',
      communityBenefit: 'Commercial networking (Rent paid to municipal council)',
      overallImpactScore: 42,
      recommended: false,
      tag: 'Private Commercial Event',
    },
  ];

  return (
    <div
      id="public-impact-optimizer-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-800 text-amber-400 border border-slate-700">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700 uppercase">
                  SAMPADA DECISION-SUPPORT ENGINE
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  Competing Resource Allocation Solver
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-100 mt-0.5">
                Public Impact Optimizer™
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ethical Governance Notice */}
        <div className="px-6 py-2.5 bg-amber-950/30 border-b border-amber-900/40 flex items-center gap-2.5 text-xs text-amber-300">
          <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            <strong>Constitutional Human-in-the-Loop Protocol:</strong> AI generates objective social welfare scoring, but final approval is strictly reserved for the authorized Government Nodal Officer.
          </span>
        </div>

        {/* Competing Requests List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="text-xs text-slate-300">
            Resource Under Contention:{' '}
            <span className="font-bold text-white">
              Model Panchayat Bhavan & Civic Center (Main Community Hall)
            </span>{' '}
            • Slot: Saturday 09:00 AM – 05:00 PM
          </div>

          <div className="space-y-4">
            {competingRequests.map((req) => {
              const isSelected = approvedId === req.id;

              return (
                <div
                  key={req.id}
                  className={`p-4 rounded-xl border transition-all ${
                    req.recommended
                      ? 'bg-slate-900 border border-emerald-600/60'
                      : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {req.tag}
                        </span>
                        {req.recommended && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-600 text-white flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            AI Top Recommended
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">
                          Applicant: {req.applicant}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white">
                        {req.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Public Impact Score
                        </span>
                        <span className={`text-xl font-extrabold ${
                          req.overallImpactScore > 90
                            ? 'text-emerald-400'
                            : req.overallImpactScore > 70
                            ? 'text-blue-400'
                            : 'text-amber-400'
                        }`}>
                          {req.overallImpactScore} <span className="text-xs text-slate-400">/ 100</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Multi-Dimensional Criteria Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Beneficiaries:</span>
                      <span className="font-bold text-white">{req.beneficiaries} Citizens</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Govt Priority Tier:</span>
                      <span className="font-bold text-indigo-300">{req.govPriority}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Emergency Level:</span>
                      <span className="font-bold text-amber-300">{req.emergencyLevel}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Alternative Availability:</span>
                      <span className="font-bold text-slate-300 truncate block">{req.alternativeAvailability}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-4 pt-2 border-t border-slate-800/60 text-xs">
                    <p className="text-slate-400 text-[11px] italic">
                      Social Dividend: {req.communityBenefit}
                    </p>

                    <button
                      onClick={() => setApprovedId(req.id)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isSelected ? 'Nodal Approval Granted' : 'Authorize This Request'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            {approvedId ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Administrative sanction recorded for {approvedId}. Notifications dispatched.
              </span>
            ) : (
              'Review AI justification metrics and click authorize on selected program.'
            )}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
