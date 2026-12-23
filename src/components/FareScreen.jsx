import React from "react";
import { ArrowDownUp, QrCode, Share2 } from "lucide-react";
import FareComparisonPanel from "./FareComparisonPanel.jsx";
import VehicleIllustration from "./VehicleIllustration.jsx";

const field =
  "w-full min-h-12 rounded-lg border border-safar-borderStrong bg-white px-3 text-base text-safar-darker focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-dark";
const button =
  "min-h-11 rounded-lg px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-safar-dark";

function PlaceField({ label, value, onChange }) {
  return (
    <label className="block text-sm font-semibold text-safar-darker">
      {label}
      <input
        className={`${field} mt-1`}
        list="safar-places"
        value={value}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export default function FareScreen({
  from, to, distance, setDistance, handleFromChange, handleToChange, handleSwap,
  popularLocations, chosenVehicle, eligibleVehicles, setVehicle, getVehicleQuote,
  currentRouteProfile, userRegionOverride, setUserRegionOverride, contextAlerts,
  fareParts, displayFare, fareState, priceMode, setPriceMode, handleShare,
  setShowConductorSlip, hasRoute, matchedCorridor, corridors = [], loadRoute, showToast,
}) {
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

  return (
    <div className="mx-auto grid max-w-4xl items-start gap-6 md:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <section aria-label="Route" className="space-y-3">
          <datalist id="safar-places">
            {popularLocations.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
          <PlaceField label="From" value={from} onChange={handleFromChange} />
          <PlaceField label="To" value={to} onChange={handleToChange} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSwap}
              className={`${button} flex items-center gap-2 border border-safar-borderStrong`}
            >
              <ArrowDownUp size={16} aria-hidden="true" /> Swap
            </button>
            <button
              type="button"
              className={`${button} underline`}
              onClick={() => {
                handleFromChange("");
                handleToChange("");
                setDistance("");
              }}
            >
              Clear
            </button>
          </div>
          {hasRoute && (
            <details className="rounded-lg border border-safar-border bg-safar-card p-3">
              <summary className="min-h-11 cursor-pointer text-sm font-semibold text-safar-darker">
                Estimate with your own distance (not an official fare)
              </summary>
              <label className="mt-2 block text-sm font-semibold text-safar-darker">
                Road distance (km)
                <input
                  className={`${field} mt-1`}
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
          {!hasRoute && corridors.length > 0 && (
            <section aria-label="Priority corridors" className="space-y-2 pt-2">
              <h2 className="text-base font-bold text-safar-darker">
                Priority Corridors ({corridors.length})
              </h2>
              <p className="text-sm text-safar-sage">
                Select a corridor to inspect status. Distances and fares are currently awaiting official source verification.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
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
                    className={`${button} flex flex-col items-start border border-safar-borderStrong bg-white text-left hover:bg-safar-sidebar`}
                  >
                    <span className="font-semibold text-safar-darker">
                      {c.origin} → {c.destination}
                    </span>
                    <span className="text-xs font-normal text-safar-sage">
                      {c.verified ? `${c.roadNetworkDistance} km (verified)` : "Pending verification"}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {hasRoute && currentRouteProfile?.isAmbiguous && (
            <label className="block text-sm font-semibold">
              Division
              <select
                className={`${field} mt-1`}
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

        <fieldset>
          <legend className="mb-2 text-base font-bold text-safar-darker">Vehicle</legend>
          {eligibleVehicles.length === 0 && (
            <p className="text-sm">No listed vehicle serves this route.</p>
          )}
          <div className="divide-y divide-safar-border overflow-hidden rounded-lg border border-safar-borderStrong bg-white">
            {eligibleVehicles.map((v) => {
              const fare = hasRoute ? getVehicleQuote(v)?.displayFare : null;
              const selected = chosenVehicle?.key === v.key;
              return (
                <label
                  key={v.key}
                  className={`flex min-h-16 cursor-pointer items-center gap-3 px-3 py-2 ${
                    selected ? "bg-safar-sidebar" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="vehicle"
                    className="h-5 w-5 accent-safar-dark"
                    checked={selected}
                    onChange={() => setVehicle(v.key)}
                  />
                  <VehicleIllustration
                    vehicleKey={v.key}
                    className="h-9 w-16 shrink-0 object-contain"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{v.label}</span>
                    <span className="block text-xs text-safar-sage">
                      {v.isPerSeat ? "Per seat" : "Whole vehicle"}
                    </span>
                  </span>
                  {fare != null && <span className="font-bold tabular-nums">₹{fare}</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <aside className="space-y-4 md:sticky md:top-24">
        <section aria-live="polite" className="rounded-lg bg-safar-dark p-5 text-white">
          <p className="text-sm">{hasRoute ? `${from} to ${to}` : "Your fare"}</p>
          {verified ? (
            <>
              <p className="mt-2 text-5xl font-bold tabular-nums">
                ₹{displayFare.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-sm">{fareParts?.chargeBasisLabel}</p>
              <p className="mt-3 text-sm">
                As per latest notified government fare ({provenance.notificationNumber},{" "}
                {provenance.notificationDate})
              </p>
            </>
          ) : (
            <p className="mt-2 text-xl font-bold leading-snug">{status}</p>
          )}
          {verified && !isTariffWholeVehicle && (
            <label className="mt-3 flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-5 w-5"
                checked={priceMode === "full-cab"}
                onChange={(e) => setPriceMode(e.target.checked ? "full-cab" : "per-seat")}
              />
              Price for the whole vehicle
            </label>
          )}
          {hasRoute && (
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleShare}
                className={`${button} flex flex-1 items-center justify-center gap-2 bg-white text-safar-darker`}
              >
                <Share2 size={16} aria-hidden="true" /> Share
              </button>
              {fareParts?.isViable && (
                <button
                  type="button"
                  onClick={() => setShowConductorSlip(true)}
                  className={`${button} flex flex-1 items-center justify-center gap-2 border border-white`}
                >
                  <QrCode size={16} aria-hidden="true" /> Slip
                </button>
              )}
            </div>
          )}
        </section>

        {advisories.map((a) => (
          <p
            key={a}
            className="rounded-lg border border-amber-700 bg-amber-50 p-3 text-sm text-amber-900"
          >
            {a}
          </p>
        ))}

        <details className="rounded-lg border border-safar-border bg-safar-card p-3">
          <summary className="min-h-11 cursor-pointer text-sm font-semibold">
            Asked to pay a different amount?
          </summary>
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
        </details>

        <a href="tel:112" className="inline-block min-h-11 py-2 text-sm font-semibold underline">
          Emergency: call 112
        </a>
      </aside>
    </div>
  );
}
