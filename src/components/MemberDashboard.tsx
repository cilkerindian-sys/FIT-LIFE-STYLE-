import { useState, type FormEvent } from 'react';
import { ArrowRight, Download, Lock } from 'lucide-react';
import type { AuthSession, GymStore, MemberRecord, PageRoute } from '../types';
import {
  exportPaymentsToCsv,
  formatCurrency,
  getStatusLabel,
  todayISO,
} from '../lib/storage';

interface MemberDashboardProps {
  store: GymStore;
  session: AuthSession | null;
  onUpdateStore: (store: GymStore) => void;
  onNavigate: (route: PageRoute, opts?: { mode?: 'signin' | 'register'; prompt?: string }) => void;
}

type MemberTab = 'overview' | 'plan' | 'payments' | 'profile';

export function MemberDashboard({
  store,
  session,
  onUpdateStore,
  onNavigate,
}: MemberDashboardProps) {
  const [tab, setTab] = useState<MemberTab>('overview');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Strictly scope lookup ONLY to the authenticated user's own record.
  const member: MemberRecord | undefined = session
    ? store.members.find((m) => m.id === session.userId)
    : undefined;

  const [phoneDraft, setPhoneDraft] = useState(member?.phone ?? '');
  const [emergencyDraft, setEmergencyDraft] = useState(member?.emergencyContact ?? '');
  const [goalDraft, setGoalDraft] = useState(member?.goal ?? '');
  const [weeklyTargetDraft, setWeeklyTargetDraft] = useState(member?.weeklyTarget ?? 3);

  if (!session || !member) {
    return (
      <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="rounded-xl border border-[#232A25] bg-[#101311] p-10 space-y-5">
          <Lock className="w-8 h-8 text-[#39FF14] mx-auto" strokeWidth={1.5} />
          <h1 className="font-display text-4xl font-bold text-[#F5F7F5]">
            Member Dashboard is private
          </h1>
          <p className="text-sm text-[#A4ADA7] leading-relaxed">
            Sign in with your Member account to view your personal membership details, attendance,
            and payment history. Each member only sees their own private record.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('register', { mode: 'signin' })}
              className="px-5 py-2.5 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register', { mode: 'register' })}
              className="px-5 py-2.5 text-sm font-semibold border border-[#323B35] text-[#F5F7F5] rounded-md hover:border-[#39FF14] transition-colors cursor-pointer"
            >
              Register as Member
            </button>
          </div>
        </div>
      </div>
    );
  }

  const plan = store.plans.find((p) => p.id === member.planId);
  // Strictly filter payments ONLY for this memberId.
  const myPayments = store.payments.filter((p) => p.memberId === member.id);
  const myTotalPaid = myPayments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleLogCheckIn = () => {
    const today = todayISO();
    const updatedMembers = store.members.map((m) =>
      m.id === member.id
        ? { ...m, monthlyVisits: m.monthlyVisits + 1, lastCheckIn: today }
        : m
    );
    onUpdateStore({ ...store, members: updatedMembers });
    setSavedNotice('Visit logged for today.');
    window.setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const updatedMembers = store.members.map((m) =>
      m.id === member.id
        ? {
            ...m,
            phone: phoneDraft.trim() || m.phone,
            emergencyContact: emergencyDraft.trim() || m.emergencyContact,
            goal: goalDraft.trim() || m.goal,
            weeklyTarget: Math.min(7, Math.max(1, Number(weeklyTargetDraft) || 3)),
          }
        : m
    );
    onUpdateStore({ ...store, members: updatedMembers });
    setSavedNotice('Personal details saved.');
    window.setTimeout(() => setSavedNotice(null), 2200);
  };

  const handlePlanChange = (newPlanId: string) => {
    const updatedMembers = store.members.map((m) =>
      m.id === member.id ? { ...m, planId: newPlanId } : m
    );
    onUpdateStore({ ...store, members: updatedMembers });
    setSavedNotice('Membership plan updated for your next billing cycle.');
    window.setTimeout(() => setSavedNotice(null), 2400);
  };

  const monthlyGoalVisits = member.weeklyTarget * 4;
  const progressPct = Math.min(100, Math.round((member.monthlyVisits / monthlyGoalVisits) * 100));

  const tabs: Array<{ id: MemberTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'plan', label: 'My Plan' },
    { id: 'payments', label: 'Payment History' },
    { id: 'profile', label: 'Profile & Safety' },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
            <p className="text-xs text-[#9AA39D]">Private Member Portal</p>
            <h1 className="font-display text-3xl font-bold text-[#F5F7F5] mt-1">
              {member.fullName}
            </h1>
            <p className="text-xs font-mono text-[#9AA39D] mt-1 tabular-nums">
              {member.memberCode} · {getStatusLabel(member.status)}
            </p>
          </div>

          <nav aria-label="Member dashboard sections" className="flex lg:flex-col gap-1 overflow-x-auto pb-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id === 'profile') {
                    setPhoneDraft(member.phone);
                    setEmergencyDraft(member.emergencyContact);
                    setGoalDraft(member.goal);
                    setWeeklyTargetDraft(member.weeklyTarget);
                  }
                }}
                className={`px-4 py-2.5 text-sm font-medium rounded-md text-left whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#F5F7F5] text-[#080A09]'
                    : 'text-[#9AA39D] hover:text-[#F5F7F5] hover:bg-[#141916]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {member.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="w-full py-2.5 px-4 text-xs font-semibold text-[#39FF14] border border-[#2A332D] rounded-md hover:border-[#39FF14] transition-colors cursor-pointer"
            >
              Switch to Admin Console
            </button>
          )}
        </aside>

        {/* Main Viewport */}
        <section className="lg:col-span-9 space-y-6">
          {savedNotice && (
            <div
              role="status"
              className="rounded-lg border border-[#39FF14]/50 bg-[#132211] px-4 py-2.5 text-sm text-[#A9FF9A]"
            >
              {savedNotice}
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#232A25]">
                <div>
                  <h2 className="font-display text-3xl font-bold text-[#F5F7F5]">
                    Your membership snapshot
                  </h2>
                  <p className="text-sm text-[#9AA39D] mt-1">
                    Only you and authorized club administrators can view this record.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogCheckIn}
                  className="self-start sm:self-auto px-5 py-2.5 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Log Gym Check-In
                </button>
              </div>

              {/* Metrics Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Active Plan</p>
                  <p className="font-display text-2xl font-bold text-[#F5F7F5] mt-1">
                    {plan?.name ?? 'Custom'}
                  </p>
                  <p className="text-xs text-[#9AA39D] mt-1 capitalize">{member.billingCycle}</p>
                </div>
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Next Renewal</p>
                  <p className="font-mono text-xl font-semibold text-[#F5F7F5] mt-1 tabular-nums">
                    {member.renewalDate}
                  </p>
                  <p className="text-xs text-[#9AA39D] mt-1">{getStatusLabel(member.status)}</p>
                </div>
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Monthly Visits</p>
                  <p className="font-mono text-2xl font-semibold text-[#39FF14] mt-1 tabular-nums">
                    {member.monthlyVisits} / {monthlyGoalVisits}
                  </p>
                  <p className="text-xs text-[#9AA39D] mt-1 tabular-nums">
                    Last: {member.lastCheckIn ?? 'None yet'}
                  </p>
                </div>
                <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5">
                  <p className="text-xs text-[#9AA39D]">Paid To Date</p>
                  <p className="font-mono text-2xl font-semibold text-[#F5F7F5] mt-1 tabular-nums">
                    {formatCurrency(myTotalPaid)}
                  </p>
                  <p className="text-xs text-[#9AA39D] mt-1 tabular-nums">
                    {myPayments.length} invoices
                  </p>
                </div>
              </div>

              {/* Habit Progress + AI CTA */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-7 rounded-xl border border-[#232A25] bg-[#101311] p-6 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-base font-semibold text-[#F5F7F5]">Monthly Attendance</h3>
                    <span className="font-mono text-sm text-[#39FF14] tabular-nums">
                      {progressPct}% of goal
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[#1C221E] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#39FF14] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#9AA39D]">
                    Target: {member.weeklyTarget} sessions / week · Experience:{' '}
                    {member.experienceLevel}
                  </p>
                </div>

                <div className="md:col-span-5 rounded-xl bg-[#F5F7F5] text-[#080A09] p-6 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#4A544E]">Your Training Goal</p>
                    <p className="text-base font-semibold mt-1">{member.goal}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('assistant', {
                        prompt: `I am a ${member.experienceLevel.toLowerCase()} aiming to: ${member.goal}. Can you suggest a safe ${member.weeklyTarget}-day beginner workout schedule?`,
                      })
                    }
                    className="inline-flex items-center justify-between w-full py-2.5 px-4 text-xs font-semibold bg-[#080A09] text-[#F5F7F5] rounded-md hover:bg-[#1D231F] transition-colors cursor-pointer"
                  >
                    <span>Ask AI Coach for a plan</span>
                    <ArrowRight className="w-4 h-4 text-[#39FF14]" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'plan' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#232A25] bg-[#101311] p-6 space-y-4">
                <p className="text-xs text-[#9AA39D]">Current Plan</p>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <h2 className="font-display text-4xl font-bold text-[#F5F7F5]">
                    {plan?.name ?? 'Unavailable'}
                  </h2>
                  <p className="font-mono text-2xl font-semibold text-[#39FF14] tabular-nums">
                    {plan
                      ? formatCurrency(
                          member.billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice
                        )
                      : '—'}{' '}
                    <span className="text-sm font-sans text-[#9AA39D]">
                      / {member.billingCycle === 'annual' ? 'year' : 'month'}
                    </span>
                  </p>
                </div>
                {plan && (
                  <div className="pt-4 border-t border-[#1D231F] grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#C6CEC8]">
                    <div>Access: {plan.gymAccess}</div>
                    <div>AI Assistant: {plan.aiGuidance}</div>
                    <div>Coaching: {plan.coachingSessions}</div>
                    <div>Freeze Policy: {plan.freezePolicy}</div>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#F5F7F5] mb-3">Change plan tier</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {store.plans
                    .filter((p) => p.status === 'active')
                    .map((p) => {
                      const isCurrent = p.id === member.planId;
                      return (
                        <div
                          key={p.id}
                          className={`rounded-xl p-5 border flex flex-col justify-between gap-4 ${
                            isCurrent
                              ? 'border-[#39FF14] bg-[#121813]'
                              : 'border-[#232A25] bg-[#101311]'
                          }`}
                        >
                          <div>
                            <h4 className="font-display text-2xl font-bold text-[#F5F7F5]">
                              {p.name}
                            </h4>
                            <p className="font-mono text-lg text-[#C6CEC8] tabular-nums mt-1">
                              {formatCurrency(p.monthlyPrice)} / mo
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isCurrent}
                            onClick={() => handlePlanChange(p.id)}
                            className={`w-full py-2 px-3 text-xs font-semibold rounded-md transition-colors ${
                              isCurrent
                                ? 'bg-[#1D231F] text-[#9AA39D] cursor-default'
                                : 'bg-[#F5F7F5] text-[#080A09] hover:bg-[#39FF14] cursor-pointer'
                            }`}
                          >
                            {isCurrent ? 'Current Plan' : 'Switch to Plan'}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {tab === 'payments' && (
            <div className="rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#232A25] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                    Your Payment History
                  </h2>
                  <p className="text-xs text-[#9AA39D] mt-0.5">
                    Private invoices linked strictly to {member.memberCode}
                  </p>
                </div>
                {myPayments.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      exportPaymentsToCsv(myPayments, `gymaihub-${member.memberCode}-invoices.csv`)
                    }
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#F5F7F5] border border-[#323B35] rounded-md hover:border-[#39FF14] hover:text-[#39FF14] transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                )}
              </div>

              {myPayments.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#9AA39D]">
                  No payment records have been posted to your account yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[600px]">
                    <thead>
                      <tr className="border-b border-[#232A25] text-[#9AA39D]">
                        <th className="py-3 px-6 font-medium">Invoice</th>
                        <th className="py-3 px-6 font-medium">Period</th>
                        <th className="py-3 px-6 font-medium">Method</th>
                        <th className="py-3 px-6 font-medium">Status</th>
                        <th className="py-3 px-6 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1D231F] text-[#C6CEC8]">
                      {myPayments.map((p) => (
                        <tr key={p.id} className="hover:bg-[#151A16]">
                          <td className="py-3 px-6 font-mono tabular-nums text-[#F5F7F5]">
                            {p.invoiceCode}
                          </td>
                          <td className="py-3 px-6">{p.period}</td>
                          <td className="py-3 px-6">{p.method}</td>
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
                          <td className="py-3 px-6 font-mono tabular-nums text-right text-[#F5F7F5]">
                            {formatCurrency(p.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl border border-[#232A25] bg-[#101311] p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                  Personal Profile &amp; Safety Contact
                </h2>
                <p className="text-xs text-[#9AA39D] mt-1">
                  Account email: <span className="font-mono text-[#D6DDD8]">{member.email}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="m-phone" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                    Phone number
                  </label>
                  <input
                    id="m-phone"
                    type="tel"
                    value={phoneDraft}
                    onChange={(e) => setPhoneDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                  />
                </div>
                <div>
                  <label htmlFor="m-target" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                    Weekly workout target (days)
                  </label>
                  <input
                    id="m-target"
                    type="number"
                    min={1}
                    max={7}
                    value={weeklyTargetDraft}
                    onChange={(e) => setWeeklyTargetDraft(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] font-mono tabular-nums focus:border-[#39FF14]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="m-emergency" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Emergency contact
                </label>
                <input
                  id="m-emergency"
                  type="text"
                  value={emergencyDraft}
                  onChange={(e) => setEmergencyDraft(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label htmlFor="m-goal" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Fitness goal
                </label>
                <input
                  id="m-goal"
                  type="text"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
