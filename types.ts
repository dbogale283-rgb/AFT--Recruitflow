// Enums for Statuses to ensure data integrity
export enum PositionStatus {
  REQUESTED = "Requested",
  OPEN_ANNOUNCED = "Open / Announced",
  READVERTISED = "Re-advertised",
  READVERTISED_2X = "Re-advertised (2X)",
  READVERTISED_3X = "Re-advertised (3X)",
  REPEATED_READVERTISEMENT = "Repeated Re-advertisement",
  LONGLISTED = "Longlisted",
  SHORTLISTED = "Shortlisted",
  OFFER_PROCESS = "Offer Process",
  FILLED = "Filled",
  CANCELLED = "Cancelled"
}

export enum CandidateStatus {
  APPLIED = "Applied",
  SHORTLISTED = "Shortlisted",
  INTERVIEW_1 = "Interview 1",
  INTERVIEW_2 = "Interview 2",
  OFFER_SENT = "Offer Sent",
  OFFER_ACCEPTED = "Offer Accepted",
  OFFER_REJECTED = "Offer Rejected",
  ONBOARDED = "Onboarded",
  AWAITING_APPROVAL = "Awaiting Approval",
  READVERTISED = "Re-advertised",
  READVERTISED_2X = "Re-advertised (2X)",
  READVERTISED_3X = "Re-advertised (3X)",
  CANCELLED = "Cancelled"
}

export enum Recommendation {
  HIRE_NOW = "Hire Now",
  CANDIDATE_POOL = "Candidate Pool",
  CANCEL = "Cancel",
  PENDING = "Pending"
}

export enum EvalStatus {
  PENDING = "Pending",
  FORM_SENT = "Form Sent",
  RESULT_RECEIVED = "Result Received"
}

export enum FinalStatus {
  PROBATIONARY = "Probationary",
  CONFIRMED = "Confirmed",
  TERMINATED = "Terminated"
}

// Table A: Positions Log (Google Sheet Schema)
export interface Position {
  id: string;
  title: string;
  department: string;
  requestedHeadcount: number;
  dateRequested: string; // ISO Date YYYY-MM-DD
  dateAnnounced: string | null;
  Shortlisteddate: string | null; // EXACT KEY
  Filled: string | null; // EXACT KEY
  status: PositionStatus;
  headsFilled: number;
  shortlistedCount?: number; // UI Helper
}

// Table B: Candidate Log (Google Sheet Schema)
export interface Candidate {
  id: string;
  name: string;
  linkedPositionId: string; 
  dateApplied: string;
  Shortlisted: string; // Background integrity field (Set to "YES")
  dateShortlisted: string | null; // NEW SCHEMA KEY
  dateInterview1: string | null;
  dateInterview2: string | null;
  dateOfferSent: string | null;
  dateResponseReceived: string | null;
  dateOnboarded: string | null;
  status: CandidateStatus;
  recommendation: Recommendation;
  remarks: string;
}

// Table C: Probation Log (New HR Module)
export interface ProbationRecord {
  id: string;
  staffName: string;
  positionTitle: string;
  department: string;
  startDate: string;
  probationDuration: number;
  confirmationDate: string;
  evalStatus: EvalStatus;
  finalStatus: FinalStatus;
}

export type FilterPeriod = 'ALL' | 'LAST_YEAR' | 'LAST_QUARTER' | 'LAST_MONTH' | 'CUSTOM';

export interface Activity {
  id: string;
  type: string;
  timestamp: string;
}