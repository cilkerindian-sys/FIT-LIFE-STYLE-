export type Role = 'member' | 'admin';

export type PageRoute =
  | 'home'
  | 'assistant'
  | 'plans'
  | 'register'
  | 'member'
  | 'admin'
  | 'contact';

export type BillingCycle = 'monthly' | 'annual';
export type MemberStatus = 'active' | 'paused' | 'pending';
export type PaymentStatus = 'paid' | 'pending' | 'overdue';
export type PlanStatus = 'active' | 'archived';

export interface MembershipPlan {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  annualPrice: number;
  gymAccess: string;
  aiGuidance: string;
  coachingSessions: string;
  guestPasses: string;
  freezePolicy: string;
  featured: boolean;
  status: PlanStatus;
  features: string[];
}

export interface MemberRecord {
  id: string;
  memberCode: string;
  fullName: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: Role;
  phone: string;
  emergencyContact: string;
  goal: string;
  experienceLevel: 'Complete Beginner' | 'Returning' | 'Intermediate';
  planId: string;
  billingCycle: BillingCycle;
  status: MemberStatus;
  joinedDate: string;
  renewalDate: string;
  monthlyVisits: number;
  weeklyTarget: number;
  lastCheckIn: string | null;
  notes: string;
}

export interface PaymentRecord {
  id: string;
  invoiceCode: string;
  memberId: string;
  memberName: string;
  planName: string;
  amount: number;
  date: string;
  method: 'Card' | 'Bank Transfer' | 'Cash Desk';
  status: PaymentStatus;
  period: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
  resolved: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AuthSession {
  userId: string;
  role: Role;
  email: string;
  fullName: string;
}

export interface GymStore {
  plans: MembershipPlan[];
  members: MemberRecord[];
  payments: PaymentRecord[];
  inquiries: ContactSubmission[];
}

export const ASSETS = {
  heroFloor: '/src/assets/images/hero_gym_floor_1798192686492.jpg',
  coachingForm: '/src/assets/images/beginner_coaching_form_1798192686691.jpg',
  cardioZone: '/src/assets/images/facility_cardio_zone_1798192686148.jpg',
  recoveryStudio: '/src/assets/images/recovery_studio_lounge_1798192687720.jpg',
} as const;
