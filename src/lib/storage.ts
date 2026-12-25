import type {
  AuthSession,
  BillingCycle,
  ContactSubmission,
  GymStore,
  MemberRecord,
  MembershipPlan,
  PaymentRecord,
  PaymentStatus,
} from '../types';
import {
  createBaseStore,
  SAMPLE_ADMIN_CREDENTIALS,
  SAMPLE_MEMBER_CREDENTIALS,
} from '../data/seed';
import { generateSalt, hashPassword, verifyPassword } from './crypto';

const STORE_KEY = 'gymai_hub_store_v1';
const SESSION_KEY = 'gymai_hub_session_v1';

async function buildInitialMembers(): Promise<MemberRecord[]> {
  const adminSalt = 'salt-admin-01';
  const alexSalt = 'salt-alex-01';
  const priyaSalt = 'salt-priya-01';
  const marcusSalt = 'salt-marcus-01';
  const hanaSalt = 'salt-hana-01';
  const davidSalt = 'salt-david-01';

  const [adminHash, alexHash, priyaHash, marcusHash, hanaHash, davidHash] = await Promise.all([
    hashPassword(SAMPLE_ADMIN_CREDENTIALS.passphrase, adminSalt),
    hashPassword(SAMPLE_MEMBER_CREDENTIALS.passphrase, alexSalt),
    hashPassword('SamplePass2026!', priyaSalt),
    hashPassword('SamplePass2026!', marcusSalt),
    hashPassword('SamplePass2026!', hanaSalt),
    hashPassword('SamplePass2026!', davidSalt),
  ]);

  return [
    {
      id: 'adm-jordan',
      memberCode: 'ADM-0001',
      fullName: 'Jordan Chen',
      email: SAMPLE_ADMIN_CREDENTIALS.email,
      passwordHash: adminHash,
      salt: adminSalt,
      role: 'admin',
      phone: '(555) 010-2400',
      emergencyContact: 'Operations Desk · (555) 010-2401',
      goal: 'Club Operations',
      experienceLevel: 'Intermediate',
      planId: 'plan-elevated',
      billingCycle: 'annual',
      status: 'active',
      joinedDate: '2025-01-10',
      renewalDate: '2027-01-10',
      monthlyVisits: 16,
      weeklyTarget: 4,
      lastCheckIn: '2026-12-24',
      notes: 'Primary gym administrator account (sample data).',
    },
    {
      id: 'mem-alex',
      memberCode: 'GYM-1042',
      fullName: 'Alex Rivera',
      email: SAMPLE_MEMBER_CREDENTIALS.email,
      passwordHash: alexHash,
      salt: alexSalt,
      role: 'member',
      phone: '(555) 014-8821',
      emergencyContact: 'Taylor Rivera · (555) 014-8829',
      goal: 'Build beginner strength and posture',
      experienceLevel: 'Complete Beginner',
      planId: 'plan-momentum',
      billingCycle: 'monthly',
      status: 'active',
      joinedDate: '2026-09-12',
      renewalDate: '2027-01-01',
      monthlyVisits: 9,
      weeklyTarget: 3,
      lastCheckIn: '2026-12-22',
      notes: 'Completed dumbbell goblet squat onboarding check-in.',
    },
    {
      id: 'mem-priya',
      memberCode: 'GYM-1048',
      fullName: 'Priya Nair',
      email: 'priya.nair@example.com',
      passwordHash: priyaHash,
      salt: priyaSalt,
      role: 'member',
      phone: '(555) 018-4410',
      emergencyContact: 'Rohan Nair · (555) 018-4411',
      goal: 'Improve daily energy and cardio stamina',
      experienceLevel: 'Complete Beginner',
      planId: 'plan-starter',
      billingCycle: 'monthly',
      status: 'active',
      joinedDate: '2026-10-03',
      renewalDate: '2027-01-03',
      monthlyVisits: 11,
      weeklyTarget: 3,
      lastCheckIn: '2026-12-23',
      notes: 'Prefers morning treadmill and cable circuit.',
    },
    {
      id: 'mem-marcus',
      memberCode: 'GYM-1051',
      fullName: 'Marcus Brooks',
      email: 'marcus.brooks@example.com',
      passwordHash: marcusHash,
      salt: marcusSalt,
      role: 'member',
      phone: '(555) 012-7734',
      emergencyContact: 'Devon Brooks · (555) 012-7700',
      goal: 'Consistent 4-day full-body hypertrophy',
      experienceLevel: 'Returning',
      planId: 'plan-elevated',
      billingCycle: 'monthly',
      status: 'pending',
      joinedDate: '2026-11-05',
      renewalDate: '2026-12-28',
      monthlyVisits: 6,
      weeklyTarget: 4,
      lastCheckIn: '2026-12-19',
      notes: 'December invoice awaiting card confirmation.',
    },
    {
      id: 'mem-hana',
      memberCode: 'GYM-1056',
      fullName: 'Hana Takahashi',
      email: 'hana.takahashi@example.com',
      passwordHash: hanaHash,
      salt: hanaSalt,
      role: 'member',
      phone: '(555) 019-5502',
      emergencyContact: 'Kenji Takahashi · (555) 019-5509',
      goal: 'Mobility and low-impact strength training',
      experienceLevel: 'Complete Beginner',
      planId: 'plan-momentum',
      billingCycle: 'monthly',
      status: 'paused',
      joinedDate: '2026-07-18',
      renewalDate: '2026-12-18',
      monthlyVisits: 2,
      weeklyTarget: 2,
      lastCheckIn: '2026-11-16',
      notes: 'Requested pause follow-up after ankle recovery.',
    },
    {
      id: 'mem-david',
      memberCode: 'GYM-1060',
      fullName: 'David Okafor',
      email: 'david.okafor@example.com',
      passwordHash: davidHash,
      salt: davidSalt,
      role: 'member',
      phone: '(555) 016-3028',
      emergencyContact: 'Grace Okafor · (555) 016-3029',
      goal: 'General fitness and stress relief',
      experienceLevel: 'Returning',
      planId: 'plan-starter',
      billingCycle: 'annual',
      status: 'active',
      joinedDate: '2026-10-12',
      renewalDate: '2027-10-12',
      monthlyVisits: 13,
      weeklyTarget: 3,
      lastCheckIn: '2026-12-24',
      notes: 'Annual plan paid upfront via bank transfer.',
    },
  ];
}

