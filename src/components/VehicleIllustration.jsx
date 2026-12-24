import React from "react";

/**
 * High-fidelity, responsive vector illustrations and recognition metadata
 * for all 14 statutory transit vehicle types across Jammu & Kashmir.
 */

export const VEHICLE_VISUAL_META = {
  "shared-cab": {
    name: "Tata Sumo / Bolero",
    categoryLabel: "Shared Maxi-Cab",
    hallmark: "Boxy White 4x4 with Heavy-Duty Roof Luggage Carrier & Tarpaulin",
    howToSpot: "Found at dedicated Sumo Stands (TRC, Batamaloo, Pantha Chowk in Srinagar; Jewel Chowk in Jammu). Drivers call out destinations.",
    luggage: "Heavy Rooftop Luggage (2-3 large bags/suitcases strapped on carrier)",
    idealFor: "Mountain Passes, Alpine Corridors & Inter-District Routes (All 20 Districts)",
    tagline: "The lifeline of J&K mountain highways",
    accentColor: "#a94f27",
    bgGradient: "from-amber-500/10 via-orange-500/5 to-transparent",
  },
  "mini-bus": {
    name: "Matador (Tata 407 / Swaraj Mazda)",
    categoryLabel: "Stage Carriage Mini-Bus",
    hallmark: "Iconic Blue & Cream or Green/White Tata 407 with curved front nose",
    howToSpot: "Stationed at General Bus Stands, Lal Chowk, Batamaloo & all arterial district stops. Frequent boarding every 5-10 minutes.",
    luggage: "Medium (Under-seat & rear aisle space for shopping bags & duffels)",
    idealFor: "Intra-District Arterials & Suburban Stages (5–45 km)",
    tagline: "Universal high-frequency transit across Kashmir & Jammu plains",
    accentColor: "#557b72",
    bgGradient: "from-emerald-600/10 via-teal-600/5 to-transparent",
  },
  "vikram-tempo": {
    name: "Vikram Tempo (6-Seater)",
    categoryLabel: "Jammu Urban Stage Shuttle",
    hallmark: "Long-wheelbase diesel tempo with canvas roof and facing longitudinal rear benches",
    howToSpot: "Found across Jammu Urban areas (Satwari, Gandhi Nagar, Canal Road, Jewel, Janipur). Tariff verification pending.",
    luggage: "Light Hand Baggage only",
    idealFor: "Jammu City Intra-Urban Hubs (0–15 km)",
    tagline: "Jammu's multi-passenger shared tempo",
    accentColor: "#a65c2a",
    bgGradient: "from-orange-600/10 via-amber-600/5 to-transparent",
  },
  "e-rickshaw": {
    name: "E-Rickshaw (Battery Toto)",
    categoryLabel: "Zero-Emission Local Feeder",
    hallmark: "Bright Green lightweight open-frame electric toto with weather canopy",
    howToSpot: "Active in Srinagar SMC, Jammu JMC, Katra town, and Baramulla markets. Wave down anywhere for short 1-4 km hops.",
    luggage: "Handbags & Grocery Bags only",
    idealFor: "Short Market Hops, Hospital Feeder & Inner City Streets (1–6 km)",
    tagline: "Quiet, non-polluting local point-to-point hop",
    accentColor: "#2f855a",
    bgGradient: "from-emerald-500/10 via-green-500/5 to-transparent",
  },
  "e-auto": {
    name: "E-Auto (Mahindra Treo / Piaggio)",
    categoryLabel: "Metered Electric Auto",
    hallmark: "Aerodynamic dual-tone emerald & white closed cabin with 'EV' emblem",
    howToSpot: "Available at Srinagar & Jammu auto stands and key intersections. Tariff pending official S.O. 126 PDF verification.",
    luggage: "1-2 Small Suitcases or Duffel Bags behind rear seat",
    idealFor: "Intra-City Trips up to 12 km within municipal corporation bounds",
    tagline: "Electric urban mobility",
    accentColor: "#237249",
    bgGradient: "from-teal-600/10 via-emerald-600/5 to-transparent",
  },
  "auto": {
    name: "Auto Rickshaw (Bajaj RE)",
    categoryLabel: "Standard 3-Wheeler Auto",
    hallmark: "Classic Yellow canopy with Black metal chassis and front circular headlight",
    howToSpot: "Stationed at designated Municipal Auto Stands near railway stations, hospitals, and commercial markets.",
    luggage: "Up to 2 Medium Duffel Bags",
    idealFor: "City-Wide Point-to-Point Transit (1–15 km)",
    tagline: "Three-wheeler transport across J&K towns",
    accentColor: "#bc8a20",
    bgGradient: "from-amber-600/10 via-yellow-600/5 to-transparent",
  },
  "tata-magic": {
    name: "Tata Magic / Maruti Eeco",
    categoryLabel: "Suburban Feeder Van",
    hallmark: "White compact passenger minivan with sliding side passenger door",
    howToSpot: "Frequent feeder routes in Baramulla, Sopore, Kupwara, Outer Jammu & rural ring roads. Tariff verification pending.",
    luggage: "Medium (Under seat & small boot storage)",
    idealFor: "Semi-Urban & Rural Connector Routes (3–20 km)",
    tagline: "Comfortable high-frequency suburban shared shuttle",
    accentColor: "#c27438",
    bgGradient: "from-amber-600/10 via-stone-500/5 to-transparent",
  },
  "private-bus": {
    name: "Private Stage Bus (32+ Seater)",
    categoryLabel: "Trunk Highway Stage Carriage",
    hallmark: "Large 32+ passenger coach in multi-color livery with front destination placard",
    howToSpot: "Departs from District General Bus Stands (Pantha Chowk, Batamaloo, Jammu General Stand) connecting major towns via national highways.",
    luggage: "Full Luggage Hold (Underbelly cargo bays & interior overhead racks)",
    idealFor: "Inter-District Trunk Highways (Srinagar-Jammu-Katra-Poonch)",
    tagline: "Economical high-capacity corridor transportation",
    accentColor: "#3f6e5b",
    bgGradient: "from-emerald-700/10 via-cyan-700/5 to-transparent",
  },
  "force-traveler": {
    name: "Force Traveller (14-Seater)",
    categoryLabel: "Tourist & Group Maxi-Cab",
    hallmark: "High-roof white van with large panoramic dark tinted windows & roof AC unit",
    howToSpot: "TRC Srinagar, Srinagar Airport, Katra SMVD Shrine Board stands & Gulmarg/Pahalgam tourist stands. Shared or Full Charter.",
    luggage: "Large Rear Cargo Compartment (10+ full suitcases)",
    idealFor: "Tourist Circuits, Family Charters & Scenic Highland Highway Hops",
    tagline: "Premium group travel for J&K alpine destinations",
    accentColor: "#2c5282",
    bgGradient: "from-blue-600/10 via-indigo-600/5 to-transparent",
  },
  "taxi-sedan": {
    name: "Sedan Taxi (Dzire / Etios)",
    categoryLabel: "Private Contract Tourist Cab",
    hallmark: "White/Silver modern compact sedan with yellow commercial plate / taxi badge",
    howToSpot: "Available at Airport Taxi stands, tourist taxi unions, hotels, and pre-paid counters across Srinagar, Jammu & Katra.",
    luggage: "Full Sedan Boot (3-4 suitcases comfortably)",
    idealFor: "Airport Transfers, Point-to-Point City Rides & Family Tours",
    tagline: "Private point-to-point contract cab hire",
    accentColor: "#3e6b8a",
    bgGradient: "from-sky-600/10 via-slate-600/5 to-transparent",
  },
  "taxi-suv": {
    name: "Premium Tourist Cab (Innova / Fortuner)",
    categoryLabel: "Premium Alpine Tourist SUV",
    hallmark: "Silver/Graphite Toyota Innova Crysta or Fortuner with sleek roof luggage rack",
    howToSpot: "Stationed at Premium Tourist Taxi Stands (TRC Srinagar, Jammu Airport, Katra). Required for high-altitude passes during winter/monsoon.",
    luggage: "Heavy Baggage (Spacious boot + rooftop carrier)",
    idealFor: "All-Weather Alpine Passes, Gulmarg, Sonmarg, Sinthan Top, Leh Road",
    tagline: "Robust all-terrain alpine comfort for mountain highways",
    accentColor: "#28536b",
    bgGradient: "from-cyan-700/10 via-blue-700/5 to-transparent",
  },
  "taxi-maxi-base": {
    name: "Base Taxi / Maxi Cab (Sumo, Bolero, Winger)",
    categoryLabel: "Base Contract Maxi-Cab",
    hallmark: "Whole-vehicle hire of Tata Sumo, Bolero, or Winger for private trips",
    howToSpot: "Available at district taxi stands and tourist booking counters. Fare verification pending.",
    luggage: "Heavy Rooftop / Rear Cargo",
    idealFor: "Whole-vehicle charters and inter-district routes",
    tagline: "Private base-category maxi-cab hire",
    accentColor: "#a94f27",
    bgGradient: "from-amber-500/10 via-orange-500/5 to-transparent",
  },
  "taxi-medium": {
    name: "Medium Tourist Cab (Tavera, Scorpio, Xylo)",
    categoryLabel: "Medium Tourist SUV / MUV",
    hallmark: "Whole-vehicle hire of Chevrolet Tavera, Mahindra Scorpio, or Xylo",
    howToSpot: "Available at tourist taxi stands across Srinagar, Jammu, and Katra. Fare verification pending.",
    luggage: "Large Boot + Rooftop Carrier",
    idealFor: "Family tours and inter-district highway trips",
    tagline: "Mid-tier private tourist cab hire",
    accentColor: "#3e6b8a",
    bgGradient: "from-sky-600/10 via-slate-600/5 to-transparent",
  },
  "ac-coach": {
    name: "AC Coach",
    categoryLabel: "Air-Conditioned Passenger Coach",
    hallmark: "Large air-conditioned intercity coach with tinted panoramic windows",
    howToSpot: "Operates from major bus stands and terminals. Confirm permit and service class in S.O. 126 PDF.",
    luggage: "Underbelly luggage bay and overhead racks",
    idealFor: "Long-distance intercity highways",
    tagline: "Air-conditioned highway coach travel",
    accentColor: "#3f6e5b",
    bgGradient: "from-emerald-700/10 via-cyan-700/5 to-transparent",
  },
};

