import React, { useMemo, useState } from "react";
import {
  ArrowDownUp,
  ChevronDown,
  ChevronUp,
  Clock3,
  Info,
  MapPin,
  Navigation,
  QrCode,
  Route,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import FareComparisonPanel from "./FareComparisonPanel.jsx";
import VehicleIllustration from "./VehicleIllustration.jsx";

const CATEGORY_CHIPS = [
  { key: "all", label: "All" },
  { key: "ev", label: "Autos & EVs" },
  { key: "shared", label: "Shared Cabs" },
  { key: "bus", label: "Buses & Matadors" },
  { key: "taxi", label: "Private Taxis" },
];

const buttonBase =
  "min-h-11 rounded-xl px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-safar-dark";

function RouteEndpointField({ id, label, placeholder, value, onChange, onClear, dotVariant }) {
  return (
    <div className="relative flex items-center gap-3">
      <div className="flex w-5 shrink-0 items-center justify-center" aria-hidden="true">
        {dotVariant === "origin" ? (
          <span className="h-3 w-3 rounded-full border-2 border-safar-dark bg-white shadow-sm" />
        ) : (
          <span className="h-3 w-3 rounded-[3px] bg-safar-terracotta shadow-sm" />
        )}
      </div>
      <div className="flex-1">
        <label htmlFor={id} className="block text-[11px] font-bold uppercase tracking-wide text-safar-sage">
          {label}
        </label>
        <input
          id={id}
          className="mt-0.5 w-full min-h-10 rounded-lg border border-safar-borderStrong bg-white px-3 pr-9 text-base font-medium text-safar-darker placeholder:text-safar-sage/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-dark"
          list="safar-places"
          placeholder={placeholder}
          value={value}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label={`Clear ${label}`}
          className="absolute right-2 top-[22px] flex h-8 w-8 items-center justify-center rounded-lg text-safar-sage hover:bg-safar-sidebar hover:text-safar-darker"
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default function FareScreen({
  from,
  to,
  distance,
  setDistance,
  handleFromChange,
  handleToChange,
  handleSwap,
  popularLocations,
  chosenVehicle,
  eligibleVehicles,
  setVehicle,
  getVehicleQuote,
  currentRouteProfile,
  currentRouteMeta,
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
  hasRoute,
  matchedCorridor,
  corridors = [],
  loadRoute,
  showToast,
  onOpenFleetGuide,
}) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showTimeline, setShowTimeline] = useState(false);

  const provenance = fareParts?.provenance ?? null;
  const verified =
    fareState === "FARE_AVAILABLE" && displayFare !== null && Boolean(provenance);
  const isRouteDistanceVerified =
    Boolean(matchedCorridor?.verified) &&
    Number(distance) === matchedCorridor.roadNetworkDistance;
  const isTariffWholeVehicle = provenance?.chargeBasis === "whole_vehicle";

  const status = !hasRoute
    ? "Select a priority corridor or enter your route."
    : !matchedCorridor && !distance
    ? "Not covered yet — route distance and applicable order are not verified."
    : fareState === "RESTRICTED"
    ? "This vehicle type is not listed for this route."
    : fareState === "ROUTE_UNRESOLVED"
    ? "Not covered yet — no verified road distance for this route."
    : "Fare not yet verified.";

  const advisories = [
    contextAlerts?.isWinterClosure &&
      "This pass can close in snow. Confirm it is open before travel.",
    contextAlerts?.isBatamalooNorthRedirect &&
      "Northbound services may leave from Parimpora. Confirm locally.",
    contextAlerts?.isFrontier &&
      "Border-area travel may need ID and has timing restrictions.",
  ].filter(Boolean);

  // Build stage timeline items from matchedCorridor.stages or currentRouteMeta.stops
  const stageItems = useMemo(() => {
    if (Array.isArray(matchedCorridor?.stages) && matchedCorridor.stages.length > 0) {
      return matchedCorridor.stages.map((s) => ({
        key: s.stopId || s.stopName,
        name: s.stopName,
        km: typeof s.kmFromSource === "number" ? `${s.kmFromSource} km` : null,
      }));
    }
    if (Array.isArray(currentRouteMeta?.stops) && currentRouteMeta.stops.length > 0 && hasRoute) {
      return [
        { key: "origin", name: from, km: "0 km" },
        ...currentRouteMeta.stops.map((stop, idx) => ({
          key: `stop-${idx}-${stop}`,
          name: stop,
          km: null,
        })),
        {
          key: "dest",
          name: to,
          km: distance ? `${distance} km` : null,
        },
      ];
    }
    return [];
  }, [matchedCorridor, currentRouteMeta, hasRoute, from, to, distance]);

  const categoryCounts = useMemo(() => {
    const counts = { all: eligibleVehicles.length };
    for (const v of eligibleVehicles) {
      counts[v.category] = (counts[v.category] || 0) + 1;
    }
    return counts;
  }, [eligibleVehicles]);

  const filteredVehicles = useMemo(() => {
    if (categoryFilter === "all") return eligibleVehicles;
    return eligibleVehicles.filter((v) => v.category === categoryFilter);
  }, [eligibleVehicles, categoryFilter]);

  const handleClearRoute = () => {
    handleFromChange("");
    handleToChange("");
    setDistance("");
    setShowTimeline(false);
  };

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-6 pb-24 md:grid-cols-[1fr_21rem] md:pb-6">
      <div className="space-y-5">
        {/* Uber-style Unified Route Card */}
        <section
          aria-label="Route"
          className="transit-card rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <datalist id="safar-places">
            {popularLocations.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>

          <div className="flex items-center justify-between gap-2">
            <h1 className="text-base font-extrabold text-safar-darker flex items-center gap-2">
              <Navigation size={16} className="text-safar-terracotta" aria-hidden="true" />
              <span>Where are you travelling?</span>
            </h1>
            {(from || to) && (
              <button
                type="button"
                onClick={handleClearRoute}
                className="min-h-9 rounded-lg px-2.5 text-xs font-semibold text-safar-sage underline hover:bg-safar-sidebar hover:text-safar-darker focus-visible:outline focus-visible:outline-2 focus-visible:outline-safar-dark"
              >
                Clear
              </button>
            )}
          </div>

          <div className="relative">
            {/* Vertical connector line between Origin dot and Destination square */}
            <div
              className="pointer-events-none absolute left-[9px] top-9 bottom-9 w-0.5 bg-safar-borderStrong/60"
              aria-hidden="true"
            />
            <div className="space-y-3 pr-11">
              <RouteEndpointField
                id="route-origin-input"
                label="From"
                placeholder="Origin (e.g. Lal Chowk, Jammu)"
                value={from}
                onChange={handleFromChange}
                onClear={() => handleFromChange("")}
                dotVariant="origin"
              />
              <RouteEndpointField
                id="route-destination-input"
                label="To"
                placeholder="Destination (e.g. Gulmarg, Katra)"
                value={to}
                onChange={handleToChange}
                onClear={() => handleToChange("")}
                dotVariant="destination"
              />
            </div>

            {/* Overlaid circular Swap button */}
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap origin and destination"
              title="Swap origin and destination"
              className="absolute right-0 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-safar-borderStrong bg-white text-safar-darker shadow-sm transition hover:bg-safar-sidebar active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-safar-dark"
            >
              <ArrowDownUp size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Chalo-style Corridor Summary Strip & Expandable Stage Timeline */}
          {hasRoute && (
            <div className="rounded-xl border border-safar-border bg-safar-sand/80 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-bold text-safar-darker border border-safar-border">
                    <Route size={12} className="text-safar-terracotta" aria-hidden="true" />
                    {distance ? `${distance} km` : "Distance pending"}
                  </span>
                  {currentRouteMeta?.duration && currentRouteMeta.duration !== "Not available" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-safar-sage border border-safar-border">
                      <Clock3 size={12} aria-hidden="true" />
                      {currentRouteMeta.duration}
                    </span>
                  )}
                  {currentRouteMeta?.terrain && currentRouteMeta.terrain !== "Select route" && (
                    <span className="rounded-full bg-safar-sidebar px-2.5 py-1 font-semibold text-safar-darker">
                      {currentRouteMeta.terrain}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-1 font-bold ${
                      isRouteDistanceVerified
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-amber-50 text-amber-900 border border-amber-200"
                    }`}
                  >
                    {isRouteDistanceVerified ? "Verified corridor" : "Distance unverified"}
                  </span>
                </div>

                {stageItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowTimeline((prev) => !prev)}
                    aria-expanded={showTimeline}
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2 font-bold text-safar-dark hover:bg-safar-sidebar focus-visible:outline focus-visible:outline-2 focus-visible:outline-safar-dark"
                  >
                    <span>{showTimeline ? "Hide stages" : `View ${stageItems.length} stops`}</span>
                    {showTimeline ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                )}
              </div>

              {showTimeline && stageItems.length > 0 && (
                <ol className="mt-2 space-y-2 border-t border-safar-border pt-2.5">
                  {stageItems.map((stop, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === stageItems.length - 1;
                    return (
                      <li key={stop.key} className="timeline-stop flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`absolute left-[2px] h-2.5 w-2.5 rounded-full border ${
                            isFirst
                              ? "border-safar-dark bg-white"
                              : isLast
                              ? "border-safar-terracotta bg-safar-terracotta"
                              : "border-safar-borderStrong bg-safar-sand"
                          }`}
                          aria-hidden="true"
                        />
                        <span className={isFirst || isLast ? "font-bold text-safar-darker" : "text-safar-sage"}>
                          {stop.name}
                        </span>
                        {stop.km && <span className="font-mono text-[11px] text-safar-sage tabular-nums">{stop.km}</span>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}

          {/* Optional manual distance estimator (kept collapsed & clearly labeled) */}
          {hasRoute && (
            <details className="rounded-xl border border-safar-border bg-white/80 p-3">
              <summary className="min-h-9 cursor-pointer text-xs font-semibold text-safar-darker flex items-center gap-1.5">
                <MapPin size={13} className="text-safar-sage" aria-hidden="true" />
                <span>Estimate with your own distance (not an official fare)</span>
              </summary>
              <label className="mt-2 block text-xs font-semibold text-safar-darker">
                Road distance (km)
                <input
                  className="mt-1 w-full min-h-11 rounded-lg border border-safar-borderStrong bg-white px-3 text-base text-safar-darker focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-dark"
                  type="number"
                  min="0.1"
                  step="0.1"
                  inputMode="decimal"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                />
                <span className="mt-1 block font-normal text-safar-sage">
                  {isRouteDistanceVerified
                    ? "Verified corridor distance."
                    : "Distance not verified — estimate only."}
                </span>
              </label>
            </details>
          )}

          {hasRoute && currentRouteProfile?.isAmbiguous && (
            <label className="block text-sm font-semibold text-safar-darker">
              Division
              <select
                className="mt-1 w-full min-h-11 rounded-lg border border-safar-borderStrong bg-white px-3 text-base text-safar-darker focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-dark"
                value={userRegionOverride || ""}
                onChange={(e) => setUserRegionOverride(e.target.value || null)}
              >
                <option value="">Select</option>
                <option value="jammu">Jammu</option>
                <option value="kashmir">Kashmir</option>
                <option value="both">Both divisions</option>
              </select>
            </label>
          )}
        </section>

        {/* Priority Corridors (shown when route is empty) */}
        {!hasRoute && corridors.length > 0 && (
          <section aria-label="Priority corridors" className="transit-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-safar-darker">
                Priority Corridors ({corridors.length})
              </h2>
              <p className="mt-0.5 text-xs text-safar-sage">
                Select a corridor to inspect status. Distances and fares are currently awaiting official source verification.
              </p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {corridors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    if (typeof loadRoute === "function") {
                      loadRoute(c.origin, c.destination);
                    } else {
                      handleFromChange(c.origin);
                      handleToChange(c.destination);
                    }
                  }}
                  className={`${buttonBase} flex flex-col items-start justify-center border border-safar-borderStrong bg-white py-2.5 text-left hover:bg-safar-sidebar`}
                >
                  <span className="font-semibold text-safar-darker">
                    {c.origin} → {c.destination}
                  </span>
                  <span className="mt-0.5 text-xs font-normal text-safar-sage">
                    {c.verified ? `${c.roadNetworkDistance} km (verified)` : "Pending verification"}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Vehicle Selection with Category Filter Chips & Rich Cards */}
        <fieldset className="transit-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="text-base font-bold text-safar-darker">
              Choose Vehicle ({filteredVehicles.length})
            </legend>
            {typeof onOpenFleetGuide === "function" && (
              <button
                type="button"
                onClick={onOpenFleetGuide}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-safar-border bg-white px-2.5 text-xs font-semibold text-safar-dark hover:bg-safar-sidebar focus-visible:outline focus-visible:outline-2 focus-visible:outline-safar-dark"
              >
                <Info size={13} aria-hidden="true" />
                <span>Fleet Guide</span>
              </button>
            )}
          </div>

          {/* Horizontal Category Chips */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter vehicles by category">
            {CATEGORY_CHIPS.map((chip) => {
              const count = categoryCounts[chip.key] || 0;
              if (chip.key !== "all" && count === 0) return null;
              const active = categoryFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setCategoryFilter(chip.key)}
                  aria-pressed={active}
                  className={`shrink-0 min-h-9 rounded-full px-3 text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-safar-dark ${
                    active
                      ? "bg-safar-dark text-white shadow-sm"
                      : "border border-safar-borderStrong bg-white text-safar-darker hover:bg-safar-sidebar"
                  }`}
                >
                  {chip.label} ({count})
                </button>
              );
            })}
          </div>

          {filteredVehicles.length === 0 ? (
            <p className="py-4 text-center text-sm text-safar-sage">
              No listed vehicle serves this route in the selected category.
            </p>
          ) : (
            <div className="space-y-2">
              {filteredVehicles.map((v) => {
                const quote = hasRoute ? getVehicleQuote(v) : null;
                const fare = quote?.displayFare ?? null;
                const isVerifiedCard = Boolean(quote?.fareParts?.isVerifiedTariff && fare !== null);
                const selected = chosenVehicle?.key === v.key;
                return (
                  <label
                    key={v.key}
                    className={`flex min-h-[76px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                      selected
                        ? "border-safar-dark bg-safar-sidebar ring-1 ring-safar-dark"
                        : "border-safar-border bg-white hover:border-safar-borderStrong hover:bg-safar-sand/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="vehicle"
                      className="h-5 w-5 shrink-0 accent-safar-dark"
                      checked={selected}
                      onChange={() => setVehicle(v.key)}
                    />
                    <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg bg-safar-sand p-1">
                      <VehicleIllustration
                        vehicleKey={v.key}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-safar-darker">{v.label}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isVerifiedCard
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-amber-50 text-amber-900 border border-amber-200"
                          }`}
                        >
                          {isVerifiedCard ? "Verified" : "Pending"}
                        </span>
                      </div>
                      <span className="mt-0.5 block text-xs text-safar-sage">
                        {v.isPerSeat ? "Per seat" : "Whole vehicle"}
                        {v.capacity ? ` · ${v.capacity}` : ""}
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      {fare != null ? (
                        <span className="text-base font-extrabold text-safar-darker tabular-nums">
                          ₹{fare}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-safar-sage">
                          —
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </fieldset>
      </div>

      {/* Sticky Fare Summary Aside */}
      <aside className="space-y-4 md:sticky md:top-24">
        <section
          aria-live="polite"
          className="transit-card-strong rounded-2xl bg-safar-dark p-5 text-white"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-white/80">
            <span className="truncate font-semibold">
              {hasRoute ? `${from} to ${to}` : "Your fare"}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-semibold text-white">
              <ShieldCheck size={12} aria-hidden="true" />
              {verified ? "Verified" : "Unverified"}
            </span>
          </div>

          {verified ? (
            <>
              <p className="mt-2.5 text-5xl font-extrabold tracking-tight tabular-nums">
                ₹{displayFare.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-sm text-white/90">{fareParts?.chargeBasisLabel}</p>
              <p className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-xs leading-snug text-white/95">
                As per latest notified government fare ({provenance.notificationNumber},{" "}
                {provenance.notificationDate})
              </p>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-xl font-bold leading-snug">{status}</p>
              <p className="mt-1.5 text-xs text-white/80">
                SAFAR withholds numeric fares until the official Gazette PDF is verified.
              </p>
            </div>
          )}

          {verified && !isTariffWholeVehicle && (
            <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-white/10 px-3 text-sm">
              <input
                type="checkbox"
                className="h-5 w-5 accent-white"
                checked={priceMode === "full-cab"}
                onChange={(e) => setPriceMode(e.target.checked ? "full-cab" : "per-seat")}
              />
              Price for the whole vehicle
            </label>
          )}

          {hasRoute && (
            <div className="mt-4 flex gap-2">
              {typeof handleShare === "function" && (
                <button
                  type="button"
                  onClick={handleShare}
                  className={`${buttonBase} flex flex-1 items-center justify-center gap-2 bg-white text-safar-darker hover:bg-safar-sand`}
                >
                  <Share2 size={15} aria-hidden="true" />
                  <span>Share</span>
                </button>
              )}
              {typeof setShowConductorSlip === "function" && (
                <button
                  type="button"
                  onClick={() => setShowConductorSlip(true)}
                  className={`${buttonBase} flex flex-1 items-center justify-center gap-2 border border-white/50 text-white hover:bg-white/10`}
                >
                  <QrCode size={15} aria-hidden="true" />
                  <span>Slip</span>
                </button>
              )}
            </div>
          )}
        </section>

        {advisories.map((a) => (
          <p
            key={a}
            className="rounded-xl border border-amber-700 bg-amber-50 p-3 text-sm text-amber-900"
          >
            {a}
          </p>
        ))}

        <details className="transit-card rounded-2xl p-3">
          <summary className="min-h-11 cursor-pointer text-sm font-semibold text-safar-darker flex items-center">
            Asked to pay a different amount?
          </summary>
          <div className="pt-2">
            <FareComparisonPanel
              key={`${chosenVehicle?.key ?? "none"}-${priceMode}`}
              chosenVehicle={chosenVehicle}
              from={from}
              to={to}
              hasRoute={hasRoute}
              routeStageVerified={isRouteDistanceVerified}
              fareParts={fareParts}
              displayFare={displayFare}
              showToast={showToast}
              compact
            />
          </div>
        </details>

        <a
          href="tel:112"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-safar-darker underline hover:text-safar-terracotta"
        >
          Emergency: call 112
        </a>
      </aside>

      {/* Mobile Bottom Dock (only visible below md breakpoint) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-safar-borderStrong/40 bg-safar-dark/95 px-4 pt-3 pb-safe text-white backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-white/75">
              {chosenVehicle?.label || "Select vehicle"}
              {hasRoute ? ` · ${from} → ${to}` : ""}
            </p>
            <p className="text-base font-extrabold tabular-nums leading-tight">
              {verified ? `₹${displayFare.toLocaleString("en-IN")}` : "Fare not verified"}
            </p>
          </div>
          {hasRoute && typeof setShowConductorSlip === "function" ? (
            <button
              type="button"
              onClick={() => setShowConductorSlip(true)}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-safar-darker shadow-sm"
            >
              <QrCode size={14} aria-hidden="true" />
              <span>Ref Slip</span>
            </button>
          ) : (
            <a
              href="#route-origin-input"
              className="inline-flex min-h-10 shrink-0 items-center rounded-xl bg-white px-3.5 text-xs font-bold text-safar-darker shadow-sm"
            >
              Pick Route
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
