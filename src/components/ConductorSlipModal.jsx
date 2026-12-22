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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fare-slip-title"
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 conductor-pass-card"
      >
        <div className="flex justify-between items-start border-b pb-3 border-slate-200 gap-2">
          <div>
            <h3 id="fare-slip-title" className="font-bold text-slate-900 text-sm leading-snug">
              SAFAR Fare Reference Slip
            </h3>
            <span className="text-[10px] uppercase tracking-wider text-amber-700 font-bold block mt-0.5">
              Not a Government-Issued Ticket
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 p-1 rounded-lg"
            aria-label="Close fare reference slip"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-2">
          <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-700" />
          <div>
            <p className="font-bold">{SLIP_TITLE}</p>
            <p className="text-[10px] mt-0.5 leading-snug">{SLIP_DISCLAIMER}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-slate-50 border border-dashed border-slate-300">
          <canvas ref={canvasRef} />
          <span className="mt-2 text-[10px] font-mono text-slate-600 uppercase tracking-wider font-bold text-center">
            {isVerifiedTariff ? `Reference source: ${tariffSource}` : 'Unverified tariff — journey note only'}
          </span>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Route:</span>
            <span className="font-semibold text-slate-900 text-right">
              {origin && destination ? `${origin} → ${destination}` : 'Not specified'}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Vehicle Category:</span>
            <span className="font-semibold text-slate-900 text-right">{vehicle || 'Not specified'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500">{isWholeVehicle ? 'Basis:' : 'Passengers:'}</span>
            {isWholeVehicle ? (
              <span className="font-bold text-slate-900">Whole vehicle</span>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                  aria-label="Decrease passengers"
                  className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-bold w-4 text-center text-slate-900">{passengers}</span>
                <button
                  type="button"
                  onClick={() => setPassengers((p) => Math.min(10, p + 1))}
                  aria-label="Increase passengers"
                  className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center"
                >
                  +
                </button>
              </div>
            )}
          </div>
          <div className="flex justify-between border-t pt-2.5 border-slate-200 text-sm font-bold">
            <span className="text-slate-900">Reference Benchmark:</span>
            <span className={totalFare !== null ? 'text-emerald-700' : 'text-amber-700 text-xs'}>
              {totalFare !== null ? `₹${totalFare}` : 'Tariff not verified'}
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:opacity-90 transition-opacity"
        >
          Close Reference Slip
        </button>
      </div>
    </div>
  );
}
