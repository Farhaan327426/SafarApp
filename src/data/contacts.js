// @ts-check
/**
 * SAFAR — Source-Verified Passenger & Road Assistance Directory
 * Every active contact includes its responsible organisation, purpose, scope limitations,
 * official source URL, and verification date. Never infer or fabricate unverified phone numbers.
 */

/** @type {Record<string, string>} */
export const CONTACT_CATEGORY_LABELS = {
  emergency_response: 'Emergency Response',
  national_highways: 'National Highways (NHAI)',
  jkrtc: 'JKRTC (State Road Transport)',
  traffic_police: 'Traffic Police',
  rto_transport_department: 'RTO / Transport Department',
  operator_support: 'Operator-Specific Support'
};

/** @type {import('../types/transit').ContactDirectoryEntry[]} */
export const VERIFIED_CONTACTS = [
  {
    id: 'erss-112',
    category: 'emergency_response',
    organisation: 'Emergency Response Support System (ERSS)',
    label: 'Emergency Police / Fire / Rescue: 112',
    phone: '112',
    purpose: 'Immediate life-safety, police, or emergency rescue assistance across India including J&K.',
    scopeLimitation: 'For active emergencies only; not for routine commercial fare enquiries.',
    sourceUrl: 'https://112.gov.in/',
    lastVerifiedAt: '2026-12-17'
  },
  {
    id: 'ambulance-108',
    category: 'emergency_response',
    organisation: 'National Health Mission / Emergency Medical Service',
    label: 'Medical Ambulance: 108',
    phone: '108',
    purpose: 'Emergency medical response and ambulance dispatch.',
    scopeLimitation: 'Medical emergencies only.',
    sourceUrl: 'https://nhm.gov.in/',
    lastVerifiedAt: '2026-12-17'
  },
  {
    id: 'women-helpline-181',
    category: 'emergency_response',
    organisation: 'Ministry of Women and Child Development',
    label: 'Women Helpline: 181',
    phone: '181',
    purpose: '24-hour assistance and referral for women facing distress or safety concerns.',
    scopeLimitation: 'Women safety & support helpline; not a general transport fare desk.',
    sourceUrl: 'https://wcd.nic.in/',
    lastVerifiedAt: '2026-12-17'
  },
  {
    id: 'nhai-1033',
    category: 'national_highways',
    organisation: 'National Highways Authority of India (NHAI)',
    label: 'NHAI National Highways Incident Helpline: 1033',
    phone: '1033',
    purpose: 'National Highways / NHAI road-incident and road-user assistance helpline (accidents, highway obstructions, emergency highway aid).',
    scopeLimitation: 'National Highway incident management only — NOT a general J&K passenger transport or private fare-dispute helpline.',
    sourceUrl: 'https://nhai.gov.in/nhai/Doc/31jan17/Consultancy%20Services%20for%20Incident%20Management.pdf',
    lastVerifiedAt: '2026-12-17'
  },
  {
    id: 'jkrtc-fare-enquiry',
    category: 'jkrtc',
    organisation: 'Jammu & Kashmir Road Transport Corporation (JKRTC)',
    label: 'JKRTC Passenger Fare & Timetable Enquiry: 9149473175',
    phone: '9149473175',
    purpose: 'JKRTC passenger fare / timetable enquiry for JKRTC-operated bus services.',
    scopeLimitation: 'Applies only to JKRTC state-corporation bus services; NOT a universal helpline for private operators or general transport grievances.',
    sourceUrl: 'https://www.jksrtc.co.in/contact.php',
    lastVerifiedAt: '2026-12-17'
  },
  {
    id: 'jkrtc-public-grievance',
    category: 'jkrtc',
    organisation: 'Jammu & Kashmir Road Transport Corporation (JKRTC)',
    label: 'JKRTC Public Grievance Portal',
    phone: null,
    purpose: 'Official escalation channel for shortcomings in JKRTC-operated bus services.',
    scopeLimitation: 'Handles JKRTC service grievances only; does not cover private stage/contract carriages.',
    sourceUrl: 'https://jksrtc.co.in/public.php',
    lastVerifiedAt: '2026-12-17'
  },
  {
    id: 'jk-transport-portal',
    category: 'rto_transport_department',
    organisation: 'J&K Department of Law / Transport Department',
    label: 'J&K Statutory Notifications Index (SRO/SO)',
    phone: null,
    purpose: 'Official index of Transport Department notifications (including S.O. 126 dated 29 April 2026 and S.O. 97).',
    scopeLimitation: 'Official statutory publication index; direct district RTO phone numbers are omitted until individually verified.',
    sourceUrl: 'https://law.jk.gov.in/LnJNotSRO_SO.php',
    lastVerifiedAt: '2026-12-17'
  }
];

/**
 * Groups verified contacts by category in display order.
 * @returns {Array<{ category: string, title: string, entries: import('../types/transit').ContactDirectoryEntry[] }>}
 */
export function getGroupedContacts() {
  const order = [
    'emergency_response',
    'national_highways',
    'jkrtc',
    'rto_transport_department',
    'traffic_police',
    'operator_support'
  ];

  return order
    .map((category) => ({
      category,
      title: CONTACT_CATEGORY_LABELS[category] || category,
      entries: VERIFIED_CONTACTS.filter((c) => c.category === category)
    }))
    .filter((group) => group.entries.length > 0);
}