/**
 * Tata Sumo / Bolero SVG (Shared Cab)
 * Features: Classic boxy frame, front bumper guards, heavy-duty roof rack with strapped luggage, rear spare wheel
 */
export function TataSumoIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="sumoBody" x1="0" y1="20" x2="0" y2="70" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#ffffff"/>
      <stop offset="55%" stopColor="#f1f5f9"/>
      <stop offset="100%" stopColor="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="sumoTarp" x1="0" y1="10" x2="0" y2="25" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#f97316"/>
      <stop offset="100%" stopColor="#c2410c"/>
    </linearGradient>
    <linearGradient id="sumoGlass" x1="0" y1="25" x2="0" y2="50" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#64748b"/>
      <stop offset="100%" stopColor="#1e293b"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="84" ry="4" fill="#0f172a" opacity="0.22"/>
  {/*  Roof Rack & Orange Luggage Tarp  */}
  <rect x="52" y="11" width="76" height="13" rx="3" fill="url(#sumoTarp)"/>
  <path d="M 66 11 L 66 24 M 82 11 L 82 24 M 98 11 L 98 24 M 114 11 L 114 24" stroke="#fed7aa" strokeWidth="1.2"/>
  <rect x="46" y="21" width="90" height="4" rx="1.5" fill="#334155"/>
  <path d="M 52 25 L 52 29 M 80 25 L 80 29 M 108 25 L 108 29 M 132 25 L 132 29" stroke="#334155" strokeWidth="1.8" strokeLinecap="round"/>
  {/*  Main Sumo / Bolero Body  */}
  <path d="M 24 44 L 32 30 C 34 29 37 28 41 28 L 138 28 C 143 28 147 31 150 36 L 163 51 L 176 54 C 180 55 182 58 182 62 L 182 68 C 182 71 180 73 176 73 L 157 73 A 14 14 0 0 1 129 73 L 69 73 A 14 14 0 0 1 41 73 L 24 73 C 21 73 19 71 19 68 L 19 49 C 19 46 21 44 24 44 Z" fill="url(#sumoBody)" stroke="#94a3b8" strokeWidth="0.8"/>
  {/*  Rear Spare Wheel Mounted  */}
  <rect x="14" y="42" width="7" height="25" rx="3.5" fill="#1e293b"/>
  {/*  Windows  */}
  <path d="M 40 32 L 67 32 L 67 48 L 33 48 L 33 37 C 33 34 36 32 40 32 Z" fill="url(#sumoGlass)"/>
  <rect x="71" y="32" width="34" height="16" rx="1" fill="url(#sumoGlass)"/>
  <path d="M 109 32 L 135 32 C 138 32 141 34 143 37 L 151 48 L 109 48 Z" fill="url(#sumoGlass)"/>
  {/*  Windshield Reflection  */}
  <path d="M 132 34 L 145 46" stroke="#94a3b8" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
  {/*  Door Cuts & Handles  */}
  <line x1="70" y1="32" x2="70" y2="67" stroke="#94a3b8" strokeWidth="1"/>
  <line x1="108" y1="32" x2="108" y2="67" stroke="#94a3b8" strokeWidth="1"/>
  <rect x="73" y="52" width="7" height="2" rx="1" fill="#475569"/>
  <rect x="111" y="52" width="7" height="2" rx="1" fill="#475569"/>
  {/*  Dark Side Protective Cladding  */}
  <path d="M 20 64 L 41 64 A 14 14 0 0 1 69 64 L 129 64 A 14 14 0 0 1 157 64 L 180 64 L 180 69 L 157 69 A 14 14 0 0 1 129 69 L 69 69 A 14 14 0 0 1 41 69 L 20 69 Z" fill="#334155"/>
  {/*  Headlamp & Grille Front  */}
  <path d="M 178 55 L 182 55 L 182 62 L 178 62 Z" fill="#fef08a" stroke="#eab308" strokeWidth="0.5"/>
  <rect x="178" y="63" width="3" height="3" rx="0.5" fill="#f97316"/>
  <rect x="172" y="66" width="10" height="5" rx="1" fill="#1e293b"/>
  {/*  Wheels  */}
  <g>
    <circle cx="55" cy="73" r="13" fill="#1e293b"/>
    <circle cx="55" cy="73" r="8" fill="#64748b"/>
    <circle cx="55" cy="73" r="4" fill="#cbd5e1"/>
    <circle cx="55" cy="73" r="1.5" fill="#1e293b"/>
  </g>
  <g>
    <circle cx="143" cy="73" r="13" fill="#1e293b"/>
    <circle cx="143" cy="73" r="8" fill="#64748b"/>
    <circle cx="143" cy="73" r="4" fill="#cbd5e1"/>
    <circle cx="143" cy="73" r="1.5" fill="#1e293b"/>
  </g>
