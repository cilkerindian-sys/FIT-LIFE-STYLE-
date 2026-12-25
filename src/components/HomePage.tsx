import { ArrowRight } from 'lucide-react';
import { ASSETS, type MembershipPlan, type PageRoute } from '../types';
import { formatCurrency } from '../lib/storage';
import { ImageWithFallback } from './ImageWithFallback';

interface HomePageProps {
  plans: MembershipPlan[];
  memberCount: number;
  onNavigate: (route: PageRoute) => void;
  onSelectPlan: (planId: string) => void;
}

export function HomePage({ plans, memberCount, onNavigate, onSelectPlan }: HomePageProps) {
  const activePlans = plans.filter((p) => p.status === 'active');

  return (
    <div className="bg-[#080A09] text-[#F5F7F5]">
      {/* Hero Split */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-8">
            <p className="text-xs font-medium tracking-wider text-[#9AA39D] mb-4">
              Beginner Strength Club · Owner Operations Console
            </p>
            <h1 className="font-display text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.98] font-bold tracking-tight text-[#F5F7F5] mb-6">
              Train With Clarity.
              <br />
              Run Every Floor Smoothly.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#B2BBB5] max-w-xl mb-8">
              GymAI Hub pairs safe, plain-language AI exercise guidance for first-time members
              with private membership dashboards and straightforward billing controls for gym
              owners.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('plans')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#080A09] bg-[#39FF14] rounded-md hover:bg-[#53FF33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Membership Plans
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="py-2 text-sm font-medium text-[#F5F7F5] border-b border-[#39FF14] hover:text-[#39FF14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ask the AI Gym Assistant
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] rounded-xl overflow-hidden border border-[#232A25] bg-[#101311]">
            <ImageWithFallback
              src={ASSETS.heroFloor}
              alt="GymAI Hub main strength floor with matte black squat racks and linear lighting"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Quantified Proof Strip directly below hero */}
        <div className="mt-12 pt-8 border-t border-[#232A25] grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F5F7F5] tabular-nums">
              {memberCount}
            </p>
            <p className="text-xs sm:text-sm text-[#9AA39D] mt-1">
              Sample accounts in local roster
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#39FF14] tabular-nums">
              24 / 7
            </p>
            <p className="text-xs sm:text-sm text-[#9AA39D] mt-1">
              AI beginner form & warm-up Q&amp;A
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F5F7F5] tabular-nums">
              {activePlans.length}
            </p>
            <p className="text-xs sm:text-sm text-[#9AA39D] mt-1">
              Flexible monthly &amp; annual plans
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F5F7F5] tabular-nums">
              2 Roles
            </p>
            <p className="text-xs sm:text-sm text-[#9AA39D] mt-1">
              Isolated Member &amp; Admin views
            </p>
          </div>
        </div>
      </section>

      {/* Asymmetric Feature Bento — Beginners & Owners */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 border-t border-[#1D231F]">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#9AA39D] mb-2">How GymAI Hub Works</p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F7F5]">
            Built for first-day lifters and hands-on club owners
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Primary wide card */}
          <div className="lg:col-span-7 rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden flex flex-col">
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#232A25]">
              <ImageWithFallback
                src={ASSETS.coachingForm}
                alt="Trainer coaching a beginner on dumbbell goblet squat posture"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5] mb-3">
                  01. Safe Beginner Guidance Anytime
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#A4ADA7]">
                  Unsure how to set a bench angle, pick starting weights, or structure a 30-minute
                  first workout? The AI Gym Assistant explains form cues, breathing, warm-ups, and
                  when to stop and check in with a coach.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="self-start inline-flex items-center gap-2 text-sm font-semibold text-[#39FF14] hover:text-[#53FF33] transition-colors cursor-pointer"
              >
                Open AI Gym Assistant
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Crisp stark white contrast card (black, white & neon green identity) */}
          <div className="lg:col-span-5 rounded-xl bg-[#F5F7F5] text-[#080A09] p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#4A544E]">
                Role-Separated Dashboards
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[#080A09]">
                02. Private Member Space. Clear Admin Control.
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#2F3732]">
                Members only see their own plan, check-in count, renewal date, and invoices.
                Authorized administrators manage the roster, adjust pricing plans, record
                payments, and resolve contact inquiries from one table-driven console.
              </p>
            </div>

            <div className="pt-6 border-t border-[#D7DDD9] space-y-3">
              <button
                type="button"
                onClick={() => onNavigate('member')}
                className="w-full py-3 px-4 text-sm font-semibold bg-[#080A09] text-[#F5F7F5] rounded-md hover:bg-[#1E2420] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Open Member Dashboard</span>
                <ArrowRight className="w-4 h-4 text-[#39FF14]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="w-full py-3 px-4 text-sm font-semibold border border-[#080A09] text-[#080A09] rounded-md hover:bg-[#080A09] hover:text-[#F5F7F5] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Open Admin Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Secondary facility duo */}
          <div className="lg:col-span-6 rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-5 min-h-[200px]">
              <ImageWithFallback
                src={ASSETS.cardioZone}
                alt="Conditioning turf lane with battle ropes, kettlebells, and curved treadmills"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-center">
              <h3 className="font-display text-2xl font-bold text-[#F5F7F5] mb-2">
                03. Conditioning &amp; Turf Floor
              </h3>
              <p className="text-sm leading-relaxed text-[#9AA39D]">
                Low-intimidation cardio rows, kettlebell bays, and clearly marked turf lanes make
                moving between warm-up and strength sets effortless.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-[#232A25] bg-[#101311] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-5 min-h-[200px]">
              <ImageWithFallback
                src={ASSETS.recoveryStudio}
                alt="Dark-stone stretching and recovery studio with mats and foam rollers"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-center">
              <h3 className="font-display text-2xl font-bold text-[#F5F7F5] mb-2">
                04. Mobility &amp; Recovery Lounge
              </h3>
              <p className="text-sm leading-relaxed text-[#9AA39D]">
                Dedicated mat lanes, cork blocks, and foam rollers give beginners a quiet space to
                cool down and stay consistent without soreness derailments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Plans Preview Band */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-t border-[#1D231F]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[#9AA39D] mb-2">Simple Monthly Pricing</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F7F5]">
              Choose a starting pace
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('plans')}
            className="self-start sm:self-auto inline-flex items-center gap-2 text-sm font-medium text-[#F5F7F5] border-b border-[#323B35] hover:border-[#39FF14] hover:text-[#39FF14] pb-1 transition-colors cursor-pointer"
          >
            Compare all plan limits
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activePlans.slice(0, 3).map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6 border ${
                plan.featured
                  ? 'border-[#39FF14] bg-[#121813]'
                  : 'border-[#232A25] bg-[#101311]'
              }`}
            >
              <div>
                <p className="text-xs text-[#9AA39D] mb-2">
                  {plan.featured ? 'Most popular · ' : ''}
                  {plan.audience}
                </p>
                <h3 className="font-display text-3xl font-bold text-[#F5F7F5]">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-semibold text-[#F5F7F5] tabular-nums">
                    {formatCurrency(plan.monthlyPrice)}
                  </span>
                  <span className="text-sm text-[#9AA39D]">/ month</span>
                </div>
                <p className="text-xs text-[#9AA39D] mt-2 font-mono tabular-nums">
                  {plan.gymAccess} · {plan.aiGuidance}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectPlan(plan.id)}
                className={`w-full py-2.5 px-4 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                  plan.featured
                    ? 'bg-[#39FF14] text-[#080A09] hover:bg-[#53FF33]'
                    : 'bg-[#1A201C] text-[#F5F7F5] border border-[#323B35] hover:border-[#39FF14] hover:text-[#39FF14]'
                }`}
              >
                Register with {plan.name}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
