import type { GymStore, MembershipPlan, PaymentRecord, ContactSubmission } from '../types';

export const SAMPLE_MEMBER_CREDENTIALS = {
  email: 'alex.rivera@example.com',
  passphrase: 'MemberSample2026',
};

export const SAMPLE_ADMIN_CREDENTIALS = {
  email: 'jordan.chen@gymaihub.example',
  passphrase: 'AdminSample2026',
};

export const INITIAL_PLANS: MembershipPlan[] = [
  {
    id: 'plan-starter',
    name: 'Starter',
    audience: 'For first-time gym members',
    monthlyPrice: 39,
    annualPrice: 390,
    gymAccess: '6:00 AM – 10:00 PM',
    aiGuidance: '20 questions / week',
    coachingSessions: '1 onboarding walk-through',
    guestPasses: '1 per quarter',
    freezePolicy: 'Up to 30 days / year',
    featured: false,
    status: 'active',
    features: [
      'Full cardio, selectorized machine, and dumbbell floor access',
      'Beginner machine setup checklist and warm-up library',
      'Private Member Dashboard with attendance and invoice tracking',
      'Guided 20-minute orientation with a floor coach',
    ],
  },
  {
    id: 'plan-momentum',
    name: 'Momentum',
    audience: 'For building steady weekly habits',
    monthlyPrice: 69,
    annualPrice: 690,
    gymAccess: '24/7 Keycard Access',
    aiGuidance: 'Unlimited AI coaching Q&A',
    coachingSessions: '2 form-check sessions / month',
    guestPasses: '2 per month',
    freezePolicy: 'Up to 60 days / year',
    featured: true,
    status: 'active',
    features: [
      '24/7 access across strength floor, turf lane, and recovery studio',
      'Unlimited beginner exercise form and pacing questions via AI Assistant',
      'Two 30-minute trainer form checks every month',
      'Mobility classes and locker room towel service included',
    ],
  },
  {
    id: 'plan-elevated',
    name: 'All-Access Pro',
    audience: 'For structured 1-on-1 coaching',
    monthlyPrice: 119,
    annualPrice: 1190,
    gymAccess: '24/7 Priority Access',
    aiGuidance: 'Unlimited AI coaching Q&A',
    coachingSessions: '4 personal sessions / month',
    guestPasses: '4 per month',
    freezePolicy: 'Up to 90 days / year',
    featured: false,
    status: 'active',
    features: [
      'Everything in Momentum plus dedicated private training bay booking',
      'Weekly check-ins and custom strength progression from a head coach',
      'Recovery lounge percussion tools and compression boot scheduling',
      'Complimentary guest access for training partners',
    ],
  },
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-101',
    invoiceCode: 'INV-2026-0141',
    memberId: 'mem-alex',
    memberName: 'Alex Rivera',
    planName: 'Momentum',
    amount: 69,
    date: '2026-12-01',
    method: 'Card',
    status: 'paid',
    period: 'Dec 2026',
  },
  {
    id: 'pay-102',
    invoiceCode: 'INV-2026-0112',
    memberId: 'mem-alex',
    memberName: 'Alex Rivera',
    planName: 'Momentum',
    amount: 69,
    date: '2026-11-01',
    method: 'Card',
    status: 'paid',
    period: 'Nov 2026',
  },
  {
    id: 'pay-103',
    invoiceCode: 'INV-2026-0142',
    memberId: 'mem-priya',
    memberName: 'Priya Nair',
    planName: 'Starter',
    amount: 39,
    date: '2026-12-03',
    method: 'Bank Transfer',
    status: 'paid',
    period: 'Dec 2026',
  },
  {
    id: 'pay-104',
    invoiceCode: 'INV-2026-0143',
    memberId: 'mem-marcus',
    memberName: 'Marcus Brooks',
    planName: 'All-Access Pro',
    amount: 119,
    date: '2026-12-05',
    method: 'Card',
    status: 'pending',
    period: 'Dec 2026',
  },
  {
    id: 'pay-105',
    invoiceCode: 'INV-2026-0144',
    memberId: 'mem-hana',
    memberName: 'Hana Takahashi',
    planName: 'Momentum',
    amount: 69,
    date: '2026-11-18',
    method: 'Card',
    status: 'overdue',
    period: 'Nov 2026',
  },
  {
    id: 'pay-106',
    invoiceCode: 'INV-2026-0145',
    memberId: 'mem-david',
    memberName: 'David Okafor',
    planName: 'Starter',
    amount: 390,
    date: '2026-10-12',
    method: 'Bank Transfer',
    status: 'paid',
    period: 'Oct 2026 – Oct 2027',
  },
];

export const INITIAL_INQUIRIES: ContactSubmission[] = [
  {
    id: 'inq-1',
    name: 'Samira Patel',
    email: 'samira.patel@example.com',
    topic: 'Beginner Orientation',
    message: 'I have never used barbell racks before. Is the onboarding walk-through included on the Starter plan?',
    createdAt: '2026-12-20',
    resolved: false,
  },
  {
    id: 'inq-2',
    name: 'Liam Gallagher',
    email: 'liam.g@example.com',
    topic: 'Membership Freeze',
    message: 'Can I pause my Momentum membership for three weeks while traveling in February?',
    createdAt: '2026-12-18',
    resolved: true,
  },
];

export function createBaseStore(): Omit<GymStore, 'members'> {
  return {
    plans: INITIAL_PLANS,
    payments: INITIAL_PAYMENTS,
    inquiries: INITIAL_INQUIRIES,
  };
}
