
import { Position, Candidate, PositionStatus, CandidateStatus, Recommendation } from '../types';

export const DEPARTMENTS = [
  'AFT-Executive Office',
  'AFT-Finance & Admin.',
  'AFT-Human Resources',
  'AHF-Sales',
  'Construction & Design',
  'IT (Support)',
  'MADCOM',
  'Marketing',
  'Solve Addis',
  'Other'
];

export const MOCK_POSITIONS: Position[] = [
  {
    id: 'P-001',
    title: 'Senior Frontend Engineer',
    department: 'IT (Support)',
    requestedHeadcount: 1,
    dateRequested: '2023-10-01',
    dateAnnounced: '2023-10-05',
    Shortlisteddate: '2023-10-10',
    Filled: '2023-11-20',
    status: PositionStatus.FILLED,
    headsFilled: 1
  },
  {
    id: 'P-002',
    title: 'Product Designer',
    department: 'Marketing',
    requestedHeadcount: 1,
    dateRequested: '2023-11-15',
    dateAnnounced: '2023-11-20',
    Shortlisteddate: null,
    Filled: null,
    status: PositionStatus.OPEN_ANNOUNCED,
    headsFilled: 0
  },
  {
    id: 'P-003',
    title: 'HR Manager',
    department: 'AFT-Human Resources',
    requestedHeadcount: 1,
    dateRequested: '2023-09-01',
    dateAnnounced: '2023-09-10',
    Shortlisteddate: null,
    Filled: null,
    status: PositionStatus.CANCELLED,
    headsFilled: 0
  }
];

export const MOCK_CANDIDATES: Candidate[] = [
  {
    id: 'C-001',
    name: 'Alice Johnson',
    linkedPositionId: 'P-001',
    dateApplied: '2023-10-06',
    // Fix: Added missing 'Shortlisted' property required by Candidate interface
    Shortlisted: 'YES',
    dateShortlisted: '2023-10-12', 
    dateInterview1: '2023-10-12',
    dateInterview2: '2023-10-20',
    dateOfferSent: '2023-11-15',
    dateResponseReceived: '2023-11-16',
    dateOnboarded: '2023-11-20',
    status: CandidateStatus.ONBOARDED,
    recommendation: Recommendation.HIRE_NOW,
    remarks: 'Strong technical skills.'
  },
  {
    id: 'C-002',
    name: 'Bob Smith',
    linkedPositionId: 'P-001',
    dateApplied: '2023-10-08',
    // Fix: Added missing 'Shortlisted' property required by Candidate interface
    Shortlisted: 'YES',
    dateShortlisted: null, 
    dateInterview1: '2023-10-14',
    dateInterview2: null,
    dateOfferSent: null,
    dateResponseReceived: null,
    dateOnboarded: null,
    status: CandidateStatus.OFFER_REJECTED,
    recommendation: Recommendation.CANDIDATE_POOL,
    remarks: 'Salary expectation too high.'
  }
];
