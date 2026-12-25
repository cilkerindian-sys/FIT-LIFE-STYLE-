import { useCallback, useEffect, useState } from 'react';
import type { AuthSession, BillingCycle, GymStore, PageRoute } from './types';
import { loadSession, loadStore, saveSession, saveStore } from './lib/storage';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { AssistantPage } from './components/AssistantPage';
import { PlansPage } from './components/PlansPage';
import { RegisterPage } from './components/RegisterPage';
import { MemberDashboard } from './components/MemberDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactPage } from './components/ContactPage';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'assistant',
  'plans',
  'register',
  'member',
  'admin',
  'contact',
];

function readRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => readRouteFromHash());
  const [store, setStore] = useState<GymStore | null>(null);
  const [session, setSession] = useState<AuthSession | null>(() => loadSession());
  const [authMode, setAuthMode] = useState<'register' | 'signin'>('register');
  const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>(undefined);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('monthly');
  const [assistantPrompt, setAssistantPrompt] = useState<string | null>(null);

  useEffect(() => {
    void loadStore().then((loaded) => setStore(loaded));
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(readRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback(
    (target: PageRoute, opts?: { mode?: 'signin' | 'register'; prompt?: string }) => {
      if (opts?.mode) setAuthMode(opts.mode);
      if (opts?.prompt) setAssistantPrompt(opts.prompt);
      setRoute(target);
      window.location.hash = target === 'home' ? '' : `#/${target}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleUpdateStore = useCallback((next: GymStore) => {
    setStore(next);
    saveStore(next);
  }, []);

  const handleSelectPlan = useCallback(
    (planId: string, cycle: BillingCycle = 'monthly') => {
      setSelectedPlanId(planId);
      setSelectedCycle(cycle);
      setAuthMode('register');
      handleNavigate('register');
    },
    [handleNavigate]
  );

  const handleAuthSuccess = useCallback(
    (nextSession: AuthSession, updatedStore?: GymStore) => {
      if (updatedStore) {
        setStore(updatedStore);
        saveStore(updatedStore);
      }
      setSession(nextSession);
      saveSession(nextSession);
      handleNavigate(nextSession.role === 'admin' ? 'admin' : 'member');
    },
    [handleNavigate]
  );

  const handleSignOut = useCallback(() => {
    setSession(null);
    saveSession(null);
    handleNavigate('home');
  }, [handleNavigate]);

  const handleConsumePrompt = useCallback(() => {
    setAssistantPrompt(null);
  }, []);

  if (!store) {
    return (
      <div className="min-h-screen bg-[#080A09] text-[#F5F7F5] flex items-center justify-center">
        <p className="font-display text-2xl tracking-wide text-[#9AA39D]">Loading GymAI Hub…</p>
      </div>
    );
  }

  const memberCount = store.members.filter((m) => m.role === 'member').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#080A09] text-[#F5F7F5]">
      <Navbar
        route={route}
        session={session}
        onNavigate={(r) => handleNavigate(r, r === 'register' ? { mode: 'register' } : undefined)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            plans={store.plans}
            memberCount={memberCount}
            onNavigate={handleNavigate}
            onSelectPlan={(planId) => handleSelectPlan(planId, 'monthly')}
          />
        )}

        {route === 'assistant' && (
          <AssistantPage
            initialPrompt={assistantPrompt}
            onConsumePrompt={handleConsumePrompt}
          />
        )}

        {route === 'plans' && (
          <PlansPage plans={store.plans} onSelectPlan={handleSelectPlan} />
        )}

        {route === 'register' && (
          <RegisterPage
            store={store}
            initialMode={authMode}
            initialPlanId={selectedPlanId}
            initialCycle={selectedCycle}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

        {route === 'member' && (
          <MemberDashboard
            store={store}
            session={session}
            onUpdateStore={handleUpdateStore}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'admin' && (
          <AdminDashboard
            store={store}
            session={session}
            onUpdateStore={handleUpdateStore}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'contact' && (
          <ContactPage store={store} onUpdateStore={handleUpdateStore} />
        )}
      </main>

      <Footer onNavigate={(r) => handleNavigate(r)} />
    </div>
  );
}
