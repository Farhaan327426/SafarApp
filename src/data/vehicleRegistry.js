// @ts-check
/**
 * SAFAR — J&K Passenger Fare-Information & Route-Reference Guide
 * Canonical 14-Vehicle Reconciliation Registry.
 * Holds category IDs, service models, operational zones, and verification status provenance.
 */

/** @type {import('../types/transit').VehicleProvenance} */
const PENDING_PROVENANCE = {
  fareSource: 'Pending verification of S.O. 126 (29 Apr 2026) PDF & STA/TC schedules',
  permitSource: 'Motor Vehicles Act 1988 & J&K Motor Vehicle Rules',
  operatingZoneSource: 'RTA Srinagar / Jammu Operational Guidelines (reference)',
  portalRestrictionSource: 'Traffic Police J&K Advisory & NH-44 SOP',
  verifiedAt: null
};

/** @type {Record<import('../types/transit').VehicleId, import('../types/transit').VehicleOption>} */
export const VEHICLE_REGISTRY = {
  'e-rickshaw': {
    id: 'e-rickshaw',
    name: 'E-Rickshaw',
    legalCategory: 'Electric Rickshaw / Feeder Cart (pending S.O. 126 PDF verification)',
    serviceModel: 'feeder_carriage',
    chargeBasis: 'per_passenger',
    category: 'urban',
    capacity: 4,
    regulatoryTariffClassId: 'ELECTRIC_FEEDER_FIXED',
    operationalZone: {
      maxDistanceKm: 10,
      divisions: ['Kashmir', 'Jammu'],
      restrictedPortals: ['Mughal Road', 'Sinthan Top', 'NH-44 Tunnel'],
      terrainSuitability: ['plain']
    },
    provenance: PENDING_PROVENANCE
  },
  'e-auto': {
    id: 'e-auto',
    name: 'E-Auto Rickshaw',
    legalCategory: 'Electric Auto Rickshaw (pending S.O. 126 PDF verification)',
    serviceModel: 'contract_carriage',
    chargeBasis: 'first_km_plus_subsequent',
    category: 'urban',
    capacity: 3,
    regulatoryTariffClassId: 'ELECTRIC_AUTO_STAGE',
    operationalZone: {
      maxDistanceKm: 25,
      divisions: ['Kashmir', 'Jammu'],
      restrictedPortals: ['Mughal Road', 'Sinthan Top'],
      terrainSuitability: ['plain']
    },
    provenance: PENDING_PROVENANCE
  },
  'auto': {
    id: 'auto',
    name: 'Auto Rickshaw (Petrol/CNG)',
    legalCategory: 'Three-Wheeler Auto Rickshaw (pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'contract_carriage',
    chargeBasis: 'first_km_plus_subsequent',
    category: 'urban',
    capacity: 3,
    regulatoryTariffClassId: 'PETROL_AUTO',
    operationalZone: {
      maxDistanceKm: 35,
      divisions: ['Kashmir', 'Jammu'],
      restrictedPortals: ['Mughal Road', 'Sinthan Top'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: PENDING_PROVENANCE
  },
  'tata-magic': {
    id: 'tata-magic',
    name: 'Tata Magic / Feeder Van',
    legalCategory: 'Stage Carriage Feeder Van (pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'stage_carriage',
    chargeBasis: 'per_passenger',
    category: 'rural',
    capacity: 7,
    regulatoryTariffClassId: 'TATA_MAGIC',
    operationalZone: {
      maxDistanceKm: 45,
      divisions: ['Kashmir', 'Jammu'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: PENDING_PROVENANCE
  },
  'mini-bus': {
    id: 'mini-bus',
    name: 'Mini-Bus (Matador)',
    legalCategory: 'Medium / Mini Bus Stage Carriage (pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'stage_carriage',
    chargeBasis: 'per_passenger',
    category: 'suburban',
    capacity: 22,
    regulatoryTariffClassId: 'MEDIUM_MINI_BUS',
    operationalZone: {
      maxDistanceKm: 60,
      divisions: ['Kashmir', 'Jammu'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: PENDING_PROVENANCE
  },
  'private-bus': {
    id: 'private-bus',
    name: 'Big Passenger Bus',
    legalCategory: 'Stage Carriage Passenger Bus (pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'stage_carriage',
    chargeBasis: 'per_passenger',
    category: 'regional',
    capacity: 45,
    regulatoryTariffClassId: 'BIG_BUS',
    operationalZone: {
      maxDistanceKm: 350,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: PENDING_PROVENANCE
  },
  'shared-cab': {
    id: 'shared-cab',
    name: 'Shared Cab (Sumo / Bolero)',
    legalCategory: 'Base-Model Maxi-Cab Shared Mode (pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'stage_carriage',
    chargeBasis: 'per_passenger',
    category: 'regional',
    capacity: 8,
    regulatoryTariffClassId: 'MAXI_CAB_BASE',
    operationalZone: {
      maxDistanceKm: 300,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: PENDING_PROVENANCE
  },
  'taxi-sedan': {
    id: 'taxi-sedan',
    name: 'Contract Taxi (Base Model / Sedan)',
    legalCategory: 'Motor Cab Base Model Contract Carriage (pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'contract_carriage',
    chargeBasis: 'whole_vehicle',
    category: 'intercity',
    capacity: 4,
    regulatoryTariffClassId: 'MOTOR_CAB_BASE',
    operationalZone: {
      maxDistanceKm: 400,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: {
      ...PENDING_PROVENANCE,
      notes: 'Canonical ID taxi-sedan reconciled from legacy taxi alias.'
    }
  },
  'taxi-suv': {
    id: 'taxi-suv',
    name: 'Premium Tourist Cab (Innova / Fortuner)',
    legalCategory: 'Premium Tourist Cab Contract Carriage (Innova / Fortuner; pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'contract_carriage',
    chargeBasis: 'whole_vehicle',
    category: 'intercity',
    capacity: 6,
    regulatoryTariffClassId: 'MAXI_CAB_PREMIUM_TOURIST',
    operationalZone: {
      maxDistanceKm: 500,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: {
      ...PENDING_PROVENANCE,
      notes: 'Canonical ID taxi-suv reconciled from legacy suv-taxi alias; Scorpio moved to taxi-medium.'
    }
  },
  'taxi-maxi-base': {
    id: 'taxi-maxi-base',
    name: 'Base Taxi / Maxi Cab (Sumo, Bolero, Winger)',
    legalCategory: 'Base Taxi / Maxi Cab Hire (Sumo, Bolero, Winger; pending S.O. 126 PDF)',
    serviceModel: 'contract_carriage',
    chargeBasis: 'whole_vehicle',
    category: 'intercity',
    capacity: 8,
    regulatoryTariffClassId: 'MAXI_CAB_BASE',
    operationalZone: {
      maxDistanceKm: 500,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: {
      ...PENDING_PROVENANCE,
      notes: 'Added as canonical category #12 with no rates until S.O. 126 PDF is verified.'
    }
  },
  'taxi-medium': {
    id: 'taxi-medium',
    name: 'Medium Tourist Cab (Tavera, Scorpio, Xylo)',
    legalCategory: 'Medium Tourist Cab Contract Carriage (Tavera, Scorpio, Xylo; pending S.O. 126 PDF)',
    serviceModel: 'contract_carriage',
    chargeBasis: 'whole_vehicle',
    category: 'intercity',
    capacity: 7,
    regulatoryTariffClassId: 'MAXI_CAB_MEDIUM_TOURIST',
    operationalZone: {
      maxDistanceKm: 500,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: {
      ...PENDING_PROVENANCE,
      notes: 'Added as canonical category #13 with no rates until S.O. 126 PDF is verified.'
    }
  },
  'ac-coach': {
    id: 'ac-coach',
    name: 'AC Coach',
    legalCategory: 'Air-Conditioned Coach (service model to be confirmed in S.O. 126 PDF)',
    serviceModel: 'other',
    chargeBasis: 'per_passenger',
    category: 'regional',
    capacity: 40,
    regulatoryTariffClassId: 'AC_COACH',
    operationalZone: {
      maxDistanceKm: 500,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: {
      ...PENDING_PROVENANCE,
      notes: 'Added as canonical category #14 with no rates until S.O. 126 PDF is verified.'
    }
  },
  'force-traveler': {
    id: 'force-traveler',
    name: 'Tempo / Force Traveler',
    legalCategory: 'Maxi-Cab / Tempo Traveller (pending S.O. 126 PDF & STA schedule)',
    serviceModel: 'contract_carriage',
    chargeBasis: 'per_passenger',
    category: 'regional',
    capacity: 13,
    regulatoryTariffClassId: 'MAXI_CAB_BASE',
    operationalZone: {
      maxDistanceKm: 350,
      divisions: ['Kashmir', 'Jammu', 'both'],
      terrainSuitability: ['plain', 'hilly']
    },
    provenance: {
      ...PENDING_PROVENANCE,
      notes: 'Explicitly reconciled as canonical category #10.'
    }
  },
  'vikram-tempo': {
    id: 'vikram-tempo',
    name: 'Vikram Tempo',
    legalCategory: 'Three-Wheeler Suburban Passenger Carrier (pending S.O. 126 PDF & RTA schedule)',
    serviceModel: 'stage_carriage',
    chargeBasis: 'per_passenger',
    category: 'suburban',
    capacity: 6,
    regulatoryTariffClassId: 'TATA_MAGIC',
    operationalZone: {
      maxDistanceKm: 30,
      divisions: ['Jammu'],
      terrainSuitability: ['plain']
    },
    provenance: {
      ...PENDING_PROVENANCE,
      notes: 'Explicitly reconciled as canonical category #11.'
    }
  }
};

/**
 * Get all registered vehicles as a list.
 * @returns {import('../types/transit').VehicleOption[]}
 */
export function getAllVehicles() {
  return Object.values(VEHICLE_REGISTRY);
}

/**
 * Get vehicle by canonical ID.
 * @param {string} id
 * @returns {import('../types/transit').VehicleOption | null}
 */
export function getVehicleById(id) {
  return VEHICLE_REGISTRY[/** @type {import('../types/transit').VehicleId} */ (id)] || null;
}

/**
 * Builds a structured 14-category reconciliation matrix combining registry metadata
 * and live tariff schedule status.
 *
 * @param {Record<string, import('../types/transit').TariffEntry> | null | undefined} tariffs
 */
export function getVehicleReconciliationSheet(tariffs) {
  return getAllVehicles().map((v) => {
    const t = tariffs?.[v.id] || null;
    const status = t?.verificationStatus || 'unavailable';
    return {
      categoryId: v.id,
      displayName: v.name,
      legalCategory: t?.applicableCategoryLabel || v.legalCategory,
      serviceModel: t?.serviceModel || v.serviceModel,
      chargeBasis: t?.chargeBasis || v.chargeBasis,
      tariffSource: t?.notificationNumber
        ? `${t.notificationNumber}${t.notificationDate ? ` (${t.notificationDate})` : ''}`
        : 'Pending official Gazette PDF',
      scheduleReference: t?.scheduleReference || null,
      officialSourceUrl: t?.officialSourceUrl || null,
      calculationType: t?.calculationType || null,
      publicStatus: status === 'verified' ? 'verified' : status === 'needs_review' ? 'needs_review' : 'unavailable'
    };
  });
}
