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

  return (
    <div className="bg-[#fbfcf8] border border-[#dce5dc] rounded-3xl p-4 sm:p-5 shadow-sm space-y-3">
      <div className="flex items-center gap-2 pb-2.5 border-b border-[#e5ece3]">
        <ShieldAlert size={16} className="text-[#a94f27] shrink-0" />
        <div>
          <h3 className="font-bold text-xs text-[#234b4c]">Fare Protection &amp; Comparison</h3>
          <p className="text-[10px] text-[#4a6d65]">
            Non-accusatory comparison against verified benchmarks when available
          </p>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-[#f4f7f2] border border-[#dce5dc] text-[11px] space-y-1">
        <div className="flex justify-between gap-2">
          <span className="text-[#4a6d65]">Route:</span>
          <span className="font-bold text-[#234b4c] text-right">
            {hasRoute ? `${from} → ${to}` : 'Select origin & destination first'}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#4a6d65]">Verified Benchmark:</span>
          <span className="font-bold text-[#234b4c]">
            {isVerifiedTariff ? `₹${displayFare}` : 'Tariff not verified'}
          </span>
        </div>
      </div>

      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
        <div>
          <label className="block text-[10px] font-bold text-[#4a6d65] uppercase mb-1">
            Date of travel
          </label>
          <input
            type="date"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            className="w-full py-1.5 px-2.5 rounded-xl bg-[#f6f8f3] border border-[#748a80] text-xs font-semibold text-[#234b4c]"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-[#4a6d65] uppercase mb-1">
            Amount covers
          </label>
          <select
            value={demandedCoversBasis}
            onChange={(e) => setDemandedCoversBasis(e.target.value)}
            className="w-full py-1.5 px-2 rounded-xl bg-[#f6f8f3] border border-[#748a80] text-xs font-semibold text-[#234b4c]"
          >
            <option value="per_passenger">Per passenger</option>
            <option value="whole_vehicle">Whole vehicle</option>
            <option value="unknown">Unsure</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-[#4a6d65] uppercase mb-1">
          Amount requested (₹)
        </label>
        <input
          type="number"
          min="0"
          placeholder="Enter amount requested"
          value={amountDemanded}
          onChange={(e) => setAmountDemanded(e.target.value)}
          className="w-full py-1.5 px-2.5 rounded-xl bg-[#f6f8f3] border border-[#748a80] text-xs font-bold text-[#234b4c]"
        />
      </div>

      <div>
        <label className="block text-[10px] font-bold text-[#4a6d65] uppercase mb-1">
          Context / local order note (optional)
        </label>
        <input
          type="text"
          placeholder="e.g. extra luggage, waiting time, boarding stage"
          value={localOrderNote}
          onChange={(e) => setLocalOrderNote(e.target.value)}
          className="w-full py-1.5 px-2.5 rounded-xl bg-[#f6f8f3] border border-[#748a80] text-xs text-[#234b4c]"
        />
      </div>

      <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${badgeColors[comparison.state]}`}>
        <div className="font-bold flex items-start gap-1.5">
          {comparison.state === 'benchmark_available' ? (
            <Check size={14} className="shrink-0 mt-0.5" />
          ) : (
            <Info size={14} className="shrink-0 mt-0.5" />
          )}
          <span>{comparison.headline}</span>
        </div>
        <p className="text-[11px] leading-snug">{comparison.explanation}</p>
        <p className="text-[10.5px] font-semibold pt-1 border-t border-current/15">
          {comparison.disclaimer}
        </p>
      </div>

      {/* External Draft Handoff (P0.6) */}
      <div className="pt-2 border-t border-[#e5ece3]">
        <button
          type="button"
          onClick={() => setShowDraftFlow((prev) => !prev)}
          className="w-full py-2 px-3 rounded-xl bg-[#edf3eb] hover:bg-[#e1ece0] text-[#234b4c] font-bold text-xs transition flex items-center justify-between"
        >
          <span>{showDraftFlow ? 'Hide Message Draft Builder' : 'Prepare External Message Draft'}</span>
          <ExternalLink size={13} />
        </button>

        {showDraftFlow && (
          <div className="mt-3 p-3 rounded-xl bg-[#f6f8f3] border border-[#dce5dc] space-y-2.5 text-xs">
            <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
              {DRAFT_HANDOFF_NOTICE}
            </p>

            <div>
              <label className="block text-[10px] font-bold text-[#4a6d65] uppercase mb-1">
                Recipient Organisation
              </label>
              <select
                value={recipientId}
                onChange={(e) => {
                  setRecipientId(e.target.value);
                  setEditedMessage('');
                }}
                className="w-full py-1.5 px-2 rounded-lg bg-white border border-[#dce5dc] text-xs font-semibold text-[#234b4c]"
              >
                {RECIPIENT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.organisation}
                  </option>
                ))}
              </select>
              <p className="text-[10.5px] text-[#4a6d65] mt-1">{activeRecipient.purpose}</p>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="flex items-center gap-2 text-[11px] text-[#345657]">
                <input
                  type="checkbox"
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
                  className="w-full py-1 px-2 rounded-lg bg-white border border-[#dce5dc] text-xs"
                />
              )}

              <label className="flex items-center gap-2 text-[11px] text-[#345657]">
                <input
                  type="checkbox"
                  checked={includePersonalDetails}
                  onChange={(e) => {
                    setIncludePersonalDetails(e.target.checked);
                    setEditedMessage('');
                  }}
                />
                <span>Include optional name &amp; contact number</span>
              </label>
              {includePersonalDetails && (
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={passengerName}
                    onChange={(e) => {
                      setPassengerName(e.target.value);
                      setEditedMessage('');
                    }}
                    className="py-1 px-2 rounded-lg bg-white border border-[#dce5dc] text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Phone (optional)"
                    value={passengerPhone}
                    onChange={(e) => {
                      setPassengerPhone(e.target.value);
                      setEditedMessage('');
                    }}
                    className="py-1 px-2 rounded-lg bg-white border border-[#dce5dc] text-xs"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#4a6d65] uppercase mb-1">
                Review &amp; edit full message before copying or opening
              </label>
              <textarea
                rows={5}
                value={draftText}
                onChange={(e) => setEditedMessage(e.target.value)}
                className="w-full p-2 rounded-lg bg-white border border-[#dce5dc] text-[11px] font-mono text-[#234b4c]"
              />
            </div>

            <div className="flex items-center gap-2">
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
                className="flex-1 py-2 px-3 rounded-lg bg-[#234b4c] text-white font-bold text-[11px] flex items-center justify-center gap-1.5"
              >
                <Copy size={12} />
                <span>Copy Draft</span>
              </button>
              {activeRecipient.url && (
                <a
                  href={activeRecipient.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-lg bg-white border border-[#234b4c] text-[#234b4c] font-bold text-[11px] flex items-center justify-center gap-1.5"
                >
                  <span>Open JKRTC Portal</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
