import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AuthSession, PageRoute } from '../types';

interface NavbarProps {
  route: PageRoute;
  session: AuthSession | null;
  onNavigate: (route: PageRoute) => void;
  onSignOut: () => void;
}

export function Navbar({ route, session, onNavigate, onSignOut }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardRoute: PageRoute = session?.role === 'admin' ? 'admin' : 'member';
  const navItems: Array<{ label: string; target: PageRoute }> = [
    { label: 'Home', target: 'home' },
    { label: 'AI Assistant', target: 'assistant' },
    { label: 'Plans', target: 'plans' },
    { label: 'Dashboard', target: dashboardRoute },
    { label: 'Contact', target: 'contact' },
  ];

  const isNavActive = (target: PageRoute) => {
    if (target === dashboardRoute && (route === 'member' || route === 'admin')) return true;
    return route === target;
  };

  const handleSelect = (target: PageRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#080A09]/95 backdrop-blur-md border-b border-[#232A25]">
      <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-2xl font-bold tracking-wide text-[#F5F7F5] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#39FF14] transition-colors"
        >
          GymAI Hub
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const active = isNavActive(item.target);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelect(item.target)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#F5F7F5]'
                    : 'text-[#9AA39D] hover:text-[#F5F7F5]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#39FF14]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {session ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onSignOut();
              }}
              className="px-4 py-2 text-sm font-semibold text-[#F5F7F5] border border-[#323B35] rounded-md hover:border-[#39FF14] hover:text-[#39FF14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSelect('register')}
              className="px-5 py-2 text-sm font-semibold text-[#080A09] bg-[#39FF14] rounded-md hover:bg-[#53FF33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Join Now
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#F5F7F5] hover:text-[#39FF14] transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0C0F0D] border-b border-[#232A25] px-4 pt-3 pb-5 shadow-2xl">
          <nav aria-label="Mobile" className="flex flex-col divide-y divide-[#1D231F]">
            {[
              { label: 'Home', target: 'home' as PageRoute },
              { label: 'AI Gym Assistant', target: 'assistant' as PageRoute },
              { label: 'Membership Plans', target: 'plans' as PageRoute },
              { label: 'Member Registration', target: 'register' as PageRoute },
              { label: 'Member Dashboard', target: 'member' as PageRoute },
              { label: 'Admin Dashboard', target: 'admin' as PageRoute },
              { label: 'Contact Us', target: 'contact' as PageRoute },
            ].map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleSelect(item.target)}
                className={`py-3 text-left text-base font-medium transition-colors cursor-pointer ${
                  route === item.target
                    ? 'text-[#39FF14]'
                    : 'text-[#F5F7F5] hover:text-[#39FF14]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#232A25]">
            {session ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOut();
                }}
                className="w-full py-3 text-sm font-semibold text-[#F5F7F5] border border-[#323B35] rounded-md hover:border-[#39FF14] transition-colors cursor-pointer"
              >
                Sign Out ({session.fullName})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSelect('register')}
                className="w-full py-3 text-sm font-semibold text-[#080A09] bg-[#39FF14] rounded-md hover:bg-[#53FF33] transition-colors cursor-pointer"
              >
                Join GymAI Hub
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