</svg>
  );
}

export function MatadorIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="matadorCream" x1="0" y1="20" x2="0" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#fffdf5"/>
      <stop offset="100%" stopColor="#ede4c8"/>
    </linearGradient>
    <linearGradient id="matadorBlue" x1="0" y1="48" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#2563eb"/>
      <stop offset="60%" stopColor="#1d4ed8"/>
      <stop offset="100%" stopColor="#1e3a8a"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="88" ry="4" fill="#0f172a" opacity="0.22"/>
  {/*  Destination Header Board  */}
  <rect x="70" y="14" width="56" height="8" rx="2" fill="#1e3a8a" stroke="#dbeafe" strokeWidth="0.8"/>
  <text x="75" y="20" fill="#fef08a" fontSize="5" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">TATA 407 MATADOR</text>
  {/*  Upper Cream Body  */}
  <path d="M 22 30 C 22 24 28 20 36 20 L 152 20 C 162 20 171 25 174 34 L 178 48 L 22 48 Z" fill="url(#matadorCream)"/>
  {/*  Lower Royal Blue Body  */}
  <path d="M 22 48 L 178 48 L 183 56 C 185 62 182 70 176 72 L 160 72 A 13 13 0 0 1 134 72 L 76 72 A 13 13 0 0 1 50 72 L 22 72 Z" fill="url(#matadorBlue)"/>
  {/*  Red Transit Accent Stripe  */}
  <rect x="22" y="47" width="158" height="3" fill="#dc2626"/>
  {/*  Bus Windows Row  */}
  <g fill="#1e293b">
    <rect x="26" y="24" width="16" height="20" rx="1.5"/>
    <rect x="46" y="24" width="22" height="20" rx="1.5"/>
    <rect x="72" y="24" width="22" height="20" rx="1.5"/>
    <rect x="98" y="24" width="22" height="20" rx="1.5"/>
    <rect x="124" y="24" width="22" height="20" rx="1.5"/>
    {/*  Curved Driver Cab Windshield  */}
    <path d="M 150 24 L 165 24 C 170 27 172 32 174 42 L 150 42 Z"/>
  </g>
  {/*  Window Dividers  */}
  <line x1="57" y1="24" x2="57" y2="44" stroke="#94a3b8" strokeWidth="0.8"/>
  <line x1="83" y1="24" x2="83" y2="44" stroke="#94a3b8" strokeWidth="0.8"/>
  <line x1="109" y1="24" x2="109" y2="44" stroke="#94a3b8" strokeWidth="0.8"/>
  <line x1="135" y1="24" x2="135" y2="44" stroke="#94a3b8" strokeWidth="0.8"/>
  {/*  Grille & Headlamp  */}
  <rect x="179" y="54" width="4" height="8" rx="1.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.6"/>
  <rect x="176" y="63" width="6" height="3" rx="1" fill="#475569"/>
  {/*  Rear Wheels (Dual Heavy-Duty)  */}
  <g>
    <circle cx="61" cy="72" r="13" fill="#1e293b"/>
    <circle cx="65" cy="72" r="13" fill="#1e293b"/>
    <circle cx="63" cy="72" r="8" fill="#64748b"/>
    <circle cx="63" cy="72" r="4" fill="#cbd5e1"/>
    <circle cx="63" cy="72" r="1.5" fill="#1e293b"/>
  </g>
  {/*  Front Steering Wheel  */}
  <g>
    <circle cx="147" cy="72" r="13" fill="#1e293b"/>
    <circle cx="147" cy="72" r="8" fill="#64748b"/>
    <circle cx="147" cy="72" r="4" fill="#cbd5e1"/>
    <circle cx="147" cy="72" r="1.5" fill="#1e293b"/>
  </g>
