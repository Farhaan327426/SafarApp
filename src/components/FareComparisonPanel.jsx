import React, { useState } from 'react';
import { ShieldAlert, Check, Info, ExternalLink, Copy } from 'lucide-react';
import {
  evaluateFareComparison,
  buildExternalGrievanceDraft,
  DRAFT_HANDOFF_NOTICE
} from '../services/disputeChecker.js';

const RECIPIENT_OPTIONS = [
  {
    id: 'jkrtc-grievance',
    organisation: 'JKRTC Public Grievance Portal',
    purpose: 'For shortcomings on JKRTC-operated state bus services only (not private operators).',
    url: 'https://jksrtc.co.in/public.php'
  },
  {
    id: 'rto-draft',
    organisation: 'Concerned Regional Transport Authority (RTA / ARTO)',
    purpose: 'Reference note you can copy and send via your chosen mail or messaging app.',
    url: null
  }
];

const inputClass =
  'w-full min-h-10 rounded-xl border border-safar-borderStrong bg-white px-3 text-xs font-semibold text-safar-darker focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-dark';

export default function FareComparisonPanel({
  chosenVehicle,
  from,
  to,
  hasRoute,
  routeStageVerified = false,
  fareParts,
  displayFare,
  compact = false,
  showToast
}) {
  const [amountDemanded, setAmountDemanded] = useState('');
  const [travelDate, setTravelDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [demandedCoversBasis, setDemandedCoversBasis] = useState(
    chosenVehicle?.isPerSeat ? 'per_passenger' : 'whole_vehicle'
  );
  const [localOrderNote, setLocalOrderNote] = useState('');
  const [showDraftFlow, setShowDraftFlow] = useState(false);
  const [recipientId, setRecipientId] = useState('rto-draft');
  const [includeVehiclePlate, setIncludeVehiclePlate] = useState(false);
  const [includePersonalDetails, setIncludePersonalDetails] = useState(false);
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [editedMessage, setEditedMessage] = useState('');

  const isVerifiedTariff = Boolean(fareParts?.isVerifiedTariff && displayFare !== null);

  const comparison = evaluateFareComparison({
    vehicleId: chosenVehicle?.key || chosenVehicle?.id || '',
    vehicleLabel: chosenVehicle?.label || chosenVehicle?.name || '',
    serviceModel:
      fareParts?.provenance?.serviceModel ||
      (chosenVehicle?.isPerSeat ? 'stage_carriage' : 'contract_carriage'),
    chargeBasis:
      fareParts?.provenance?.chargeBasis ||
      (chosenVehicle?.isPerSeat ? 'per_passenger' : 'whole_vehicle'),
    from: hasRoute ? from : '',
    to: hasRoute ? to : '',
    routeStageVerified,
    travelDate,
    verifiedBenchmarkFare: isVerifiedTariff ? Number(displayFare) : null,
    tariffProvenance: isVerifiedTariff ? fareParts?.provenance : null,
    amountDemanded,
    demandedCoversBasis,
    localOrderNote
  });

  const activeRecipient =
    RECIPIENT_OPTIONS.find((r) => r.id === recipientId) || RECIPIENT_OPTIONS[0];

  const generatedDraft = buildExternalGrievanceDraft({
    recipientOrganisation: activeRecipient.organisation,
    recipientPurpose: activeRecipient.purpose,
    from: hasRoute ? from : '',
    to: hasRoute ? to : '',
    vehicleLabel: chosenVehicle?.label || chosenVehicle?.name || '',
    travelDate,
    amountDemanded,
    benchmarkFare: isVerifiedTariff ? Number(displayFare) : null,
    vehiclePlate,
    passengerName,
    passengerPhone,
    includeVehiclePlate,
    includePersonalDetails
  });

  const draftText = editedMessage || generatedDraft.messageText;

  const badgeColors = {
    no_verified_tariff: 'bg-amber-50 border-amber-200 text-amber-900',
    insufficient_information: 'bg-slate-50 border-slate-200 text-slate-800',
    possible_difference: 'bg-orange-50 border-orange-200 text-orange-900',
    benchmark_available: 'bg-emerald-50 border-emerald-200 text-emerald-900'
  };

  const wrapperClass = compact
    ? 'space-y-3 pt-1'
    : 'transit-card rounded-2xl p-4 sm:p-5 space-y-3';

  return (
    <div className={wrapperClass}>
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-safar-border">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-safar-terracotta/10 text-safar-terracotta">
          <ShieldAlert size={16} aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-bold text-xs text-safar-darker">Fare Protection &amp; Comparison</h3>
          <p className="text-[11px] text-safar-sage">
            Non-accusatory comparison against verified benchmarks when available
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-safar-border bg-safar-sand p-2.5 text-[11px] space-y-1">
        <div className="flex justify-between gap-2">
          <span className="text-safar-sage">Route:</span>
          <span className="font-bold text-safar-darker text-right">
            {hasRoute ? `${from} → ${to}` : 'Select origin & destination first'}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-safar-sage">Verified Benchmark:</span>
          <span className={`font-bold ${isVerifiedTariff ? 'text-safar-dark tabular-nums' : 'text-amber-900'}`}>
            {isVerifiedTariff ? `₹${displayFare}` : 'Tariff not verified'}
          </span>
        </div>
      </div>

      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5`}>
        <div>
          <label className="block text-[10px] font-bold text-safar-sage uppercase tracking-wide mb-1">
            Date of travel
          </label>
          <input
            type="date"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-safar-sage uppercase tracking-wide mb-1">
            Amount covers
          </label>
          <select
            value={demandedCoversBasis}
            onChange={(e) => setDemandedCoversBasis(e.target.value)}
            className={inputClass}
          >
            <option value="per_passenger">Per passenger</option>
            <option value="whole_vehicle">Whole vehicle</option>
            <option value="unknown">Unsure</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-safar-sage uppercase tracking-wide mb-1">
          Amount requested (₹)
        </label>
        <div className="relative">
          <span
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-safar-sage"
            aria-hidden="true"
          >
            ₹
          </span>
          <input
            type="number"
            min="0"
            inputMode="decimal"
            placeholder="Enter amount requested"
            value={amountDemanded}
            onChange={(e) => setAmountDemanded(e.target.value)}
            className={`${inputClass} pl-7 font-bold tabular-nums`}
          />
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-safar-sage uppercase tracking-wide mb-1">
          Context / local order note (optional)
        </label>
        <input
          type="text"
          placeholder="e.g. extra luggage, waiting time, boarding stage"
          value={localOrderNote}
          onChange={(e) => setLocalOrderNote(e.target.value)}
          className={`${inputClass} font-normal`}
        />
      </div>

      <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${badgeColors[comparison.state]}`}>
        <div className="font-bold flex items-start gap-1.5">
          {comparison.state === 'benchmark_available' ? (
            <Check size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Info size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{comparison.headline}</span>
        </div>
        <p className="text-[11px] leading-snug">{comparison.explanation}</p>
        <p className="text-[10.5px] font-semibold pt-1.5 border-t border-current/15">
          {comparison.disclaimer}
        </p>
      </div>

      {/* External Draft Handoff */}
      <div className="pt-2 border-t border-safar-border">
        <button
          type="button"
          onClick={() => setShowDraftFlow((prev) => !prev)}
          aria-expanded={showDraftFlow}
          className="w-full min-h-10 px-3 rounded-xl bg-safar-sidebar hover:bg-safar-border/70 text-safar-darker font-bold text-xs transition flex items-center justify-between focus-visible:outline focus-visible:outline-2 focus-visible:outline-safar-dark"
        >
          <span>{showDraftFlow ? 'Hide Message Draft Builder' : 'Prepare External Message Draft'}</span>
          <ExternalLink size={13} aria-hidden="true" />
        </button>

        {showDraftFlow && (
          <div className="mt-3 p-3.5 rounded-2xl bg-safar-sand border border-safar-border space-y-3 text-xs animate-in fade-in duration-150">
            <p className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2.5 leading-snug">
              {DRAFT_HANDOFF_NOTICE}
            </p>

            <div>
              <label className="block text-[10px] font-bold text-safar-sage uppercase tracking-wide mb-1">
                Recipient Organisation
              </label>
              <select
                value={recipientId}
                onChange={(e) => {
                  setRecipientId(e.target.value);
                  setEditedMessage('');
                }}
                className={inputClass}
              >
                {RECIPIENT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.organisation}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-safar-sage mt-1">{activeRecipient.purpose}</p>
            </div>

            <div className="space-y-2 pt-0.5">
              <label className="flex min-h-8 cursor-pointer items-center gap-2 text-[11px] font-medium text-safar-darker">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-safar-dark"
                  checked={includeVehiclePlate}
                  onChange={(e) => {
                    setIncludeVehiclePlate(e.target.checked);
                    setEditedMessage('');
                  }}
                />
                <span>Include optional vehicle number plate</span>
              </label>
              {includeVehiclePlate && (
                <input
                  type="text"
                  placeholder="Vehicle registration (optional)"
                  value={vehiclePlate}
                  onChange={(e) => {
                    setVehiclePlate(e.target.value);
                    setEditedMessage('');
                  }}
                  className={inputClass}
                />
              )}

              <label className="flex min-h-8 cursor-pointer items-center gap-2 text-[11px] font-medium text-safar-darker">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-safar-dark"
                  checked={includePersonalDetails}
                  onChange={(e) => {
                    setIncludePersonalDetails(e.target.checked);
                    setEditedMessage('');
                  }}
                />
                <span>Include optional name &amp; contact number</span>
              </label>
              {includePersonalDetails && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={passengerName}
                    onChange={(e) => {
                      setPassengerName(e.target.value);
                      setEditedMessage('');
                    }}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    placeholder="Phone (optional)"
                    value={passengerPhone}
                    onChange={(e) => {
                      setPassengerPhone(e.target.value);
                      setEditedMessage('');
                    }}
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-safar-sage uppercase tracking-wide mb-1">
                Review &amp; edit full message before copying or opening
              </label>
              <textarea
                rows={5}
                value={draftText}
                onChange={(e) => setEditedMessage(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-safar-borderStrong text-[11px] font-mono text-safar-darker focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-dark"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(draftText);
                  }
                  if (showToast) {
                    showToast('Draft copied. SAFAR has not submitted a complaint.');
                  }
                }}
                className="flex-1 min-h-10 px-3 rounded-xl bg-safar-dark hover:bg-safar-darker text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Copy size={13} aria-hidden="true" />
                <span>Copy Draft</span>
              </button>
              {activeRecipient.url && (
                <a
                  href={activeRecipient.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-10 px-3 rounded-xl bg-white border border-safar-dark text-safar-dark hover:bg-safar-sidebar font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <span>Open JKRTC Portal</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
