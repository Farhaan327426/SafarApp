import React, { useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  Calculator,
  CarFront,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleGauge,
  Compass,
  FileText,
  Info,
  MapPin,
  MapPinned,
  Navigation,
  PhoneCall,
  QrCode,
  RefreshCw,
  Route,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Zap,
  AlertTriangle,
  Eye,
  SlidersHorizontal,
  Users,
  Mountain,
} from "lucide-react";
import VehicleIllustration, { VEHICLE_VISUAL_META } from "./VehicleIllustration.jsx";
import FareComparisonPanel from "./FareComparisonPanel.jsx";
import { getVehicleRouteViability } from "../data/transitZones.js";
import { getGroupedContacts } from "../data/contacts.js";

export default function MobileView({
  from,
  to,
  distance,
  setDistance,
  handleFromChange,
  handleToChange,
  handleSwap,
  handleLocationPick,
  searchFromFocus,
  setSearchFromFocus,
  searchToFocus,
  setSearchToFocus,
  vehicle,
  setVehicle,
  chosenVehicle,
  eligibleVehicles,
  visibleVehicles,
  vehicleCategories,
  vehicleCategoryFilter,
  setVehicleCategoryFilter,
  categoryCounts,
  activePresets,
  handleSelectPreset,
  popularLocations,
  currentRouteMeta,
  currentRouteProfile,
  terrainRegion,
  setTerrainRegion,
  userRegionOverride,
  setUserRegionOverride,
  contextAlerts,
  fareParts,
  displayFare,
  fareState,
  priceMode,
  setPriceMode,
  handleShare,
  setShowConductorSlip,
  setShowFleetGuide,
  setInspectedVehicleKey,
  showToast,
  hasRoute,
  getVehicleQuote,
  matchedCorridor,
  syncState
}) {
  // Mobile Tab State: 'fares' | 'compare' | 'dispute' | 'rights'
  const [mobileActiveTab, setMobileActiveTab] = useState("fares");
  const [showMobileSource, setShowMobileSource] = useState(false);

  const getCardFare = (v) => {
    if (typeof getVehicleQuote === "function") {
      return getVehicleQuote(v)?.displayFare ?? null;
    }
    return null;
  };

  const isVerifiedTariff = Boolean(fareParts?.isVerifiedTariff && displayFare !== null);
  const contactGroups = getGroupedContacts();

  return (
    <div className="pb-24 max-w-md mx-auto space-y-4">
      {/* Mobile Top Status & Emergency Bar */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          <span className="text-[11px] font-extrabold text-[#234b4c]">
            {syncState?.activeScheduleId || "Tariff Needs Review"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-bold">
          <a
            href="tel:112"
            className="px-2 py-0.5 rounded-full bg-[#fee2e2] text-[#991b1b] border border-[#fca5a5] flex items-center gap-1"
            title="Emergency Response Support System"
          >
            Police 112
          </a>
          <a
            href="tel:1033"
            className="px-2 py-0.5 rounded-full bg-[#edf5ee] text-[#234b4c] border border-[#c3d8c6] flex items-center gap-1"
            title="NHAI National Highways Road-Incident Helpline"
          >
            NHAI 1033
          </a>
        </div>
      </div>

      {/* Mobile Tab 1: Fares Flow */}
      {mobileActiveTab === "fares" && (
        <div className="space-y-4">
          {/* Mobile Route Card */}
          <div className="bg-[#fbfcf8] border border-[#dce5dc] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#e5ece3]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-[#234b4c] text-[#f2bd70] flex items-center justify-center font-black text-[10px]">
                  1
                </span>
                <span className="text-xs font-bold text-[#234b4c]">Route &amp; Terrain</span>
              </div>
              <button
                onClick={() => {
                  handleFromChange("");
                  handleToChange("");
                  setDistance("");
                  showToast("Route cleared.");
                }}
                className="text-[10.5px] font-semibold text-[#4a6d65] hover:text-[#a94f27] flex items-center gap-1"
              >
                <RefreshCw size={11} /> Clear
              </button>
            </div>

            {/* Boarding Input */}
            <div className="relative">
              <label className="text-[10px] font-bold uppercase text-[#4a6d65] mb-1 block flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#a94f27]"></span> Boarding Point
              </label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-2.5 text-[#a94f27]" />
                <input
                  type="text"
                  value={from}
                  onFocus={() => setSearchFromFocus(true)}
                  onChange={(e) => handleFromChange(e.target.value)}
                  placeholder="e.g. Lal Chowk, Jammu Tawi"
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl bg-[#f6f8f3] border border-[#748a80] text-xs font-bold text-[#234b4c] focus:outline-none focus:ring-1 focus:ring-[#4a6d65]"
                />
              </div>

              {searchFromFocus && (
                <div className="absolute top-full mt-1 left-0 right-0 bg-[#fbfcf8] border border-[#dce5dc] rounded-xl shadow-xl p-2 z-30 max-h-48 overflow-y-auto">
                  <div className="flex justify-between items-center pb-1 mb-1 border-b border-[#e5ece3] text-[9.5px] font-bold text-[#4a6d65] uppercase">
                    <span>Popular Hubs</span>
                    <span>20 Districts</span>
                  </div>
                  {popularLocations
                    .filter((loc) => loc.toLowerCase().includes(from.toLowerCase()))
                    .slice(0, 15)
                    .map((loc) => (
                      <button
                        key={loc}
                        onClick={() => handleLocationPick("from", loc)}
                        className="w-full text-left px-2 py-1.5 rounded text-xs font-semibold text-[#345657] hover:bg-[#edf5ee] flex justify-between items-center"
                      >
                        <span>{loc}</span>
                        <ChevronRight size={11} className="text-[#4a6d65]" />
                      </button>
                    ))}
                  <button
                    onClick={() => setSearchFromFocus(false)}
                    className="w-full mt-1 text-center text-[10px] font-bold text-[#4a6d65] py-0.5"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            {/* Swap Button */}
            <div className="flex justify-center -my-1">
              <button
                onClick={handleSwap}
                className="w-7 h-7 rounded-lg bg-[#edf3eb] border border-[#dce5dc] text-[#345657] flex items-center justify-center shadow-xs"
                title="Swap"
              >
                <ArrowDownUp size={12} />
              </button>
            </div>

            {/* Drop-off Input */}
            <div className="relative">
              <label className="text-[10px] font-bold uppercase text-[#4a6d65] mb-1 block flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4a6d65]"></span> Drop-off Point
              </label>
              <div className="relative">
                <MapPinned size={15} className="absolute left-3 top-2.5 text-[#4a6d65]" />
                <input
                  type="text"
                  value={to}
                  onFocus={() => setSearchToFocus(true)}
                  onChange={(e) => handleToChange(e.target.value)}
                  placeholder="e.g. Gulmarg, Pahalgam, Katra"
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl bg-[#f6f8f3] border border-[#748a80] text-xs font-bold text-[#234b4c] focus:outline-none focus:ring-1 focus:ring-[#4a6d65]"
                />
              </div>

              {searchToFocus && (
                <div className="absolute top-full mt-1 left-0 right-0 bg-[#fbfcf8] border border-[#dce5dc] rounded-xl shadow-xl p-2 z-30 max-h-48 overflow-y-auto">
                  <div className="flex justify-between items-center pb-1 mb-1 border-b border-[#e5ece3] text-[9.5px] font-bold text-[#4a6d65] uppercase">
                    <span>Destinations</span>
                    <span>20 Districts</span>
                  </div>
                  {popularLocations
                    .filter((loc) => loc.toLowerCase().includes(to.toLowerCase()))
                    .slice(0, 15)
                    .map((loc) => (
                      <button
                        key={loc}
                        onClick={() => handleLocationPick("to", loc)}
                        className="w-full text-left px-2 py-1.5 rounded text-xs font-semibold text-[#345657] hover:bg-[#edf5ee] flex justify-between items-center"
                      >
                        <span>{loc}</span>
                        <ChevronRight size={11} className="text-[#4a6d65]" />
                      </button>
                    ))}
                  <button
                    onClick={() => setSearchToFocus(false)}
                    className="w-full mt-1 text-center text-[10px] font-bold text-[#4a6d65] py-0.5"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            {/* Micro Route Summary Strip */}
            {hasRoute && (
              <div className="pt-2 border-t border-[#edf3eb] flex items-center justify-between text-[11px] text-[#234b4c]">
                <span className="font-extrabold bg-[#edf5ee] px-2 py-0.5 rounded-md">
                  {distance || 0} KM
                </span>
                <span className="font-semibold text-[#4a6d65]">
                  {matchedCorridor?.verified
                    ? "Verified corridor"
                    : matchedCorridor
                    ? "Reference corridor"
                    : `Est. ${currentRouteMeta.duration}`}
                </span>
                <span className="font-semibold text-[#3f6e5b] truncate max-w-[130px]" title={currentRouteMeta.terrain}>
                  {currentRouteMeta.terrain.split(" ")[0]}
                </span>
              </div>
            )}
          </div>

          {/* Quick Corridor Horizontal Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {activePresets.slice(0, 6).map((preset) => (
              <button
                key={`${preset.from}-${preset.to}`}
                onClick={() => handleSelectPreset(preset)}
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold shrink-0 border transition ${
                  from === preset.from && to === preset.to
                    ? "bg-[#234b4c] text-[#f4f6ed] border-[#234b4c]"
                    : "bg-[#fbfcf8] text-[#345657] border-[#dce5dc]"
                }`}
              >
                {preset.from} → {preset.to}
              </button>
            ))}
          </div>

          {/* Mobile Vehicle Selection Header & Filter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-lg bg-[#234b4c] text-[#f2bd70] flex items-center justify-center font-black text-[10px]">
                  2
                </span>
                <span className="text-xs font-bold text-[#234b4c]">Select Vehicle ({visibleVehicles.length})</span>
              </div>
              <button
                onClick={() => {
                  setInspectedVehicleKey(vehicle);
                  setShowFleetGuide(true);
                }}
                className="text-[10.5px] font-bold text-[#3f6e5b] flex items-center gap-1"
              >
                <Eye size={12} /> Specs
              </button>
            </div>

            {/* Mobile Category Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
              {vehicleCategories.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setVehicleCategoryFilter(cat.key)}
                  className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold shrink-0 transition ${
                    vehicleCategoryFilter === cat.key
                      ? "bg-[#234b4c] text-[#f4f6ed]"
                      : "bg-[#edf3eb] text-[#4a6d65]"
                  }`}
                >
                  {cat.label.replace(/\(\d+\)/, "")}
                </button>
              ))}
            </div>

            {/* Mobile Touch Vehicle Cards Grid (2-Columns) */}
            <div className="grid grid-cols-2 gap-2.5">
              {visibleVehicles.map((v) => {
                const isSelected = vehicle === v.key || vehicle === v.id;
                const km = Number(distance) || 0;
                const viability = getVehicleRouteViability(v.key, km, from, to);
                const cardFare = getCardFare(v);

                return (
                  <button
                    key={v.key}
                    onClick={() => {
                      setVehicle(v.key);
                      showToast(`Selected ${v.label}`);
                    }}
                    className={`p-2.5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between ${
                      isSelected
                        ? "bg-[#f4f7f2] border-[#234b4c] shadow-xs"
                        : !viability.isViable && hasRoute
                        ? "bg-[#fdfaf8] border-[#ebdcd5] opacity-75"
                        : "bg-[#ffffff] border-[#e2eae0]"
                    }`}
                  >
                    <div className="w-full h-16 rounded-xl bg-gradient-to-b from-[#f3f7f1] to-[#e4ece2] flex items-center justify-center p-1 relative mb-1.5 overflow-hidden">
                      <VehicleIllustration vehicleKey={v.key} className="w-full h-full object-contain" />
                      <div className="absolute top-1 right-1">
                        {hasRoute && !viability.isViable ? (
                          <span className="text-[8px] font-bold text-[#b91c1c] bg-[#fee2e2] px-1 py-0.2 rounded">
                            Limit
                          </span>
                        ) : hasRoute && cardFare !== null && cardFare > 0 ? (
                          <span className="text-[9.5px] font-black text-[#234b4c] bg-white px-1.5 py-0.5 rounded shadow-xs">
                            ₹{cardFare}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-[11px] text-[#234b4c] truncate">{v.label}</h4>
                        {isSelected && <CheckCircle2 size={11} className="text-[#234b4c]" />}
                      </div>
                      <p className="text-[9px] text-[#4a6d65] truncate mt-0.5">{v.capacity}</p>
                    </div>

                    <div className="mt-1.5 pt-1 border-t border-[#edf3eb] flex items-center justify-between text-[9px]">
                      <span className="text-[#4a6d65]">{v.isPerSeat ? "Per Seat" : "Full Cab"}</span>
                      <span className="font-bold text-amber-800">
                        Needs review
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Source & Calculation Disclosure */}
          {hasRoute && (
            <div className="bg-[#fbfcf8] border border-[#dce5dc] rounded-2xl p-3.5 text-xs space-y-2">
              <button
                type="button"
                onClick={() => setShowMobileSource((prev) => !prev)}
                className="w-full flex items-center justify-between font-bold text-[#234b4c]"
              >
                <span>View source and calculation</span>
                <span className="text-[10px] text-[#4a6d65]">{showMobileSource ? "Hide" : "Show"}</span>
              </button>
              {showMobileSource && (
                <div className="pt-2 border-t border-[#e5ece3] text-[11px] text-[#4a6d65] space-y-1">
                  <p>
                    <strong className="text-[#234b4c]">Category:</strong> {chosenVehicle.label} (
                    {chosenVehicle.isPerSeat ? "Per passenger" : "Whole vehicle"})
                  </p>
                  <p>
                    <strong className="text-[#234b4c]">Route stage check:</strong>{" "}
                    {matchedCorridor?.verified
                      ? `Verified corridor (${matchedCorridor.id})`
                      : matchedCorridor
                      ? `Reference corridor (${matchedCorridor.id}) — distance not yet source-verified`
                      : "Estimated road distance — stage schedule not verified"}
                  </p>
                  <p>
                    <strong className="text-[#234b4c]">Tariff status:</strong>{" "}
                    {isVerifiedTariff
                      ? `${fareParts?.provenance?.notificationNumber} (${fareParts?.provenance?.notificationDate})`
                      : fareParts?.verificationReason || "Pending S.O. 126 PDF verification"}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Sticky Mobile Floating Fare Bar */}
          <div className="sticky bottom-20 z-20 bg-gradient-to-r from-[#234b4c] to-[#1c3d3e] text-white p-3.5 rounded-2xl shadow-2xl border border-[#3c6b69] flex items-center justify-between gap-2 animate-in slide-in-from-bottom-2">
            <div>
              <div className="flex items-center gap-1 text-[10px] text-[#c4d6cb]">
                <span>{chosenVehicle.label}</span>
                <span>•</span>
                <span>{chosenVehicle.isPerSeat ? "Per Passenger" : "Whole Vehicle"}</span>
              </div>
              <div className="text-sm sm:text-base font-black text-white leading-tight mt-0.5">
                {!hasRoute
                  ? "₹ —"
                  : !fareParts.isViable
                  ? "Not Serviced"
                  : isVerifiedTariff
                  ? `₹${displayFare.toLocaleString("en-IN")}`
                  : "We cannot verify this fare yet"}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleShare}
                className="p-2 rounded-xl bg-[#142e2f] text-white border border-[#386260]"
                title="Share"
                aria-label="Share fare reference"
              >
                <Share2 size={14} />
              </button>
              {hasRoute && fareParts.isViable && (
                <button
                  onClick={() => setShowConductorSlip(true)}
                  className="px-3 py-2 rounded-xl bg-[#a94f27] text-white font-bold text-xs flex items-center gap-1 shadow-md active:scale-95 transition"
                >
                  <QrCode size={13} />
                  <span>Reference Slip</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Tab 2: Compare All Fleets */}
      {mobileActiveTab === "compare" && (
        <div className="space-y-3">
          <div className="bg-[#fbfcf8] border border-[#dce5dc] rounded-2xl p-4 shadow-sm">
            <h3 className="font-extrabold text-sm text-[#234b4c]">Compare All Vehicles for this Route</h3>
            <p className="text-[11px] text-[#4a6d65] mt-0.5">
              {from || "Origin"} → {to || "Destination"} ({distance || 0} KM)
            </p>
          </div>

          <div className="space-y-2">
            {eligibleVehicles.map((v) => {
              const isSelected = vehicle === v.key || vehicle === v.id;
              const cardFare = getCardFare(v);
              const km = Number(distance) || 0;
              const viability = getVehicleRouteViability(v.key, km, from, to);

              return (
                <div
                  key={v.key}
                  onClick={() => {
                    setVehicle(v.key);
                    showToast(`Selected ${v.label}`);
                  }}
                  className={`p-3 rounded-2xl border transition flex items-center justify-between gap-3 bg-white ${
                    isSelected ? "border-[#234b4c] bg-[#f4f7f2] shadow-xs" : "border-[#e2eae0]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-10 rounded-xl bg-[#edf3eb] p-1 flex items-center justify-center border border-[#dce5dc] shrink-0">
                      <VehicleIllustration vehicleKey={v.key} className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-[#234b4c]">{v.label}</h4>
                      <p className="text-[10px] text-[#4a6d65]">{v.capacity} • {v.badge}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    {!viability.isViable && hasRoute ? (
                      <span className="text-[9.5px] font-bold text-[#b91c1c] bg-[#fee2e2] px-1.5 py-0.5 rounded">
                        Not Viable
                      </span>
                    ) : cardFare !== null && cardFare > 0 ? (
                      <span className="text-base font-black text-[#234b4c]">₹{cardFare}</span>
                    ) : (
                      <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded">
                        Needs Review
                      </span>
                    )}
                    <span className="text-[9.5px] text-[#4a6d65] block">
                      {v.isPerSeat ? "per seat" : "entire cab"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Tab 3: Fare Protection & Comparison */}
      {mobileActiveTab === "dispute" && (
        <FareComparisonPanel
          chosenVehicle={chosenVehicle}
          from={from}
          to={to}
          hasRoute={hasRoute}
          routeStageVerified={Boolean(matchedCorridor?.verified) && Number(distance) === matchedCorridor.roadNetworkDistance}
          fareParts={fareParts}
          displayFare={displayFare}
          compact={true}
          showToast={showToast}
        />
      )}

      {/* Mobile Tab 4: Passenger Information & Verified Directory */}
      {mobileActiveTab === "rights" && (
        <div className="space-y-3">
          <div className="bg-[#fbfcf8] border border-[#dce5dc] rounded-2xl p-4 shadow-sm space-y-3">
            <h3 className="font-bold text-xs text-[#234b4c] uppercase tracking-wider pb-2 border-b border-[#e5ece3] flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-[#16a34a]" /> Passenger Information &amp; Verified Contacts
            </h3>

            <div className="space-y-2 text-xs text-[#345657]">
              <div className="p-2.5 rounded-xl bg-[#f8faf6] border border-[#e2eae0]">
                <p className="font-bold text-[#234b4c]">1. Applicable Benchmark vs Payable Fare</p>
                <p className="text-[11px] text-[#4a6d65] mt-0.5">
                  Notified fare schedules generally specify maximum chargeable rates for a category and permit class; local orders or route-stage tables may still apply.
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#f8faf6] border border-[#e2eae0]">
                <p className="font-bold text-[#234b4c]">2. Fare Reference Slip (Not a Ticket)</p>
                <p className="text-[11px] text-[#4a6d65] mt-0.5">
                  SAFAR generates a personal offline journey reference slip only. It is not a government-issued ticket or proof of payment.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#e5ece3] space-y-2.5">
              <p className="text-[10.5px] font-bold text-[#4a6d65] uppercase">
                Source-Verified Contacts by Organisation
              </p>
              {contactGroups.map((group) => (
                <div key={group.category} className="space-y-1.5">
                  <p className="text-[10px] font-extrabold text-[#234b4c] uppercase">{group.title}</p>
                  {group.entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-2.5 rounded-xl bg-[#edf5ee] border border-[#d2e4d4] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#234b4c]">{entry.label}</span>
                        {entry.phone && (
                          <a
                            href={`tel:${entry.phone}`}
                            className="px-2 py-0.5 rounded-lg bg-[#234b4c] text-white text-[10px] font-bold shrink-0"
                          >
                            Call {entry.phone}
                          </a>
                        )}
                      </div>
                      <p className="text-[10.5px] text-[#345657]">{entry.purpose}</p>
                      <p className="text-[10px] text-[#4a6d65]">Scope: {entry.scopeLimitation}</p>
                      <p className="text-[9.5px] text-[#4a6d65]">
                        Verified {entry.lastVerifiedAt} •{" "}
                        <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                          Official source
                        </a>
                      </p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Native Bottom Navigation Dock */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#fbfcf8]/95 backdrop-blur-md border-t border-[#dce5dc] px-3 py-2 flex items-center justify-around shadow-lg max-w-md mx-auto">
        {[
          { key: "fares", label: "Fares", icon: Calculator },
          { key: "compare", label: "Compare", icon: SlidersHorizontal },
          { key: "dispute", label: "Dispute", icon: ShieldAlert },
          { key: "rights", label: "Rights", icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = mobileActiveTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setMobileActiveTab(tab.key);
                showToast(`Switched to ${tab.label}`);
              }}
              className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
                isActive ? "text-[#234b4c] font-extrabold" : "text-[#4a6d65] font-medium"
              }`}
            >
              <Icon size={18} className={isActive ? "text-[#234b4c]" : "text-[#4a6d65]"} />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