</svg>
  );
}

export function VikramTempoIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 220 92" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="vikramLower" x1="0" y1="46" x2="0" y2="73" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c2410c"/>
          <stop offset="100%" stopColor="#7c2d12"/>
        </linearGradient>
        <linearGradient id="vikramCanopy" x1="0" y1="16" x2="0" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef3c7"/>
          <stop offset="100%" stopColor="#d6cbb0"/>
        </linearGradient>
        <linearGradient id="vikramInterior" x1="0" y1="26" x2="0" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155"/>
          <stop offset="100%" stopColor="#1e293b"/>
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="82" rx="96" ry="4" fill="#0f172a" opacity="0.22"/>
      <path d="M 18 22 C 18 18 23 16 30 16 L 160 16 C 166 16 170 19 170 24 L 170 27 L 18 27 Z" fill="url(#vikramCanopy)" stroke="#7c2d12" strokeWidth="0.9"/>
      <line x1="24" y1="13" x2="156" y2="13" stroke="#475569" strokeWidth="1.3" strokeLinecap="round"/>
      <rect x="20" y="27" width="110" height="27" fill="url(#vikramInterior)"/>
      <rect x="26" y="42" width="28" height="10" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="0.6"/>
      <rect x="58" y="42" width="28" height="10" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="0.6"/>
      <rect x="90" y="42" width="28" height="10" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="0.6"/>
      <rect x="26" y="36" width="28" height="6" rx="1.5" fill="#64748b"/>
      <rect x="58" y="36" width="28" height="6" rx="1.5" fill="#64748b"/>
      <rect x="90" y="36" width="28" height="6" rx="1.5" fill="#64748b"/>
      <line x1="20" y1="27" x2="20" y2="54" stroke="#1e293b" strokeWidth="2.2"/>
      <line x1="56" y1="27" x2="56" y2="54" stroke="#1e293b" strokeWidth="1.8"/>
      <line x1="92" y1="27" x2="92" y2="54" stroke="#1e293b" strokeWidth="1.8"/>
      <line x1="129" y1="27" x2="129" y2="54" stroke="#1e293b" strokeWidth="2.4"/>
      <line x1="20" y1="45" x2="129" y2="45" stroke="#e2e8f0" strokeWidth="1.8"/>
      <path d="M 130 27 L 164 27 L 170 46 L 130 46 Z" fill="#0f172a"/>
      <polygon points="134,30 161,30 165,44 134,44" fill="#385263"/>
      <rect x="12" y="65" width="9" height="4" rx="1" fill="#334155"/>
      <path d="M 18 52 L 169 52 L 174 47 L 198 52 C 202 53 204 57 204 62 L 204 69 C 204 71 202 73 199 73 L 191 73 A 13 13 0 0 1 165 73 L 69 73 A 13 13 0 0 1 43 73 L 20 73 C 18 73 17 71 17 69 L 17 54 C 17 53 17.5 52 18 52 Z" fill="url(#vikramLower)" stroke="#431407" strokeWidth="0.8"/>
      <rect x="18" y="52" width="150" height="3.5" fill="#fde68a"/>
      <rect x="34" y="58" width="84" height="10" rx="2" fill="#431407" opacity="0.9"/>
      <text x="76" y="65" fill="#fef3c7" fontSize="5.6" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle" letterSpacing="0.4">VIKRAM • 6 SEATS</text>
      <circle cx="201" cy="60" r="4" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8"/>
      <circle cx="56" cy="73" r="13" fill="#1e293b"/>
      <circle cx="56" cy="73" r="7.8" fill="#64748b"/>
      <circle cx="56" cy="73" r="3.6" fill="#cbd5e1"/>
      <circle cx="178" cy="73" r="12.5" fill="#1e293b"/>
      <circle cx="178" cy="73" r="7.2" fill="#64748b"/>
      <circle cx="178" cy="73" r="3.2" fill="#cbd5e1"/>
    </svg>
  );
}

