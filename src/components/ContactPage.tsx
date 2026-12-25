import { useState, type FormEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import type { GymStore } from '../types';
import { addInquiry } from '../lib/storage';

interface ContactPageProps {
  store: GymStore;
  onUpdateStore: (store: GymStore) => void;
}

const FAQS = [
  {
    q: 'I have never lifted weights before. Where should I start?',
    a: 'Start with a 20-minute floor orientation included on every plan, or ask the AI Gym Assistant for a beginner full-body machine and dumbbell outline using light controlled weights.',
  },
  {
    q: 'How is member privacy handled?',
    a: 'Member accounts only display their own membership details, visit history, and invoices. Only authorized Admin accounts can manage the full roster, plans, and payment records.',
  },
  {
    q: 'Can I pause my membership while traveling?',
    a: 'Yes. Starter allows up to 30 freeze days per year, Momentum allows 60 days, and All-Access Pro allows 90 days. Reach out via this form or speak with the front desk.',
  },
  {
    q: 'Are the prices and member profiles real?',
    a: 'No. GymAI Hub currently uses sample demonstration data stored locally in your browser so you can safely test both Member and Admin workflows.',
  },
];

export function ContactPage({ store, onUpdateStore }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Beginner Orientation');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a brief message (at least 10 characters).');
      return;
    }

    const updated = addInquiry(store, { name, email, topic, message });
    onUpdateStore(updated);
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-medium text-[#9AA39D] mb-2">Contact Us · Support</p>
        <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#F5F7F5]">
          Questions about getting started?
        </h1>
        <p className="text-sm sm:text-base text-[#A4ADA7] mt-3">
          Send a note to our front-desk team regarding beginner orientations, billing questions,
          or club tours. Inquiries appear immediately inside the Admin Dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-7 rounded-xl border border-[#232A25] bg-[#101311] p-6 sm:p-8">
          {submitted ? (
            <div className="space-y-4 py-6">
              <h2 className="font-display text-3xl font-bold text-[#39FF14]">
                Message received
              </h2>
              <p className="text-sm text-[#C6CEC8] max-w-md leading-relaxed">
                Thank you for contacting GymAI Hub. Your sample inquiry has been saved and is now
                visible to authorized administrators in the Admin Dashboard.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 text-sm font-semibold bg-[#F5F7F5] text-[#080A09] rounded-md hover:bg-[#39FF14] transition-colors cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-[#DC2626]/60 bg-[#2A1111] px-4 py-2.5 text-sm text-[#FCA5A5]"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="c-name" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                    Your name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Patel"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                    Email address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-topic" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Topic
                </label>
                <select
                  id="c-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] focus:border-[#39FF14]"
                >
                  <option value="Beginner Orientation">Beginner Orientation</option>
                  <option value="Membership Plans">Membership Plans</option>
                  <option value="Membership Freeze">Membership Freeze</option>
                  <option value="Billing & Payments">Billing &amp; Payments</option>
                  <option value="Owner Inquiry">Owner Inquiry</option>
                </select>
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-sm font-medium text-[#D6DDD8] mb-1.5">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our team help?"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14] resize-y"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 text-sm font-semibold bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        {/* Contact Details + FAQs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl bg-[#F5F7F5] text-[#080A09] p-6 sm:p-7 space-y-4">
            <h2 className="font-display text-2xl font-bold">Club Desk &amp; Hours</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-[#4A544E] text-xs font-medium">Address (Sample)</dt>
                <dd className="font-medium mt-0.5">420 Mercer Industrial Way, Suite 1B</dd>
              </div>
              <div>
                <dt className="text-[#4A544E] text-xs font-medium">Staffed Hours</dt>
                <dd className="font-medium mt-0.5 font-mono tabular-nums">
                  Mon–Sun · 6:00 AM – 10:00 PM
                </dd>
              </div>
              <div>
                <dt className="text-[#4A544E] text-xs font-medium">Phone &amp; Support Email</dt>
                <dd className="font-medium mt-0.5 font-mono tabular-nums">
                  (555) 010-2400 · hello@gymaihub.example
                </dd>
              </div>
              <div>
                <dt className="text-[#4A544E] text-xs font-medium">Safety Reminder</dt>
                <dd className="text-[#2D3530] mt-0.5">
                  For medical emergencies inside the facility, contact emergency services directly
                  or press any red wall alert button.
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#232A25] bg-[#101311] divide-y divide-[#1D231F]">
            <div className="px-6 py-4">
              <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">Quick Answers</h2>
            </div>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#141916] transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-medium text-[#F5F7F5]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#9AA39D] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#39FF14]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-sm text-[#A4ADA7] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
