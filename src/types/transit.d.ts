/**
 * SAFAR — J&K Passenger Fare-Information & Route-Reference Guide
 * Canonical TypeScript Definitions for Transit, Tariff Provenance, and State Machines.
 */

export type VehicleId =
  | 'e-rickshaw'
  | 'e-auto'
  | 'auto'
  | 'tata-magic'
  | 'mini-bus'
  | 'private-bus'
  | 'shared-cab'
  | 'taxi-sedan'
  | 'taxi-suv'
  | 'force-traveler'
  | 'vikram-tempo'
  | 'taxi-maxi-base'
  | 'taxi-medium'
  | 'ac-coach';

export type RegulatoryTariffClassId =
  | 'ELECTRIC_FEEDER_FIXED'
  | 'ELECTRIC_AUTO_STAGE'
  | 'PETROL_AUTO'
  | 'TATA_MAGIC'
  | 'MEDIUM_MINI_BUS'
  | 'BIG_BUS'
  | 'MAXI_CAB_BASE'
  | 'MOTOR_CAB_BASE'
  | 'MAXI_CAB_MEDIUM_TOURIST'
  | 'MAXI_CAB_PREMIUM_TOURIST'
  | 'AC_COACH';

export type VerificationStatus =
  | 'draft'
  | 'verified'
  | 'superseded'
  | 'rejected'
  | 'needs_review';

export type PublicationStatus =
  | 'DRAFT'
  | 'SOURCE_FOUND'
  | 'TRANSCRIBED'
  | 'INDEPENDENTLY_VERIFIED'
  | 'PUBLISHED';

export type RoundingMode =
  | 'NONE'
  | 'CEIL_TO_NEXT_KM'
  | 'FLOOR'
  | 'NEAREST_RUPEE'
  | 'CEIL_TO_RUPEE'
  | 'NEAREST_MULTIPLE';

export interface LegalOrderRecord {
  orderId: string;
  officialNumber: string;
  title: string;
  issuedAt: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  jurisdiction: { type: 'ut' | 'division' | 'district' | 'route'; code: string };
  appliesTo: string[];
  amends: string[];
  supersedes: string[];
  supersededBy: string | null;
  sourceUrl: string | null;
  sourceFileHash: string | null;
  reviewStatus: 'pending' | 'transcribed' | 'legally_reviewed';
  reviewCadence: 'quarterly';
  nextReviewDue: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  notes?: string;
}

export type ServiceModel =
  | 'stage_carriage'
  | 'contract_carriage'
  | 'feeder_carriage'
  | 'other';

export type ChargeBasis =
  | 'per_passenger'
  | 'whole_vehicle'
  | 'first_km_plus_subsequent'
  | 'stage_slab';

export type StatutoryTerrainRegion =
  | 'kashmir-plain'
  | 'kashmir-hill'
  | 'jammu-plain'
  | 'jammu-hill';

export type TerrainType = 'plain' | 'hilly';

export type FareCalculation =
  | { calculationType: 'PENDING' }
  | { calculationType: 'PER_KM'; perKm: number }
  | { calculationType: 'FIRST_KM_PLUS_SUBSEQUENT'; firstKm: number; subsequentKm: number }
  | { calculationType: 'BASE_PLUS_PER_KM'; baseFare: number; perKm: number }
  | { calculationType: 'MIN_PLUS_PER_KM'; minFare: number; perKm: number }
  | { calculationType: 'TERRAIN_RATE'; minFare: number; ratesByTerrain: Record<StatutoryTerrainRegion, number> };

export interface TariffDerivation {
  legalBasis: string;
  baseline: string | null;
  adjustment: string;
  absoluteRateSource: string;
}

export interface TariffEntryProvenance {
  calculationBasis: string;
  sourceReference: string;
  baselineSource: string | null;
  absoluteFareSource: string;
}

