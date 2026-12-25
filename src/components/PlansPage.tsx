import { useState } from 'react';
import { Check } from 'lucide-react';
import type { BillingCycle, MembershipPlan } from '../types';
import { formatCurrency } from '../lib/storage';

interface PlansPageProps {
  plans: MembershipPlan[];
  onSelectPlan: (planId: string, cycle: BillingCycle) => void;
}

export function PlansPage({ plans, onSelectPlan }: PlansPageProps) {
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const activePlans = plans.filter((p) => p.status === 'active');

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Header + Billing Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#9AA39D] mb-2">Membership Plans</p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#F5F7F5]">
            Clear pricing. No hidden fees.
          </h1>
          <p className="text-sm sm:text-base text-[#A4ADA7] mt-3">
            Start on a beginner-friendly schedule and change or pause your plan anytime from your
            Member Dashboard. All prices shown are sample rates in USD.
          </p>
        </div>

        {/* Interactive segmented control (allowed functional buttons) */}
        <div
          role="group"
          aria-label="Billing cycle"
          className="inline-flex items-center p-1 bg-[#121613] border border-[#232A25] rounded-lg self-start"
        >
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              cycle === 'monthly'
                ? 'bg-[#F5F7F5] text-[#080A09]'
                : 'text-[#9AA39D] hover:text-[#F5F7F5]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle('annual')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              cycle === 'annual'
                ? 'bg-[#39FF14] text-[#080A09]'
                : 'text-[#9AA39D] hover:text-[#F5F7F5]'
            }`}
          >
            Annual (2 mo free)
          </button>
        </div>
      </div>

      {/* Plan Cards */}
      {activePlans.length === 0 ? (
        <div className="rounded-xl border border-[#232A25] bg-[#101311] p-10 text-center text-[#9AA39D]">
          No active membership plans are published right now. An administrator can enable plans in
          the Admin Dashboard.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {activePlans.map((plan) => {
            const displayPrice = cycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            const monthlyEquivalent = Math.round(plan.annualPrice / 12);
            return (
              <div
                key={plan.id}
                className={`rounded-xl p-7 flex flex-col justify-between gap-8 border ${
                  plan.featured
                    ? 'bg-[#F5F7F5] text-[#080A09] border-[#F5F7F5]'
                    : 'bg-[#101311] text-[#F5F7F5] border-[#232A25]'
                }`}
              >
                <div>
                  <p
                    className={`text-xs font-medium mb-2 ${
                      plan.featured ? 'text-[#444E48]' : 'text-[#9AA39D]'
                    }`}
                  >
                    {plan.featured ? 'Recommended · ' : ''}
                    {plan.audience}
                  </p>
                  <h2 className="font-display text-4xl font-bold tracking-tight">{plan.name}</h2>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-mono text-4xl font-semibold tabular-nums">
                      {formatCurrency(displayPrice)}
                    </span>
                    <span
                      className={`text-sm ${plan.featured ? 'text-[#444E48]' : 'text-[#9AA39D]'}`}
                    >
                      / {cycle === 'annual' ? 'year' : 'month'}
                    </span>
                  </div>
                  <p
                    className={`text-xs font-mono tabular-nums mt-1.5 ${
                      plan.featured ? 'text-[#444E48]' : 'text-[#9AA39D]'
                    }`}
                  >
                    {cycle === 'annual'
                      ? `Equivalent to ${formatCurrency(monthlyEquivalent)} / month`
                      : `Or ${formatCurrency(plan.annualPrice)} / year`}
                  </p>

                  <ul
                    className={`mt-7 pt-6 border-t space-y-3 text-sm leading-relaxed ${
                      plan.featured
                        ? 'border-[#D4DBD6] text-[#1C231F]'
                        : 'border-[#232A25] text-[#C6CEC8]'
                    }`}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            plan.featured ? 'text-[#137A00]' : 'text-[#39FF14]'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.id, cycle)}
                  className={`w-full py-3 px-4 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                    plan.featured
                      ? 'bg-[#080A09] text-[#F5F7F5] hover:bg-[#1E2420]'
                      : 'bg-[#39FF14] text-[#080A09] hover:bg-[#53FF33]'
                  }`}
                >
                  Choose {plan.name}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Comparison Matrix */}
      {activePlans.length > 0 && (
        <section className="rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden">
          <div className="px-6 py-5 border-b border-[#232A25]">
            <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
              Side-by-side plan limits
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[#232A25] text-[#9AA39D]">
                  <th className="py-3.5 px-6 font-medium">Benefit</th>
                  {activePlans.map((plan) => (
                    <th key={plan.id} className="py-3.5 px-6 font-semibold text-[#F5F7F5]">
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D231F] text-[#C6CEC8]">
                <tr className="hover:bg-[#151A16]">
                  <td className="py-3.5 px-6 text-[#9AA39D]">Gym Access Hours</td>
                  {activePlans.map((plan) => (
                    <td key={plan.id} className="py-3.5 px-6 tabular-nums">
                      {plan.gymAccess}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-[#151A16]">
                  <td className="py-3.5 px-6 text-[#9AA39D]">AI Gym Assistant</td>
                  {activePlans.map((plan) => (
                    <td key={plan.id} className="py-3.5 px-6">
                      {plan.aiGuidance}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-[#151A16]">
                  <td className="py-3.5 px-6 text-[#9AA39D]">Coach Check-Ins</td>
                  {activePlans.map((plan) => (
                    <td key={plan.id} className="py-3.5 px-6">
                      {plan.coachingSessions}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-[#151A16]">
                  <td className="py-3.5 px-6 text-[#9AA39D]">Guest Passes</td>
                  {activePlans.map((plan) => (
                    <td key={plan.id} className="py-3.5 px-6 tabular-nums">
                      {plan.guestPasses}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-[#151A16]">
                  <td className="py-3.5 px-6 text-[#9AA39D]">Pause / Freeze Allowance</td>
                  {activePlans.map((plan) => (
                    <td key={plan.id} className="py-3.5 px-6 tabular-nums">
                      {plan.freezePolicy}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
