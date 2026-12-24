import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { X, AlertCircle } from 'lucide-react';
import {
  SLIP_TITLE,
  SLIP_DISCLAIMER,
  buildReferenceSlipPayload
} from '../services/referenceSlip.js';

export { SLIP_TITLE, SLIP_DISCLAIMER, buildReferenceSlipPayload };

export default function ConductorSlipModal({
  isOpen,
  open,
  onClose,
  passData,
  origin: propOrigin,
  destination: propDestination,
  vehicle: propVehicle,
  farePerSeat: propFarePerSeat,
  passengers: propPassengers,
  totalFare: propTotalFare,
  timestamp: propTimestamp,
  tariffSource: propTariffSource,
  isVerifiedTariff = false,
  isWholeVehicle = false
}) {
  const visible = isOpen ?? open;
  const [passengers, setPassengers] = useState(isWholeVehicle ? 1 : propPassengers || 1);
  const [openTimestamp, setOpenTimestamp] = useState(propTimestamp || Date.now());
  const canvasRef = useRef(null);

  useEffect(() => {
    if (visible) {
      setOpenTimestamp(propTimestamp || Date.now());
      setPassengers(isWholeVehicle ? 1 : propPassengers || 1);
    }
  }, [visible, propTimestamp, propPassengers, isWholeVehicle]);

  useEffect(() => {
    if (!visible) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && typeof onClose === 'function') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, onClose]);

  const origin = passData?.origin ?? propOrigin ?? '';
  const destination = passData?.destination ?? propDestination ?? '';
  const vehicle = passData?.vehicle ?? propVehicle ?? '';
  const rawBaseFare = passData?.baseFare ?? propFarePerSeat;
  const rawTotalFare = propTotalFare;
  const baseFare =
    isVerifiedTariff && typeof rawBaseFare === 'number' && rawBaseFare > 0 ? rawBaseFare : null;
  const effectiveWholeVehicleFare =
    isVerifiedTariff && typeof rawTotalFare === 'number' && rawTotalFare > 0
      ? rawTotalFare
      : baseFare;
  const totalFare = isWholeVehicle
    ? effectiveWholeVehicleFare
    : baseFare !== null
    ? rawTotalFare && rawTotalFare > 0 && passengers === (propPassengers || 1)
      ? rawTotalFare
      : baseFare * passengers
    : null;

  const tariffSource = isVerifiedTariff && propTariffSource ? propTariffSource : 'UNVERIFIED';

  const qrPayloadBase64 = (() => {
    const jsonString = buildReferenceSlipPayload({
      origin,
      destination,
      vehicle,
      passengers: isWholeVehicle ? 1 : passengers,
      baseFare: isWholeVehicle ? effectiveWholeVehicleFare : baseFare,
      totalFare,
      chargeBasis: isWholeVehicle ? 'whole_vehicle' : 'per_passenger',
      timestamp: openTimestamp,
      tariffSource
    });
    return btoa(unescape(encodeURIComponent(jsonString)));
  })();

  useEffect(() => {
    if (visible && canvasRef.current) {
      const canvas = canvasRef.current;
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      const size = 180;

      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;

      QRCode.toCanvas(
        canvas,
        qrPayloadBase64,
        {
          width: size * dpr,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: { dark: '#234b4c', light: '#ffffff' }
        },
        (err) => {
          if (err) console.error('Reference slip QR error:', err);
        }
      );
    }
  }, [visible, qrPayloadBase64]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && typeof onClose === 'function') {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fare-slip-title"
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl border border-safar-border conductor-pass-card animate-in zoom-in-95 duration-200"
      >
        {/* Digital Transit Pass Header Strip */}
        <div className="bg-safar-dark px-5 py-4 text-white flex justify-between items-start gap-2">
          <div>
            <h3 id="fare-slip-title" className="font-extrabold text-sm leading-snug tracking-tight">
              SAFAR Fare Reference Slip
            </h3>
            <span className="mt-1 inline-block rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200 border border-amber-300/30">
              Not a Government-Issued Ticket
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition"
            aria-label="Close fare reference slip"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-bold">{SLIP_TITLE}</p>
              <p className="text-[10.5px] mt-0.5 leading-snug">{SLIP_DISCLAIMER}</p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-safar-sand border border-dashed border-safar-borderStrong">
            <div className="rounded-xl bg-white p-2 shadow-sm border border-safar-border">
              <canvas ref={canvasRef} />
            </div>
            <span className="mt-2.5 text-[10px] font-mono text-safar-sage uppercase tracking-wider font-bold text-center">
              {isVerifiedTariff ? `Reference source: ${tariffSource}` : 'Unverified tariff — journey note only'}
            </span>
          </div>

          <div className="conductor-pass-divider" aria-hidden="true" />

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-safar-sage">Route:</span>
              <span className="font-bold text-safar-darker text-right">
                {origin && destination ? `${origin} → ${destination}` : 'Not specified'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-safar-sage">Vehicle Category:</span>
              <span className="font-bold text-safar-darker text-right">{vehicle || 'Not specified'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-safar-sage">{isWholeVehicle ? 'Basis:' : 'Passengers:'}</span>
              {isWholeVehicle ? (
                <span className="font-bold text-safar-darker">Whole vehicle</span>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                    aria-label="Decrease passengers"
                    className="w-8 h-8 rounded-lg border border-safar-border bg-safar-sand hover:bg-safar-sidebar text-safar-darker font-bold flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="font-bold w-5 text-center text-safar-darker tabular-nums">{passengers}</span>
                  <button
                    type="button"
                    onClick={() => setPassengers((p) => Math.min(10, p + 1))}
                    aria-label="Increase passengers"
                    className="w-8 h-8 rounded-lg border border-safar-border bg-safar-sand hover:bg-safar-sidebar text-safar-darker font-bold flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
            <div className="flex justify-between items-baseline border-t pt-3 border-safar-border text-sm font-bold">
              <span className="text-safar-darker">Reference Benchmark:</span>
              <span className={totalFare !== null ? 'text-safar-dark text-lg font-extrabold tabular-nums' : 'text-amber-800 text-xs'}>
                {totalFare !== null ? `₹${totalFare}` : 'Tariff not verified'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-11 rounded-xl bg-safar-dark hover:bg-safar-darker text-white font-bold text-xs transition"
          >
            Close Reference Slip
          </button>
        </div>
      </div>
    </div>
  );
}