export type TariffEntry = FareCalculation & {
  currency: 'INR';
  verificationStatus: VerificationStatus;
  serviceModel: ServiceModel;
  chargeBasis: ChargeBasis;
  applicableCategoryLabel: string;
  applicableGeography: ('Kashmir' | 'Jammu' | 'both' | string)[];
  notificationNumber: string | null;
  notificationDate: string | null;
  officialSourceUrl: string | null;
  scheduleReference: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  sourceFileHash: string | null;
  revocationReason?: string | null;
  revokedAt?: string | null;
  notes?: string;
  derivation: TariffDerivation;
  provenance?: TariffEntryProvenance;
};

export interface ProvenanceMetadata {
  sourceReference: string;
  baselineSource: string;
  evStatutoryClause: string;
  nonEvRevisionBasis: string;
  issuingAuthority: string;
}

export interface TariffSchedule {
  schemaVersion: string;
  activeScheduleId: string;
  publishedDate: string;
  publishedAt: string;
  effectiveFrom: string;
  validUntil: string | null;
  amendmentSequence: number;
  checksum: string;
  provenanceMetadata: ProvenanceMetadata;
  tariffs: Record<VehicleId, TariffEntry>;
}

export type NetworkCondition = 'ONLINE' | 'OFFLINE' | 'UNREACHABLE';

export type DataFreshness = 'CACHE_FRESH' | 'CACHE_STALE' | 'NO_DATA';

export type FareState =
  | 'SELECT_ROUTE'
  | 'CALCULATING'
  | 'FARE_AVAILABLE'
  | 'NEEDS_REVIEW'
  | 'TARIFF_UNAVAILABLE'
  | 'ROUTE_UNRESOLVED'
  | 'RESTRICTED';

export type DisputeResultState =
  | 'benchmark_available'
  | 'possible_difference'
  | 'insufficient_information'
  | 'no_verified_tariff';

export type EligibilityReasonCode =
  | 'OK'
  | 'DISALLOW_HAZARDOUS'
  | 'DISALLOW_INTERDISTRICT'
  | 'DISALLOW_HIGHWAY'
  | 'EXCEED_MAX_DISTANCE'
  | 'OUTSIDE_OPERATING_ZONE'
  | 'PORTAL_RESTRICTED';

export interface VehicleProvenance {
  fareSource: string;
  permitSource: string;
  operatingZoneSource: string;
  portalRestrictionSource: string;
  verifiedAt: string | null;
  notes?: string;
}

declare module '*.css';

export interface OperationalZone {
  maxDistanceKm: number;
  divisions: ('Kashmir' | 'Jammu' | 'both')[];
  restrictedPortals?: string[];
  terrainSuitability: TerrainType[];
}

export interface VehicleOption {
  id: VehicleId;
  name: string;
  legalCategory: string;
  serviceModel: ServiceModel;
  chargeBasis: ChargeBasis;
  category: 'urban' | 'rural' | 'suburban' | 'regional' | 'intercity';
  capacity: number;
  regulatoryTariffClassId: RegulatoryTariffClassId;
  operationalZone: OperationalZone;
  provenance: VehicleProvenance;
}

export interface CorridorStage {
  stopId: string;
  stopName: string;
  kmFromSource: number;
}

export interface Corridor {
  id: string;
  name: string;
  origin: string;
  destination: string;
  division: 'Kashmir' | 'Jammu' | 'both';
  terrain: string;
  tariffTerrain: StatutoryTerrainRegion;
  roadNetworkDistance: number;
  stages: CorridorStage[];
}

export interface SyncState {
  networkCondition: NetworkCondition;
  dataFreshness: DataFreshness;
  lastSyncedAt: number | null;
  activeScheduleId: string | null;
  etag: string | null;
  tariffs: Record<VehicleId, TariffEntry> | null;
  error: string | null;
}

export interface ContactDirectoryEntry {
  id: string;
  category:
    | 'emergency_response'
    | 'national_highways'
    | 'jkrtc'
    | 'traffic_police'
    | 'rto_transport_department'
    | 'operator_support';
  organisation: string;
  label: string;
  phone: string | null;
  purpose: string;
  scopeLimitation: string;
  sourceUrl: string;
  lastVerifiedAt: string;
}
