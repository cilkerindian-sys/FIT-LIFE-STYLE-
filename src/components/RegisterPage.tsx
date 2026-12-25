import { useState, type FormEvent } from 'react';
import type {
  AuthSession,
  BillingCycle,
  GymStore,
  MemberRecord,
  PaymentRecord,
} from '../types';
import {
  SAMPLE_ADMIN_CREDENTIALS,
  SAMPLE_MEMBER_CREDENTIALS,
} from '../data/seed';
import {
  authenticateUser,
  createMemberRegistration,
  formatCurrency,
} from '../lib/storage';

interface RegisterPageProps {
  store: GymStore;
  initialMode?: 'register' | 'signin';
  initialPlanId?: string;
  initialCycle?: BillingCycle;
  onAuthSuccess: (session: AuthSession, updatedStore?: GymStore) => void;
}

export function RegisterPage({
  store,
  initialMode = 'register',
  initialPlanId,
  initialCycle = 'monthly',
  onAuthSuccess,
}: RegisterPageProps) {
  const activePlans = store.plans.filter((p) => p.status === 'active');
  const defaultPlan =
    activePlans.find((p) => p.id === initialPlanId)?.id ?? activePlans[1]?.id ?? activePlans[0]?.id ?? '';

  const [mode, setMode] = useState<'register' | 'signin'>(initialMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Registration state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [goal, setGoal] = useState('Build beginner strength and confidence');
  const [experienceLevel, setExperienceLevel] =
    useState<MemberRecord['experienceLevel']>('Complete Beginner');
  const [planId, setPlanId] = useState(defaultPlan);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialCycle);
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['method']>('Card');

  // Sign in state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  const selectedPlan = activePlans.find((p) => p.id === planId) ?? activePlans[0];
  const dueAmount = selectedPlan
    ? billingCycle === 'annual'
      ? selectedPlan.annualPrice
      : selectedPlan.monthlyPrice
    : 0;

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!phone.trim()) {
      setError('Please provide a phone number.');
      return;
    }
    if (!selectedPlan) {
      setError('Please select an active membership plan.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createMemberRegistration(store, {
        fullName,
        email,
        password,
        phone,
        emergencyContact: emergencyContact || 'Provided at front desk',
        goal: goal || 'General fitness',
        experienceLevel,
        planId: selectedPlan.id,
        billingCycle,
        paymentMethod,
      });
      if (result.error || !result.session || !result.store) {
        setError(result.error ?? 'Could not complete registration.');
        return;
      }
      onAuthSuccess(result.session, result.store);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!signInEmail.trim() || !signInPassword) {
      setError('Enter both your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await authenticateUser(store, signInEmail, signInPassword);
      if (result.error || !result.session) {
        setError(result.error ?? 'Sign-in failed.');
        return;
      }
      onAuthSuccess(result.session);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (role: 'member' | 'admin') => {
    setError(null);
    setSubmitting(true);
    try {
      const creds = role === 'admin' ? SAMPLE_ADMIN_CREDENTIALS : SAMPLE_MEMBER_CREDENTIALS;
      const result = await authenticateUser(store, creds.email, creds.passphrase);
      if (result.error || !result.session) {
        setError('Sample account unavailable.');
        return;
      }
      onAuthSuccess(result.session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium text-[#9AA39D] mb-2">
            Member Onboarding · Role Sign-In
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5F7F5]">
            {mode === 'register' ? 'Register your membership' : 'Sign in to GymAI Hub'}
          </h1>
        </div>

        <div
          role="group"
          aria-label="Account mode"
          className="inline-flex p-1 bg-[#121613] border border-[#232A25] rounded-lg self-start"
        >
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#39FF14] text-[#080A09]'
                : 'text-[#9AA39D] hover:text-[#F5F7F5]'
            }`}
          >
            New Member
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#F5F7F5] text-[#080A09]'
                : 'text-[#9AA39D] hover:text-[#F5F7F5]'
            }`}
          >
            Sign In
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-[#DC2626]/60 bg-[#2A1111] px-4 py-3 text-sm text-[#FCA5A5]"
        >
          {error}
        </div>
      )}

      {mode === 'register' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleRegister}
            className="lg:col-span-8 rounded-xl border border-[#232A25] bg-[#101311] p-6 sm:p-8 space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Morgan Lee"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="morgan.lee@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label htmlFor="reg-pass" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Create password (min 8 chars)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Phone number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 015-9900"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label htmlFor="reg-emergency" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Emergency contact
                </label>
                <input
                  id="reg-emergency"
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Casey Lee · (555) 015-9910"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label htmlFor="reg-exp" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Experience level
                </label>
                <select
                  id="reg-exp"
                  value={experienceLevel}
                  onChange={(e) =>
                    setExperienceLevel(e.target.value as MemberRecord['experienceLevel'])
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                >
                  <option value="Complete Beginner">Complete Beginner</option>
                  <option value="Returning">Returning</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-goal" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                Primary training goal
              </label>
              <input
                id="reg-goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
              />
            </div>

            <div className="pt-4 border-t border-[#232A25] grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label htmlFor="reg-plan" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Membership plan
                </label>
                <select
                  id="reg-plan"
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                >
                  {activePlans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reg-cycle" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Billing cycle
                </label>
                <select
                  id="reg-cycle"
                  value={billingCycle}
                  onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual (2 mo free)</option>
                </select>
              </div>

              <div>
                <label htmlFor="reg-method" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Payment method
                </label>
                <select
                  id="reg-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentRecord['method'])}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                >
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash Desk">Cash Desk (pending)</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#9AA39D]">
                Records are stored locally in this browser as sample data. No card is charged.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting ? 'Creating Account…' : 'Complete Registration'}
              </button>
            </div>
          </form>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl bg-[#F5F7F5] text-[#080A09] p-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#4A544E] mb-1">Selected Plan</p>
                <h2 className="font-display text-3xl font-bold">{selectedPlan?.name ?? '—'}</h2>
                <p className="text-sm text-[#39423C] mt-1">{selectedPlan?.audience}</p>
              </div>
              <div className="pt-4 border-t border-[#D4DBD6] space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#4A544E]">Billing cadence</span>
                  <span className="font-medium capitalize">{billingCycle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A544E]">Gym access</span>
                  <span className="font-medium">{selectedPlan?.gymAccess}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A544E]">AI Assistant</span>
                  <span className="font-medium">{selectedPlan?.aiGuidance}</span>
                </div>
                <div className="pt-3 mt-3 border-t border-[#D4DBD6] flex items-baseline justify-between">
                  <span className="font-semibold">Sample total</span>
                  <span className="font-mono text-2xl font-bold tabular-nums">
                    {formatCurrency(dueAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#232A25] bg-[#101311] p-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#F5F7F5]">Already have a sample account?</h3>
              <p className="text-xs text-[#9AA39D] leading-relaxed">
                Explore either separated role immediately using pre-loaded sample data.
              </p>
              <button
                type="button"
                onClick={() => handleQuickDemo('member')}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#F5F7F5] border border-[#323B35] rounded-md hover:border-[#39FF14] hover:text-[#39FF14] transition-colors cursor-pointer"
              >
                Enter as Sample Member (Alex)
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#F5F7F5] border border-[#323B35] rounded-md hover:border-[#39FF14] hover:text-[#39FF14] transition-colors cursor-pointer"
              >
                Enter as Sample Admin (Jordan)
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSignIn}
            className="lg:col-span-6 rounded-xl border border-[#232A25] bg-[#101311] p-6 sm:p-8 space-y-5"
          >
            <div>
              <label htmlFor="si-email" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                Email address
              </label>
              <input
                id="si-email"
                type="email"
                required
                value={signInEmail}
                onChange={(e) => setSignInEmail(e.target.value)}
                placeholder="alex.rivera@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
              />
            </div>

            <div>
              <label htmlFor="si-pass" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                Password
              </label>
              <input
                id="si-pass"
                type="password"
                required
                value={signInPassword}
                onChange={(e) => setSignInPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Signing In…' : 'Sign In'}
            </button>
          </form>

          <div className="lg:col-span-6 rounded-xl border border-[#232A25] bg-[#101311] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
              Preview Role Access (Sample Data)
            </h2>
            <p className="text-sm text-[#9AA39D] leading-relaxed">
              Members only see their own private profile, membership plan, and invoices. Admins
              unlock the full roster, membership plan editor, payment ledger, and inquiries inbox.
            </p>
            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-lg border border-[#232A25] bg-[#0B0E0C] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#F5F7F5]">Alex Rivera · Member</p>
                  <p className="text-xs font-mono text-[#9AA39D]">
                    {SAMPLE_MEMBER_CREDENTIALS.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('member')}
                  className="px-4 py-2 text-xs font-semibold bg-[#F5F7F5] text-[#080A09] rounded-md hover:bg-[#39FF14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In as Member
                </button>
              </div>

              <div className="p-4 rounded-lg border border-[#232A25] bg-[#0B0E0C] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#F5F7F5]">Jordan Chen · Admin</p>
                  <p className="text-xs font-mono text-[#9AA39D]">
                    {SAMPLE_ADMIN_CREDENTIALS.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin')}
                  className="px-4 py-2 text-xs font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In as Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