export function ERickshawIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="erickGreen" x1="0" y1="40" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#10b981"/>
      <stop offset="100%" stopColor="#047857"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="74" ry="4" fill="#0f172a" opacity="0.2"/>
  {/*  Curved Yellow Weather Canopy  */}
  <path d="M 40 25 C 40 19 60 16 100 16 C 140 16 156 20 156 26 L 154 32 L 40 32 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8"/>
  {/*  Canopy Steel Tubular Frame  */}
  <line x1="44" y1="32" x2="44" y2="60" stroke="#1f2937" strokeWidth="1.8"/>
  <line x1="88" y1="32" x2="88" y2="60" stroke="#1f2937" strokeWidth="1.8"/>
  <line x1="136" y1="32" x2="136" y2="52" stroke="#1f2937" strokeWidth="1.8"/>
  {/*  Transparent Passenger Windscreen  */}
  <polygon points="133,32 148,32 145,52 133,52" fill="#38bdf8" fillOpacity="0.3" stroke="#1f2937" strokeWidth="1"/>
  {/*  Passenger Body Shell  */}
  <path d="M 41 58 L 118 58 L 128 50 L 152 50 L 158 65 L 158 72 L 144 72 A 12 12 0 0 1 120 72 L 78 72 A 12 12 0 0 1 54 72 L 41 72 Z" fill="url(#erickGreen)"/>
  {/*  Passenger Cushions  */}
  <rect x="50" y="48" width="34" height="10" rx="2" fill="#1e293b"/>
  <rect x="88" y="52" width="28" height="8" rx="1.5" fill="#1e293b"/>
  {/*  EV Battery Emblem on Side  */}
  <circle cx="68" cy="65" r="4.5" fill="#fef08a"/>
  <path d="M 68 62 L 66 65 L 68 65 L 67 68 L 70 64 L 68 64 Z" fill="#047857"/>
  {/*  Front Bright Round LED  */}
  <circle cx="158" cy="58" r="3.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8"/>
  {/*  Wheels with Clean Wire Spokes  */}
  <g>
    <circle cx="66" cy="74" r="11" fill="#111827"/>
    <circle cx="66" cy="74" r="7" fill="#9ca3af"/>
    <circle cx="66" cy="74" r="3" fill="#111827"/>
    <line x1="66" y1="67" x2="66" y2="81" stroke="#4b5563" strokeWidth="0.8"/>
    <line x1="59" y1="74" x2="73" y2="74" stroke="#4b5563" strokeWidth="0.8"/>
  </g>
  <g>
    <circle cx="150" cy="74" r="11" fill="#111827"/>
    <circle cx="150" cy="74" r="7" fill="#9ca3af"/>
    <circle cx="150" cy="74" r="3" fill="#111827"/>
    <line x1="150" y1="67" x2="150" y2="81" stroke="#4b5563" strokeWidth="0.8"/>
    <line x1="143" y1="74" x2="157" y2="74" stroke="#4b5563" strokeWidth="0.8"/>
  </g>
</svg>
  );
}

export function EAutoIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="eautoGradient" x1="0" y1="24" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#10b981"/>
      <stop offset="60%" stopColor="#059669"/>
      <stop offset="100%" stopColor="#047857"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="76" ry="4" fill="#0f172a" opacity="0.2"/>
  {/*  Aerodynamic Green Body Shell  */}
  <path d="M 38 56 C 38 34 52 24 92 24 L 125 24 C 146 24 158 34 162 50 L 165 65 L 158 73 L 142 73 A 12 12 0 0 1 118 73 L 82 73 A 12 12 0 0 1 58 73 L 38 73 Z" fill="url(#eautoGradient)"/>
  {/*  Contrasting White Passenger Cutout Door  */}
  <path d="M 68 44 L 118 44 C 122 44 126 48 125 54 L 120 70 L 68 70 Z" fill="#f8fafc"/>
  {/*  Cabin Glass & Panoramic Front Windshield  */}
  <path d="M 123 26 L 153 32 C 158 38 160 48 158 55 L 130 55 Z" fill="#1e3a4a"/>
  <line x1="143" y1="55" x2="151" y2="36" stroke="#94a3b8" strokeWidth="1"/>
  {/*  Interior Passenger Seat  */}
  <rect x="70" y="32" width="46" height="20" rx="3" fill="#0f172a" opacity="0.85"/>
  <rect x="75" y="48" width="34" height="6" rx="1.5" fill="#334155"/>
  {/*  Emerald Green EV Badge  */}
  <circle cx="94" cy="58" r="6.5" fill="#047857"/>
  <text x="90" y="60.5" fill="#ffffff" fontSize="5.5" fontWeight="900" fontFamily="sans-serif">EV</text>
  {/*  Modern Sleek Headlight  */}
  <rect x="162" y="58" width="4" height="8" rx="1.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="0.8"/>
  {/*  Wheels  */}
  <g>
    <circle cx="70" cy="73" r="12" fill="#1e293b"/>
    <circle cx="70" cy="73" r="7.5" fill="#64748b"/>
    <circle cx="70" cy="73" r="3" fill="#10b981"/>
  </g>
  <g>
    <circle cx="150" cy="73" r="12" fill="#1e293b"/>
    <circle cx="150" cy="73" r="7.5" fill="#64748b"/>
    <circle cx="150" cy="73" r="3" fill="#10b981"/>
  </g>
</svg>
  );
}

