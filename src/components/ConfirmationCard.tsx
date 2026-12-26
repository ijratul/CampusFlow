import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ConfirmationCardProps {
  title: string;
  statusText: string;
  body: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  title,
  statusText,
  body,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
}) => (
  <div className="flex items-center justify-center py-8 sm:py-14">
    <div className="cf-card w-full max-w-[600px] p-8 sm:p-11 text-center">
      <div className="w-16 h-16 rounded-full bg-[#E6F7F0] text-[#0D6B4E] flex items-center justify-center mx-auto mb-6">
        <ShieldCheck className="w-7 h-7" strokeWidth={2} />
      </div>
      <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#14182B]">
        {title}
      </h1>
      <p className="text-sm font-semibold text-[#0D6B4E] mt-2.5">{statusText}</p>

      <div className="mt-7 bg-[#F7F8FC] rounded-2xl p-5 text-left">
        <h2 className="text-[15px] font-bold text-[#14182B]">What happens next?</h2>
        <p className="text-sm text-[#5F657A] leading-relaxed mt-1.5">{body}</p>
      </div>

      <div className="mt-7 flex flex-col gap-3">
        <Link
          to={primaryTo}
          className="cf-btn-primary py-3.5 px-6 text-sm inline-flex items-center justify-center gap-2"
        >
          <span>{primaryLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        {secondaryLabel && secondaryTo && (
          <Link
            to={secondaryTo}
            className="cf-btn-soft py-3.5 px-6 text-sm inline-flex items-center justify-center"
          >
            {secondaryLabel}
          </Link>
        )}
      </div>
    </div>
  </div>
);