export async function loadStore(): Promise<GymStore> {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GymStore;
      if (
        Array.isArray(parsed.plans) &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.payments) &&
        Array.isArray(parsed.inquiries)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed data if storage is malformed or unavailable.
  }

  const base = createBaseStore();
  const members = await buildInitialMembers();
  const fresh: GymStore = { ...base, members };
  saveStore(fresh);
  return fresh;
}

export function saveStore(store: GymStore): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed?.userId && (parsed.role === 'admin' || parsed.role === 'member')) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors.
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(dateIso: string, days: number): string {
  const date = new Date(`${dateIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function nextMemberCode(members: MemberRecord[]): string {
  const maxNum = members.reduce((max, m) => {
    const match = m.memberCode.match(/GYM-(\d+)/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 1060);
  return `GYM-${maxNum + 1}`;
}

export function nextInvoiceCode(payments: PaymentRecord[]): string {
  const maxNum = payments.reduce((max, p) => {
    const match = p.invoiceCode.match(/INV-2026-(\d+)/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 145);
  return `INV-2026-${String(maxNum + 1).padStart(4, '0')}`;
}

export async function authenticateUser(
  store: GymStore,
  email: string,
  password: string
): Promise<{ session?: AuthSession; error?: string }> {
  const normalized = email.trim().toLowerCase();
  const user = store.members.find((m) => m.email.toLowerCase() === normalized);
  if (!user) {
    return { error: 'No account found for that email address.' };
  }
  const ok = await verifyPassword(password, user.salt, user.passwordHash);
  if (!ok) {
    return { error: 'Incorrect password. Please try again.' };
  }
  return {
    session: {
      userId: user.id,
      role: user.role,
      email: user.email,
      fullName: user.fullName,
    },
  };
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  emergencyContact: string;
  goal: string;
  experienceLevel: MemberRecord['experienceLevel'];
  planId: string;
  billingCycle: BillingCycle;
  paymentMethod: PaymentRecord['method'];
}

export async function createMemberRegistration(
  store: GymStore,
  input: RegisterInput
): Promise<{ store?: GymStore; session?: AuthSession; member?: MemberRecord; error?: string }> {
  const emailNorm = input.email.trim().toLowerCase();
  if (store.members.some((m) => m.email.toLowerCase() === emailNorm)) {
    return { error: 'An account with this email already exists. Please sign in instead.' };
  }
  const plan = store.plans.find((p) => p.id === input.planId && p.status === 'active');
  if (!plan) {
    return { error: 'Selected membership plan is unavailable.' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(input.password, salt);
  const joinedDate = todayISO();
  const renewalDate = addDaysISO(joinedDate, input.billingCycle === 'annual' ? 365 : 30);
  const amount = input.billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
  const memberId = `mem-${Date.now()}`;

  const member: MemberRecord = {
    id: memberId,
    memberCode: nextMemberCode(store.members),
    fullName: input.fullName.trim(),
    email: emailNorm,
    passwordHash,
    salt,
    role: 'member',
    phone: input.phone.trim(),
    emergencyContact: input.emergencyContact.trim(),
    goal: input.goal.trim(),
    experienceLevel: input.experienceLevel,
    planId: plan.id,
    billingCycle: input.billingCycle,
    status: 'active',
    joinedDate,
    renewalDate,
    monthlyVisits: 0,
    weeklyTarget: 3,
    lastCheckIn: null,
    notes: 'Self-registered via GymAI Hub web portal (sample local record).',
  };

  const payment: PaymentRecord = {
    id: `pay-${Date.now()}`,
    invoiceCode: nextInvoiceCode(store.payments),
    memberId: member.id,
    memberName: member.fullName,
    planName: plan.name,
    amount,
    date: joinedDate,
    method: input.paymentMethod,
    status: input.paymentMethod === 'Cash Desk' ? 'pending' : 'paid',
    period:
      input.billingCycle === 'annual'
        ? `${joinedDate.slice(0, 7)} (12 months)`
        : joinedDate.slice(0, 7),
  };

  const updated: GymStore = {
    ...store,
    members: [member, ...store.members],
    payments: [payment, ...store.payments],
  };

  return {
    store: updated,
    member,
    session: {
      userId: member.id,
      role: member.role,
      email: member.email,
      fullName: member.fullName,
    },
  };
}

export function exportPaymentsToCsv(payments: PaymentRecord[], filename: string): void {
  const headers = ['Invoice', 'Member', 'Plan', 'Amount USD', 'Date', 'Method', 'Status', 'Period'];
  const escape = (val: string | number) => `"${String(val).replaceAll('"', '""')}"`;
  const rows = payments.map((p) =>
    [p.invoiceCode, p.memberName, p.planName, p.amount, p.date, p.method, p.status, p.period]
      .map(escape)
      .join(',')
  );
  const csv = [headers.map(escape).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function getStatusLabel(status: MemberRecord['status'] | PaymentStatus | MembershipPlan['status']): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'paused':
      return 'Paused';
    case 'pending':
      return 'Pending';
    case 'paid':
      return 'Paid';
    case 'overdue':
      return 'Overdue';
    case 'archived':
      return 'Archived';
  }
}

export function addInquiry(
  store: GymStore,
  input: Omit<ContactSubmission, 'id' | 'createdAt' | 'resolved'>
): GymStore {
  const inquiry: ContactSubmission = {
    id: `inq-${Date.now()}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    topic: input.topic,
    message: input.message.trim(),
    createdAt: todayISO(),
    resolved: false,
  };
  return {
    ...store,
    inquiries: [inquiry, ...store.inquiries],
  };
}