export function AutoRickshawIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="autoYellow" x1="0" y1="20" x2="0" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#fbbf24"/>
      <stop offset="100%" stopColor="#d97706"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="74" ry="4" fill="#0f172a" opacity="0.2"/>
  {/*  Yellow Hood Canopy  */}
  <path d="M 40 48 C 40 30 58 22 104 22 C 132 22 146 28 152 40 L 150 50 L 40 50 Z" fill="url(#autoYellow)"/>
  {/*  Black Metallic Lower Chassis  */}
  <path d="M 40 50 L 150 50 L 156 62 L 158 73 L 142 73 A 12 12 0 0 1 118 73 L 82 73 A 12 12 0 0 1 58 73 L 39 73 Z" fill="#1e2429"/>
  {/*  Windshield & Front Glass  */}
  <polygon points="120,28 148,32 144,48 120,48" fill="#334e68"/>
  <line x1="136" y1="30" x2="132" y2="46" stroke="#94a3b8" strokeWidth="0.8"/>
  {/*  Fare Meter Box (Red LED)  */}
  <rect x="124" y="44" width="7" height="4.5" rx="1" fill="#dc2626"/>
  <circle cx="127.5" cy="46" r="0.8" fill="#fef08a"/>
  {/*  Passenger Compartment Opening  */}
  <rect x="68" y="31" width="46" height="23" rx="2" fill="#0f172a" opacity="0.9"/>
  <line x1="68" y1="51" x2="114" y2="51" stroke="#f59e0b" strokeWidth="1.8"/>
  {/*  Front Round Headlamp  */}
  <circle cx="155" cy="61" r="4.5" fill="#fef08a" stroke="#d1d5db" strokeWidth="0.8"/>
  {/*  Yellow Number Plate Strip  */}
  <rect x="44" y="62" width="14" height="4.5" rx="1" fill="#facc15"/>
  <text x="45.5" y="65.5" fill="#000" fontSize="3.5" fontWeight="bold" fontFamily="sans-serif">JK 01</text>
  {/*  Wheels  */}
  <g>
    <circle cx="70" cy="73" r="12" fill="#111827"/>
    <circle cx="70" cy="73" r="7" fill="#6b7280"/>
    <circle cx="70" cy="73" r="2.5" fill="#111827"/>
  </g>
  <g>
    <circle cx="146" cy="73" r="12" fill="#111827"/>
    <circle cx="146" cy="73" r="7" fill="#6b7280"/>
    <circle cx="146" cy="73" r="2.5" fill="#111827"/>
  </g>
</svg>
  );
}

export function TataMagicIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="magicWhite" x1="0" y1="24" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#ffffff"/>
      <stop offset="70%" stopColor="#f1f5f9"/>
      <stop offset="100%" stopColor="#cbd5e1"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="84" ry="4" fill="#0f172a" opacity="0.2"/>
  {/*  Minivan Body Contour  */}
  <path d="M 28 34 C 28 28 35 25 44 25 L 140 25 C 152 25 161 31 165 44 L 169 60 C 170 66 169 72 165 73 L 150 73 A 12 12 0 0 1 126 73 L 74 73 A 12 12 0 0 1 50 73 L 28 73 Z" fill="url(#magicWhite)" stroke="#94a3b8" strokeWidth="0.8"/>
  {/*  Dark Rocker Panel Skirt  */}
  <rect x="28" y="68" width="138" height="4" fill="#334155"/>
  {/*  Slanted Front Windshield  */}
  <path d="M 126 28 L 154 32 L 160 50 L 126 50 Z" fill="#294354"/>
  {/*  Side Passenger Windows  */}
  <rect x="80" y="29" width="41" height="21" rx="1.5" fill="#294354"/>
  <rect x="34" y="29" width="41" height="21" rx="1.5" fill="#294354"/>
  {/*  Sliding Door Rail & Handle  */}
  <line x1="66" y1="56" x2="126" y2="56" stroke="#94a3b8" strokeWidth="1.2"/>
  <rect x="116" y="52" width="6" height="2" rx="0.8" fill="#334155"/>
  {/*  Headlamp & Signal  */}
  <rect x="166" y="52" width="4" height="9" rx="1.5" fill="#fef08a" stroke="#cbd5e1" strokeWidth="0.6"/>
  <rect x="166" y="61" width="4" height="3" rx="0.8" fill="#f59e0b"/>
  {/*  Wheels  */}
  <g>
    <circle cx="62" cy="73" r="12" fill="#1e293b"/>
    <circle cx="62" cy="73" r="7.5" fill="#64748b"/>
    <circle cx="62" cy="73" r="3" fill="#cbd5e1"/>
  </g>
  <g>
    <circle cx="138" cy="73" r="12" fill="#1e293b"/>
    <circle cx="138" cy="73" r="7.5" fill="#64748b"/>
    <circle cx="138" cy="73" r="3" fill="#cbd5e1"/>
  </g>
</svg>
  );
}

