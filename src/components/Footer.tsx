import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#080A09] border-t border-[#232A25] text-[#9AA39D]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-2xl font-bold tracking-wide text-[#F5F7F5] hover:text-[#39FF14] transition-colors cursor-pointer"
            >
              GymAI Hub
            </button>
            <p className="text-sm leading-relaxed max-w-sm">
              Structured gym management and beginner coaching for first-time lifters, active
              members, and independent club owners.
            </p>
            <p className="text-xs text-[#7F8982] pt-1">
              Sample data workspace · No real customer records are stored.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-[#F5F7F5]">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#F5F7F5] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('assistant')}
                  className="hover:text-[#F5F7F5] transition-colors cursor-pointer"
                >
                  AI Gym Assistant
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('plans')}
                  className="hover:text-[#F5F7F5] transition-colors cursor-pointer"
                >
                  Membership Plans
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#F5F7F5] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-[#F5F7F5]">Portals</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="hover:text-[#F5F7F5] transition-colors cursor-pointer"
                >
                  Register / Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('member')}
                  className="hover:text-[#F5F7F5] transition-colors cursor-pointer"
                >
                  Member Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#F5F7F5] transition-colors cursor-pointer"
                >
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-[#F5F7F5]">Visit & Support</h3>
            <p className="text-sm leading-relaxed">
              420 Mercer Industrial Way, Suite 1B
              <br />
              Open Daily · 6:00 AM – 10:00 PM
            </p>
            <p className="text-sm font-mono tabular-nums text-[#C9D1CB]">
              (555) 010-2400
            </p>
            <p className="text-sm">hello@gymaihub.example</p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#1D231F] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#7F8982]">
          <span>© 2026 GymAI Hub. All records shown are demonstration samples.</span>
          <span>Safety Notice · Stop exercising and consult a clinician if you feel sharp pain.</span>
        </div>
      </div>
    </footer>
  );
}
