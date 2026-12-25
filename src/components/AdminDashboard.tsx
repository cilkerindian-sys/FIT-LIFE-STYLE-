import { useState, type FormEvent } from 'react';
import { Download, Plus, ShieldAlert, Trash2, X } from 'lucide-react';
import type {
  AuthSession,
  GymStore,
  MemberRecord,
  MembershipPlan,
  MemberStatus,
  PageRoute,
  PaymentRecord,
  PaymentStatus,
} from '../types';
import {
  addDaysISO,
  exportPaymentsToCsv,
  formatCurrency,
  getStatusLabel,
  nextInvoiceCode,
  nextMemberCode,
  todayISO,
} from '../lib/storage';
import { generateSalt, hashPassword } from '../lib/crypto';

interface AdminDashboardProps {
  store: GymStore;
  session: AuthSession | null;
  onUpdateStore: (store: GymStore) => void;
  onNavigate: (route: PageRoute, opts?: { mode?: 'signin' | 'register' }) => void;
}

type AdminTab = 'overview' | 'members' | 'plans' | 'payments' | 'inquiries';

export function AdminDashboard({
  store,
  session,
  onUpdateStore,
  onNavigate,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [memberSearch, setMemberSearch] = useState('');
  const [memberStatusFilter, setMemberStatusFilter] = useState<'all' | MemberStatus>('all');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | PaymentStatus>('all');

  // Modals
  const [editingMember, setEditingMember] = useState<MemberRecord | null>(null);
  const [addingMember, setAddingMember] = useState(false);
  const [deletingMember, setDeletingMember] = useState<MemberRecord | null>(null);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [addingPlan, setAddingPlan] = useState(false);
  const [addingPayment, setAddingPayment] = useState(false);

  // Add Member form
  const [newMemName, setNewMemName] = useState('');
  const [newMemEmail, setNewMemEmail] = useState('');
  const [newMemPhone, setNewMemPhone] = useState('');
  const [newMemPlan, setNewMemPlan] = useState(store.plans[0]?.id ?? '');

  // Plan modal form
  const [planName, setPlanName] = useState('');
  const [planAudience, setPlanAudience] = useState('');
  const [planMonthly, setPlanMonthly] = useState(49);
  const [planAnnual, setPlanAnnual] = useState(490);
  const [planAccess, setPlanAccess] = useState('24/7 Keycard Access');
  const [planAi, setPlanAi] = useState('Unlimited AI coaching Q&A');

  // Payment modal form
  const [payMemberId, setPayMemberId] = useState(
    store.members.find((m) => m.role === 'member')?.id ?? ''
  );
  const [payAmount, setPayAmount] = useState(69);
  const [payMethod, setPayMethod] = useState<PaymentRecord['method']>('Card');
  const [payStatus, setPayStatus] = useState<PaymentStatus>('paid');
  const [payPeriod, setPayPeriod] = useState('Dec 2026');

  // Strict authorization gate
  if (!session || session.role !== 'admin') {
    return (
      <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="rounded-xl border border-[#232A25] bg-[#101311] p-10 space-y-5">
          <ShieldAlert className="w-8 h-8 text-[#39FF14] mx-auto" strokeWidth={1.5} />
          <h1 className="font-display text-4xl font-bold text-[#F5F7F5]">
            Administrator access required
          </h1>
          <p className="text-sm text-[#A4ADA7] leading-relaxed">
            {session
              ? `You are currently signed in as ${session.fullName} (Member). Member accounts cannot view or modify other members, plans, or club payment records.`
              : 'Sign in with an authorized GymAI Hub administrator account to manage members, membership plans, and payment records.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('register', { mode: 'signin' })}
              className="px-5 py-2.5 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors cursor-pointer"
            >
              Sign In as Admin
            </button>
            {session && (
              <button
                type="button"
                onClick={() => onNavigate('member')}
                className="px-5 py-2.5 text-sm font-semibold border border-[#323B35] text-[#F5F7F5] rounded-md hover:border-[#39FF14] transition-colors cursor-pointer"
              >
                Return to Member Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const memberRoster = store.members.filter((m) => m.role === 'member');
  const activeCount = memberRoster.filter((m) => m.status === 'active').length;
  const collectedRevenue = store.payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const outstandingBalance = store.payments
    .filter((p) => p.status === 'pending' || p.status === 'overdue')
    .reduce((sum, p) => sum + p.amount, 0);

  const filteredMembers = memberRoster.filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.memberCode.toLowerCase().includes(q);
    const matchesStatus = memberStatusFilter === 'all' || m.status === memberStatusFilter;
    return matchesQ && matchesStatus;
  });

  const filteredPayments = store.payments.filter((p) => {
    const q = paymentSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.memberName.toLowerCase().includes(q) ||
      p.invoiceCode.toLowerCase().includes(q) ||
      p.planName.toLowerCase().includes(q);
    const matchesStatus = paymentStatusFilter === 'all' || p.status === paymentStatusFilter;
    return matchesQ && matchesStatus;
  });

  const revenueByPlan = store.plans.map((p) => {
    const total = store.payments
      .filter((pay) => pay.status === 'paid' && pay.planName === p.name)
      .reduce((sum, pay) => sum + pay.amount, 0);
    return { name: p.name, total };
  });
  const maxPlanRev = Math.max(100, ...revenueByPlan.map((r) => r.total));

  // Actions
  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    if (!newMemName.trim() || !newMemEmail.trim()) return;
    if (store.members.some((m) => m.email.toLowerCase() === newMemEmail.trim().toLowerCase())) {
      flash('Email already exists in roster.');
      return;
    }
    const salt = generateSalt();
    const passwordHash = await hashPassword('TempMember2026!', salt);
    const joined = todayISO();
    const planId = newMemPlan || store.plans[0]?.id || 'plan-starter';
    const member: MemberRecord = {
      id: `mem-${Date.now()}`,
      memberCode: nextMemberCode(store.members),
      fullName: newMemName.trim(),
      email: newMemEmail.trim().toLowerCase(),
      passwordHash,
      salt,
      role: 'member',
      phone: newMemPhone.trim() || '(555) 010-0000',
      emergencyContact: 'On file at front desk',
      goal: 'General fitness',
      experienceLevel: 'Complete Beginner',
      planId,
      billingCycle: 'monthly',
      status: 'active',
      joinedDate: joined,
      renewalDate: addDaysISO(joined, 30),
      monthlyVisits: 0,
      weeklyTarget: 3,
      lastCheckIn: null,
      notes: 'Added by admin (sample record).',
    };
    onUpdateStore({ ...store, members: [member, ...store.members] });
    setAddingMember(false);
    setNewMemName('');
    setNewMemEmail('');
    setNewMemPhone('');
    flash(`Added ${member.fullName} (${member.memberCode}).`);
  };

  const handleSaveEditMember = (e: FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    const updated = store.members.map((m) => (m.id === editingMember.id ? editingMember : m));
    onUpdateStore({ ...store, members: updated });
    setEditingMember(null);
    flash(`Updated ${editingMember.fullName}.`);
  };

  const handleConfirmDeleteMember = () => {
    if (!deletingMember) return;
    onUpdateStore({
      ...store,
      members: store.members.filter((m) => m.id !== deletingMember.id),
      payments: store.payments.filter((p) => p.memberId !== deletingMember.id),
    });
    flash(`Removed ${deletingMember.fullName}.`);
    setDeletingMember(null);
  };

  const openEditPlanModal = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    setPlanName(plan.name);
    setPlanAudience(plan.audience);
    setPlanMonthly(plan.monthlyPrice);
    setPlanAnnual(plan.annualPrice);
    setPlanAccess(plan.gymAccess);
    setPlanAi(plan.aiGuidance);
  };

  const handleSavePlan = (e: FormEvent) => {
    e.preventDefault();
    if (!planName.trim()) return;
    if (editingPlan) {
      const updatedPlans = store.plans.map((p) =>
        p.id === editingPlan.id
          ? {
              ...p,
              name: planName.trim(),
              audience: planAudience.trim() || p.audience,
              monthlyPrice: Number(planMonthly) || p.monthlyPrice,
              annualPrice: Number(planAnnual) || p.annualPrice,
              gymAccess: planAccess.trim() || p.gymAccess,
              aiGuidance: planAi.trim() || p.aiGuidance,
            }
          : p
      );
      onUpdateStore({ ...store, plans: updatedPlans });
      setEditingPlan(null);
      flash(`Updated ${planName.trim()} plan.`);
    } else {
      const newPlan: MembershipPlan = {
        id: `plan-${Date.now()}`,
        name: planName.trim(),
        audience: planAudience.trim() || 'For dedicated club members',
        monthlyPrice: Number(planMonthly) || 49,
        annualPrice: Number(planAnnual) || 490,
        gymAccess: planAccess.trim() || '24/7 Keycard Access',
        aiGuidance: planAi.trim() || 'Unlimited AI coaching Q&A',
        coachingSessions: '1 check-in / month',
        guestPasses: '1 per month',
        freezePolicy: 'Up to 30 days / year',
        featured: false,
        status: 'active',
        features: [
          'Full strength and cardio floor access',
          'Private Member Dashboard access',
          'Beginner safety orientation included',
        ],
      };
      onUpdateStore({ ...store, plans: [...store.plans, newPlan] });
      setAddingPlan(false);
      flash(`Created ${newPlan.name} plan.`);
    }
  };

  const handleTogglePlanStatus = (planId: string) => {
    const updatedPlans = store.plans.map((p) =>
      p.id === planId
        ? { ...p, status: (p.status === 'active' ? 'archived' : 'active') as MembershipPlan['status'] }
        : p
    );
    onUpdateStore({ ...store, plans: updatedPlans });
    flash('Plan visibility updated.');
  };

  const handleRecordPayment = (e: FormEvent) => {
    e.preventDefault();
    const targetMember = store.members.find((m) => m.id === payMemberId) ?? memberRoster[0];
    if (!targetMember) return;
    const plan = store.plans.find((p) => p.id === targetMember.planId);
    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      invoiceCode: nextInvoiceCode(store.payments),
      memberId: targetMember.id,
      memberName: targetMember.fullName,
      planName: plan?.name ?? 'Custom',
      amount: Number(payAmount) || 0,
      date: todayISO(),
      method: payMethod,
      status: payStatus,
      period: payPeriod.trim() || todayISO().slice(0, 7),
    };
    onUpdateStore({ ...store, payments: [payment, ...store.payments] });
    setAddingPayment(false);
    flash(`Recorded ${payment.invoiceCode}.`);
  };

  const handleCyclePaymentStatus = (paymentId: string, nextStatus: PaymentStatus) => {
    onUpdateStore({
      ...store,
      payments: store.payments.map((p) => (p.id === paymentId ? { ...p, status: nextStatus } : p)),
    });
    flash(`Invoice updated to ${getStatusLabel(nextStatus)}.`);
  };

  const handleToggleInquiry = (id: string) => {
    onUpdateStore({
      ...store,
      inquiries: store.inquiries.map((inq) =>
        inq.id === id ? { ...inq, resolved: !inq.resolved } : inq
      ),
    });
  };

  const openInquiriesCount = store.inquiries.filter((i) => !i.resolved).length;
  const navItems: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'members', label: `Members (${memberRoster.length})` },
    { id: 'plans', label: `Plans (${store.plans.length})` },
    { id: 'payments', label: `Payments (${store.payments.length})` },
    { id: 'inquiries', label: `Inquiries (${openInquiriesCount})` },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
            <p className="text-xs text-[#9AA39D]">Authorized Admin Console</p>
            <h1 className="font-display text-3xl font-bold text-[#F5F7F5] mt-1">
              {session.fullName}
            </h1>
            <p className="text-xs font-mono text-[#39FF14] mt-1">Role: Admin · Sample Data</p>
          </div>

          <nav aria-label="Admin sections" className="flex lg:flex-col gap-1 overflow-x-auto pb-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2.5 text-sm font-medium rounded-md text-left whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#39FF14] text-[#080A09]'
                    : 'text-[#9AA39D] hover:text-[#F5F7F5] hover:bg-[#141916]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9 space-y-6">
          {notice && (
            <div
              role="status"
              className="rounded-lg border border-[#39FF14]/50 bg-[#132211] px-4 py-2.5 text-sm text-[#A9FF9A]"
            >
              {notice}
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Total Members</p>
                  <p className="font-mono text-3xl font-semibold text-[#F5F7F5] mt-1 tabular-nums">
                    {memberRoster.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Active Plans</p>
                  <p className="font-mono text-3xl font-semibold text-[#39FF14] mt-1 tabular-nums">
                    {activeCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Collected Revenue</p>
                  <p className="font-mono text-3xl font-semibold text-[#F5F7F5] mt-1 tabular-nums">
                    {formatCurrency(collectedRevenue)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Pending / Overdue</p>
                  <p className="font-mono text-3xl font-semibold text-[#FBBF24] mt-1 tabular-nums">
                    {formatCurrency(outstandingBalance)}
                  </p>
                </div>
              </div>

              {/* Revenue by Plan */}
              <div className="rounded-xl border border-[#232A25] bg-[#101311] p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                  Paid Revenue by Membership Plan
                </h2>
                <div className="space-y-4 pt-1">
                  {revenueByPlan.map((row) => {
                    const widthPct = Math.round((row.total / maxPlanRev) * 100);
                    return (
                      <div key={row.name} className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="text-[#D6DDD8]">{row.name}</span>
                          <span className="font-mono tabular-nums text-[#F5F7F5]">
                            {formatCurrency(row.total)}
                          </span>
                        </div>
                        <div className="h-2.5 bg-[#1B221D] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#39FF14] transition-all duration-300"
                            style={{ width: `${Math.max(row.total > 0 ? 4 : 0, widthPct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Payments Snapshot */}
              <div className="rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#232A25] flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                    Recent Invoices
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('payments')}
                    className="text-xs font-medium text-[#39FF14] hover:underline cursor-pointer"
                  >
                    Manage all payments
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[540px]">
                    <tbody className="divide-y divide-[#1D231F] text-[#C6CEC8]">
                      {store.payments.slice(0, 4).map((p) => (
                        <tr key={p.id} className="hover:bg-[#151A16]">
                          <td className="py-3 px-6 font-mono text-xs tabular-nums text-[#F5F7F5]">
                            {p.invoiceCode}
                          </td>
                          <td className="py-3 px-6">{p.memberName}</td>
                          <td className="py-3 px-6">{p.planName}</td>
                          <td className="py-3 px-6">
                            <span
                              className={
                                p.status === 'paid'
                                  ? 'text-[#39FF14]'
                                  : p.status === 'overdue'
                                    ? 'text-[#F87171]'
                                    : 'text-[#FBBF24]'
                              }
                            >
                              {getStatusLabel(p.status)}
                            </span>
                          </td>
                          <td className="py-3 px-6 text-right font-mono tabular-nums text-[#F5F7F5]">
                            {formatCurrency(p.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'members' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="search"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search name, email, or ID…"
                    className="px-3.5 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14] w-60"
                  />
                  <select
                    aria-label="Filter members by status"
                    value={memberStatusFilter}
                    onChange={(e) =>
                      setMemberStatusFilter(e.target.value as 'all' | MemberStatus)
                    }
                    className="px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
                  >
                    <option value="all">All statuses</option>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setAddingMember(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Member
                </button>
              </div>

              <div className="rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[720px]">
                    <thead>
                      <tr className="border-b border-[#232A25] text-[#9AA39D]">
                        <th className="py-3 px-5 font-medium">ID</th>
                        <th className="py-3 px-5 font-medium">Member</th>
                        <th className="py-3 px-5 font-medium">Plan</th>
                        <th className="py-3 px-5 font-medium">Status</th>
                        <th className="py-3 px-5 font-medium">Renewal</th>
                        <th className="py-3 px-5 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1D231F] text-[#C6CEC8]">
                      {filteredMembers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-[#9AA39D]">
                            No members match your filter.
                          </td>
                        </tr>
                      ) : (
                        filteredMembers.map((m) => {
                          const planName =
                            store.plans.find((p) => p.id === m.planId)?.name ?? 'Custom';
                          return (
                            <tr key={m.id} className="hover:bg-[#151A16]">
                              <td className="py-3 px-5 font-mono text-xs tabular-nums">
                                {m.memberCode}
                              </td>
                              <td className="py-3 px-5">
                                <div className="text-[#F5F7F5] font-medium">{m.fullName}</div>
                                <div className="text-xs text-[#8A948D]">{m.email}</div>
                              </td>
                              <td className="py-3 px-5">{planName}</td>
                              <td className="py-3 px-5">
                                <span
                                  className={
                                    m.status === 'active'
                                      ? 'text-[#39FF14]'
                                      : m.status === 'paused'
                                        ? 'text-[#9AA39D]'
                                        : 'text-[#FBBF24]'
                                  }
                                >
                                  {getStatusLabel(m.status)}
                                </span>
                              </td>
                              <td className="py-3 px-5 font-mono text-xs tabular-nums">
                                {m.renewalDate}
                              </td>
                              <td className="py-3 px-5 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setEditingMember({ ...m })}
                                  className="text-xs font-medium text-[#F5F7F5] hover:text-[#39FF14] mr-4 cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${m.fullName}`}
                                  onClick={() => setDeletingMember(m)}
                                  className="inline-flex items-center text-xs text-[#9AA39D] hover:text-[#F87171] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'plans' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                  Membership Plans
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPlan(null);
                    setPlanName('');
                    setPlanAudience('');
                    setPlanMonthly(49);
                    setPlanAnnual(490);
                    setPlanAccess('24/7 Keycard Access');
                    setPlanAi('Unlimited AI coaching Q&A');
                    setAddingPlan(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  New Plan
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {store.plans.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#232A25] bg-[#101311] p-6 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-3xl font-bold text-[#F5F7F5]">{p.name}</h3>
                        <span
                          className={`text-xs font-medium ${
                            p.status === 'active' ? 'text-[#39FF14]' : 'text-[#9AA39D]'
                          }`}
                        >
                          {getStatusLabel(p.status)}
                        </span>
                      </div>
                      <p className="text-xs text-[#9AA39D] mt-1">{p.audience}</p>
                      <p className="font-mono text-xl text-[#F5F7F5] tabular-nums mt-3">
                        {formatCurrency(p.monthlyPrice)} / mo · {formatCurrency(p.annualPrice)} / yr
                      </p>
                      <p className="text-xs text-[#A4ADA7] mt-2">
                        {p.gymAccess} · {p.aiGuidance}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-3 border-t border-[#1D231F]">
                      <button
                        type="button"
                        onClick={() => openEditPlanModal(p)}
                        className="px-4 py-2 text-xs font-semibold bg-[#F5F7F5] text-[#080A09] rounded-md hover:bg-[#39FF14] transition-colors cursor-pointer"
                      >
                        Edit Plan
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePlanStatus(p.id)}
                        className="px-4 py-2 text-xs font-medium border border-[#323B35] text-[#D6DDD8] rounded-md hover:border-[#39FF14] transition-colors cursor-pointer"
                      >
                        {p.status === 'active' ? 'Archive' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'payments' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="search"
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                    placeholder="Search invoice or member…"
                    className="px-3.5 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14] w-56"
                  />
                  <select
                    aria-label="Filter payments by status"
                    value={paymentStatusFilter}
                    onChange={(e) =>
                      setPaymentStatusFilter(e.target.value as 'all' | PaymentStatus)
                    }
                    className="px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
                  >
                    <option value="all">All statuses</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportPaymentsToCsv(filteredPayments, 'gymaihub-payments-export.csv')
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F5F7F5] border border-[#323B35] rounded-md hover:border-[#39FF14] transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingPayment(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Record Payment
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[760px]">
                    <thead>
                      <tr className="border-b border-[#232A25] text-[#9AA39D]">
                        <th className="py-3 px-5 font-medium">Invoice</th>
                        <th className="py-3 px-5 font-medium">Member</th>
                        <th className="py-3 px-5 font-medium">Period</th>
                        <th className="py-3 px-5 font-medium">Method</th>
                        <th className="py-3 px-5 font-medium">Status</th>
                        <th className="py-3 px-5 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1D231F] text-[#C6CEC8]">
                      {filteredPayments.map((p) => (
                        <tr key={p.id} className="hover:bg-[#151A16]">
                          <td className="py-3 px-5 font-mono text-xs tabular-nums text-[#F5F7F5]">
                            {p.invoiceCode}
                          </td>
                          <td className="py-3 px-5">
                            <div className="text-[#F5F7F5]">{p.memberName}</div>
                            <div className="text-xs text-[#8A948D]">{p.planName}</div>
                          </td>
                          <td className="py-3 px-5">{p.period}</td>
                          <td className="py-3 px-5">{p.method}</td>
                          <td className="py-3 px-5">
                            <select
                              aria-label={`Payment status for ${p.invoiceCode}`}
                              value={p.status}
                              onChange={(e) =>
                                handleCyclePaymentStatus(p.id, e.target.value as PaymentStatus)
                              }
                              className={`text-xs font-medium bg-[#080A09] border border-[#2A332D] rounded px-2 py-1 ${
                                p.status === 'paid'
                                  ? 'text-[#39FF14]'
                                  : p.status === 'overdue'
                                    ? 'text-[#F87171]'
                                    : 'text-[#FBBF24]'
                              }`}
                            >
                              <option value="paid">Paid</option>
                              <option value="pending">Pending</option>
                              <option value="overdue">Overdue</option>
                            </select>
                          </td>
                          <td className="py-3 px-5 text-right font-mono tabular-nums text-[#F5F7F5]">
                            {formatCurrency(p.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'inquiries' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                Contact Submissions
              </h2>
              {store.inquiries.length === 0 ? (
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-8 text-center text-sm text-[#9AA39D]">
                  No contact submissions yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {store.inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-[#232A25] bg-[#101311] p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <p className="text-xs text-[#9AA39D]">
                          {inq.topic} · <span className="font-mono">{inq.createdAt}</span> ·{' '}
                          <span className={inq.resolved ? 'text-[#39FF14]' : 'text-[#FBBF24]'}>
                            {inq.resolved ? 'Resolved' : 'Open'}
                          </span>
                        </p>
                        <h3 className="text-base font-semibold text-[#F5F7F5]">
                          {inq.name} <span className="text-xs font-normal text-[#8A948D]">({inq.email})</span>
                        </h3>
                        <p className="text-sm text-[#C6CEC8] leading-relaxed">{inq.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleInquiry(inq.id)}
                        className="self-start px-4 py-2 text-xs font-semibold border border-[#323B35] text-[#F5F7F5] rounded-md hover:border-[#39FF14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {inq.resolved ? 'Reopen' : 'Mark Resolved'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Add Member Modal */}
      {addingMember && (
        <ModalShell title="Add Sample Member" onClose={() => setAddingMember(false)}>
          <form onSubmit={handleAddMember} className="space-y-4">
            <input
              type="text"
              required
              value={newMemName}
              onChange={(e) => setNewMemName(e.target.value)}
              placeholder="Full name"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <input
              type="email"
              required
              value={newMemEmail}
              onChange={(e) => setNewMemEmail(e.target.value)}
              placeholder="member@example.com"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <input
              type="tel"
              value={newMemPhone}
              onChange={(e) => setNewMemPhone(e.target.value)}
              placeholder="(555) 012-4000"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <select
              value={newMemPlan}
              onChange={(e) => setNewMemPlan(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            >
              {store.plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatCurrency(p.monthlyPrice)}/mo)
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddingMember(false)}
                className="px-4 py-2 text-sm text-[#C6CEC8] border border-[#323B35] rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md cursor-pointer"
              >
                Save Member
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <ModalShell
          title={`Edit ${editingMember.fullName}`}
          onClose={() => setEditingMember(null)}
        >
          <form onSubmit={handleSaveEditMember} className="space-y-4">
            <select
              value={editingMember.planId}
              onChange={(e) =>
                setEditingMember({ ...editingMember, planId: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            >
              {store.plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={editingMember.status}
              onChange={(e) =>
                setEditingMember({
                  ...editingMember,
                  status: e.target.value as MemberStatus,
                })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            >
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="paused">Paused</option>
            </select>
            <input
              type="date"
              value={editingMember.renewalDate}
              onChange={(e) =>
                setEditingMember({ ...editingMember, renewalDate: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] font-mono"
            />
            <textarea
              rows={3}
              value={editingMember.notes}
              onChange={(e) =>
                setEditingMember({ ...editingMember, notes: e.target.value })
              }
              placeholder="Admin notes"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 text-sm text-[#C6CEC8] border border-[#323B35] rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* Delete Member Confirmation Modal */}
      {deletingMember && (
        <ModalShell title="Remove Member Record" onClose={() => setDeletingMember(null)}>
          <p className="text-sm text-[#C6CEC8] leading-relaxed mb-5">
            Are you sure you want to remove <strong>{deletingMember.fullName}</strong> (
            {deletingMember.memberCode}) and their sample payment records from this local roster?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeletingMember(null)}
              className="px-4 py-2 text-sm text-[#C6CEC8] border border-[#323B35] rounded-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDeleteMember}
              className="px-4 py-2 text-sm font-semibold bg-[#DC2626] text-white rounded-md hover:bg-[#EF4444] cursor-pointer"
            >
              Remove Member
            </button>
          </div>
        </ModalShell>
      )}

      {/* Add / Edit Plan Modal */}
      {(addingPlan || editingPlan) && (
        <ModalShell
          title={editingPlan ? `Edit ${editingPlan.name}` : 'Create Membership Plan'}
          onClose={() => {
            setAddingPlan(false);
            setEditingPlan(null);
          }}
        >
          <form onSubmit={handleSavePlan} className="space-y-4">
            <input
              type="text"
              required
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="Plan name"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <input
              type="text"
              value={planAudience}
              onChange={(e) => setPlanAudience(e.target.value)}
              placeholder="Target audience description"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9AA39D] mb-1">Monthly (USD)</label>
                <input
                  type="number"
                  min={1}
                  value={planMonthly}
                  onChange={(e) => setPlanMonthly(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9AA39D] mb-1">Annual (USD)</label>
                <input
                  type="number"
                  min={1}
                  value={planAnnual}
                  onChange={(e) => setPlanAnnual(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] font-mono"
                />
              </div>
            </div>
            <input
              type="text"
              value={planAccess}
              onChange={(e) => setPlanAccess(e.target.value)}
              placeholder="Gym access hours"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <input
              type="text"
              value={planAi}
              onChange={(e) => setPlanAi(e.target.value)}
              placeholder="AI Assistant allowance"
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAddingPlan(false);
                  setEditingPlan(null);
                }}
                className="px-4 py-2 text-sm text-[#C6CEC8] border border-[#323B35] rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md cursor-pointer"
              >
                Save Plan
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* Record Payment Modal */}
      {addingPayment && (
        <ModalShell title="Record Payment" onClose={() => setAddingPayment(false)}>
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <select
              value={payMemberId}
              onChange={(e) => setPayMemberId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
            >
              {memberRoster.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName} ({m.memberCode})
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9AA39D] mb-1">Amount (USD)</label>
                <input
                  type="number"
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9AA39D] mb-1">Period</label>
                <input
                  type="text"
                  value={payPeriod}
                  onChange={(e) => setPayPeriod(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentRecord['method'])}
                className="px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
              >
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash Desk">Cash Desk</option>
              </select>
              <select
                value={payStatus}
                onChange={(e) => setPayStatus(e.target.value as PaymentStatus)}
                className="px-3 py-2 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5]"
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddingPayment(false)}
                className="px-4 py-2 text-sm text-[#C6CEC8] border border-[#323B35] rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md cursor-pointer"
              >
                Save Invoice
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-[#2A332D] bg-[#101311] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-2xl font-bold text-[#F5F7F5]">{title}</h3>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="text-[#9AA39D] hover:text-[#F5F7F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