export function PrivateBusIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="busRed" x1="0" y1="20" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#dc2626"/>
      <stop offset="50%" stopColor="#b91c1c"/>
      <stop offset="100%" stopColor="#7f1d1d"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="92" ry="4" fill="#0f172a" opacity="0.22"/>
  {/*  Main Coach Body  */}
  <path d="M 16 28 C 16 23 22 19 31 19 L 168 19 C 178 19 184 25 186 35 L 187 62 C 187 69 183 73 177 73 L 162 73 A 12 12 0 0 1 138 73 L 70 73 A 12 12 0 0 1 46 73 L 16 73 Z" fill="url(#busRed)"/>
  {/*  Cream Roof Trim  */}
  <rect x="16" y="19" width="170" height="4.5" fill="#fef3c7"/>
  {/*  J&K STAGE Destination Placard  */}
  <rect x="148" y="22" width="34" height="6.5" rx="1" fill="#0f172a"/>
  <text x="151" y="27" fill="#facc15" fontSize="4" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">J&K STAGE</text>
  {/*  Touring Windows Row  */}
  <g fill="#1e293b">
    <rect x="22" y="26" width="16" height="23" rx="1.5"/>
    <rect x="41" y="26" width="18" height="23" rx="1.5"/>
    <rect x="62" y="26" width="18" height="23" rx="1.5"/>
    <rect x="83" y="26" width="18" height="23" rx="1.5"/>
    <rect x="104" y="26" width="18" height="23" rx="1.5"/>
    <rect x="125" y="26" width="18" height="23" rx="1.5"/>
    {/*  Front Panoramic Driver Screen  */}
    <path d="M 146 26 L 180 26 C 184 31 185 38 185 49 L 146 49 Z"/>
  </g>
  {/*  Underfloor Luggage Compartments  */}
  <rect x="70" y="59" width="28" height="10" rx="1" fill="#581c1c" stroke="#991b1b" strokeWidth="0.6"/>
  <rect x="101" y="59" width="28" height="10" rx="1" fill="#581c1c" stroke="#991b1b" strokeWidth="0.6"/>
  {/*  Front Headlamp Unit  */}
  <rect x="184" y="54" width="3.5" height="10" rx="1" fill="#fef08a" stroke="#d97706" strokeWidth="0.6"/>
  {/*  Heavy Dual Rear Wheels  */}
  <g>
    <circle cx="58" cy="73" r="13" fill="#111827"/>
    <circle cx="58" cy="73" r="8" fill="#4b5563"/>
    <circle cx="58" cy="73" r="3.5" fill="#9ca3af"/>
  </g>
  {/*  Front Steering Wheel  */}
  <g>
    <circle cx="150" cy="73" r="13" fill="#111827"/>
    <circle cx="150" cy="73" r="8" fill="#4b5563"/>
    <circle cx="150" cy="73" r="3.5" fill="#9ca3af"/>
  </g>
</svg>
  );
}

export function ForceTravelerIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="travellerBody" x1="0" y1="20" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#ffffff"/>
      <stop offset="65%" stopColor="#f1f5f9"/>
      <stop offset="100%" stopColor="#cbd5e1"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="88" ry="4" fill="#0f172a" opacity="0.22"/>
  {/*  High-Roof AC Condenser Unit  */}
  <rect x="72" y="13" width="40" height="6" rx="2" fill="#334155"/>
  <line x1="80" y1="16" x2="104" y2="16" stroke="#64748b" strokeWidth="0.8"/>
  {/*  High-Roof Tourist Van Body  */}
  <path d="M 24 33 C 24 24 32 19 43 19 L 148 19 C 159 19 168 25 172 37 L 178 59 C 179 66 176 73 170 73 L 155 73 A 12 12 0 0 1 131 73 L 75 73 A 12 12 0 0 1 51 73 L 24 73 Z" fill="url(#travellerBody)" stroke="#94a3b8" strokeWidth="0.8"/>
  {/*  Full-Length Privacy Tint Glass Band  */}
  <path d="M 30 28 L 142 28 L 170 34 L 174 50 L 30 50 Z" fill="#0f172a"/>
  <line x1="62" y1="28" x2="62" y2="50" stroke="#f1f5f9" strokeWidth="1.5"/>
  <line x1="95" y1="28" x2="95" y2="50" stroke="#f1f5f9" strokeWidth="1.5"/>
  <line x1="128" y1="28" x2="128" y2="50" stroke="#f1f5f9" strokeWidth="1.5"/>
  {/*  Royal Blue Alpine Swoosh Graphic  */}
  <path d="M 30 58 L 132 58 L 148 64 L 30 64 Z" fill="#2563eb" opacity="0.85"/>
  {/*  Front Headlamp & Grille Details  */}
  <rect x="175" y="53" width="4" height="9" rx="1.5" fill="#fef08a" stroke="#cbd5e1" strokeWidth="0.6"/>
  <line x1="173" y1="65" x2="178" y2="65" stroke="#94a3b8" strokeWidth="1.5"/>
  {/*  Wheels  */}
  <g>
    <circle cx="63" cy="73" r="13" fill="#1e293b"/>
    <circle cx="63" cy="73" r="8" fill="#64748b"/>
    <circle cx="63" cy="73" r="3.5" fill="#e2e8f0"/>
  </g>
  <g>
    <circle cx="143" cy="73" r="13" fill="#1e293b"/>
    <circle cx="143" cy="73" r="8" fill="#64748b"/>
    <circle cx="143" cy="73" r="3.5" fill="#e2e8f0"/>
  </g>
</svg>
  );
}

export function SedanTaxiIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="taxiBody" x1="0" y1="32" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#ffffff"/>
      <stop offset="65%" stopColor="#f1f5f9"/>
      <stop offset="100%" stopColor="#94a3b8"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="80" ry="4" fill="#0f172a" opacity="0.2"/>
  {/*  Yellow TAXI Roof Sign  */}
  <rect x="90" y="26" width="20" height="5.5" rx="1.5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8"/>
  <text x="93" y="30.5" fill="#000000" fontSize="3.8" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">TAXI</text>
  {/*  Three-Box Sedan Profile  */}
  <path d="M 26 56 L 38 46 L 70 32 L 126 32 L 154 47 L 176 53 L 179 66 C 179 71 175 73 169 73 L 152 73 A 12 12 0 0 1 128 73 L 74 73 A 12 12 0 0 1 50 73 L 26 73 Z" fill="url(#taxiBody)" stroke="#64748b" strokeWidth="0.8"/>
  {/*  Windows  */}
  <polygon points="44,46 71,35 71,50 41,50" fill="#1e293b"/>
  <rect x="74" y="35" width="28" height="15" rx="1" fill="#1e293b"/>
  <polygon points="105,35 124,35 146,48 105,50" fill="#1e293b"/>
  {/*  Chrome Waistline Strip & Handles  */}
  <line x1="41" y1="54" x2="166" y2="54" stroke="#cbd5e1" strokeWidth="0.8"/>
  <rect x="108" y="52" width="6" height="2" rx="0.6" fill="#334155"/>
  <rect x="78" y="52" width="6" height="2" rx="0.6" fill="#334155"/>
  {/*  Headlamp and Tail Lamp  */}
  <path d="M 170 51 L 178 52 L 175 59 L 165 58 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="0.6"/>
  <rect x="25" y="54" width="3" height="6" rx="1" fill="#ef4444"/>
  {/*  Sedan Multi-Spoke Wheels  */}
  <g>
    <circle cx="62" cy="73" r="12" fill="#0f172a"/>
    <circle cx="62" cy="73" r="7.5" fill="#64748b"/>
    <circle cx="62" cy="73" r="3" fill="#f8fafc"/>
  </g>
  <g>
    <circle cx="140" cy="73" r="12" fill="#0f172a"/>
    <circle cx="140" cy="73" r="7.5" fill="#64748b"/>
    <circle cx="140" cy="73" r="3" fill="#f8fafc"/>
  </g>
</svg>
  );
}

export function SUVTaxiIllustration({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <defs>
    <linearGradient id="suvTitanium" x1="0" y1="28" x2="0" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#475569"/>
      <stop offset="50%" stopColor="#334155"/>
      <stop offset="100%" stopColor="#1e293b"/>
    </linearGradient>
  </defs>
  {/*  Ground Shadow  */}
  <ellipse cx="100" cy="80" rx="84" ry="4" fill="#0f172a" opacity="0.22"/>
  {/*  Silver Alpine Roof Rails  */}
  <rect x="54" y="22" width="82" height="3.5" rx="1.5" fill="#0f172a"/>
  <line x1="62" y1="25" x2="62" y2="29" stroke="#94a3b8" strokeWidth="1.5"/>
  <line x1="98" y1="25" x2="98" y2="29" stroke="#94a3b8" strokeWidth="1.5"/>
  <line x1="130" y1="25" x2="130" y2="29" stroke="#94a3b8" strokeWidth="1.5"/>
  {/*  Muscular SUV Profile (Innova Crysta / Scorpio)  */}
  <path d="M 24 51 L 30 40 C 33 31 41 29 51 29 L 130 29 L 157 44 L 176 53 L 177 66 C 177 72 173 73 166 73 L 152 73 A 13 13 0 0 1 126 73 L 74 73 A 13 13 0 0 1 48 73 L 24 73 Z" fill="url(#suvTitanium)" stroke="#64748b" strokeWidth="0.8"/>
  {/*  Dark Privacy Tapered Glasshouse  */}
  <polygon points="37,42 62,32 62,49 33,49" fill="#0f172a"/>
  <rect x="66" y="32" width="33" height="17" rx="1" fill="#0f172a"/>
  <polygon points="102,32 128,32 152,46 102,49" fill="#0f172a"/>
  {/*  Chrome Shoulder Crease & Handles  */}
  <line x1="33" y1="51" x2="156" y2="51" stroke="#94a3b8" strokeWidth="1"/>
  <rect x="105" y="53" width="6.5" height="2" rx="0.6" fill="#e2e8f0"/>
  <rect x="72" y="53" width="6.5" height="2" rx="0.6" fill="#e2e8f0"/>
  {/*  Projector LED Headlamp Unit  */}
  <polygon points="166,53 176,55 174,62 163,60" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="0.8"/>
  {/*  Premium Machined Alloy Wheels  */}
  <g>
    <circle cx="61" cy="73" r="13" fill="#0f172a"/>
    <circle cx="61" cy="73" r="8" fill="#64748b"/>
    <circle cx="61" cy="73" r="3.5" fill="#f8fafc"/>
  </g>
  <g>
    <circle cx="139" cy="73" r="13" fill="#0f172a"/>
    <circle cx="139" cy="73" r="8" fill="#64748b"/>
    <circle cx="139" cy="73" r="3.5" fill="#f8fafc"/>
  </g>
</svg>
  );
}

/**
 * Universal Vehicle Illustration Dispatcher
 * Loads the standalone vehicle image asset from /vehicles/${vehicleKey}.svg
 * with graceful fallback to the built-in inline vector illustrations.
 */
export default function VehicleIllustration({ vehicleKey, className = "w-full h-full" }) {
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [vehicleKey]);

  const base = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const readableName = VEHICLE_VISUAL_META[vehicleKey]?.name || vehicleKey;

  // Standalone vector asset from /vehicles/${vehicleKey}.svg
  if (!imgError) {
    return (
      <img
        src={`${normalizedBase}vehicles/${vehicleKey}.svg`}
        alt={readableName}
        className={className}
        loading="lazy"
        onError={() => setImgError(true)}
      />
    );
  }

  // Fallback to embedded vector graphics if image fails to load
  switch (vehicleKey) {
    case "shared-cab":
      return <TataSumoIllustration className={className} />;
    case "mini-bus":
      return <MatadorIllustration className={className} />;
    case "vikram-tempo":
      return <VikramTempoIllustration className={className} />;
    case "e-rickshaw":
      return <ERickshawIllustration className={className} />;
    case "e-auto":
      return <EAutoIllustration className={className} />;
    case "auto":
      return <AutoRickshawIllustration className={className} />;
    case "tata-magic":
      return <TataMagicIllustration className={className} />;
    case "private-bus":
      return <PrivateBusIllustration className={className} />;
    case "force-traveler":
      return <ForceTravelerIllustration className={className} />;
    case "taxi-sedan":
      return <SedanTaxiIllustration className={className} />;
    case "taxi-suv":
      return <SUVTaxiIllustration className={className} />;
    case "taxi-maxi-base":
      return <TataSumoIllustration className={className} />;
    case "taxi-medium":
      return <SUVTaxiIllustration className={className} />;
    case "ac-coach":
      return <PrivateBusIllustration className={className} />;
    default:
      return <TataSumoIllustration className={className} />;
  }
}

