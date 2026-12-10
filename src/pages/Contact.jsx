import React, { useState } from 'react';
import { Mail, CheckCircle2, Clock, HelpCircle, Send, Instagram, Facebook } from 'lucide-react';
import { SITE_INFO } from '../data/nexusContent';
import { api } from '../lib/api';
import PageHero from '../components/PageHero';
import { Reveal, Photo } from '../components/Motion';
import { IMAGES } from '../data/images';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await api('/contact', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHero
        crumb="Contact"
        eyebrow="Author & publisher support"
        title="We'd love to hear from you"
        subtitle="Questions about category selection, manual submissions, online payments, or Alákọ̀wé Magazine & Book Show features? Our team is here to help."
        image={IMAGES.writingDesk}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Info Cards */}
          <Reveal variant="left" className="lg:col-span-5 space-y-6">
            <div className="relative h-52 rounded-2xl overflow-hidden shadow-md">
              <Photo src={IMAGES.typewriter} alt="Typewriter" className="w-full h-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1C2D]/80 to-transparent" />
              <p className="absolute left-6 bottom-5 font-serif text-2xl font-bold text-white">Replies within a few business days</p>
            </div>
            <div className="bg-white lift rounded-2xl p-7 border border-gray-200 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#0B1C2D]">
                Official Submissions Desk
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Add our official address to your contacts to receive entry confirmations, judging progress, and final decision summary reports:
              </p>
              <a
                href={`mailto:${SITE_INFO.email}`}
                className="inline-block font-bold text-[#9E7918] hover:underline text-base"
              >
                {SITE_INFO.email}
              </a>
              <a
                href={SITE_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-semibold text-[#0B1C2D] hover:text-[#9E7918]"
              >
                <Instagram className="w-4 h-4" /> Follow @nexusbookawards on Instagram
              </a>
              <a
                href={SITE_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-semibold text-[#0B1C2D] hover:text-[#9E7918]"
              >
                <Facebook className="w-4 h-4" /> Like Nexus Book Awards on Facebook
              </a>
            </div>

            <div className="bg-white lift rounded-2xl p-7 border border-gray-200 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#0B1C2D]">
                Manual Check-In &amp; Review Timing
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Our team processes entries manually within a few business days. Full judging evaluations take <strong>3 to 4 weeks</strong>.
              </p>
            </div>

            <div className="bg-[#F1ECE1] rounded-2xl p-7 border border-[#C59B27]/40 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#0B1C2D]">
                <HelpCircle className="w-4 h-4 text-[#9E7918]" /> Manual Payment / Upload Support
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">
                If you experienced an issue uploading your PDF/ePub or completing online checkout, send your PDF, payment receipt, and Western Union MTCN to <strong>{SITE_INFO.email}</strong> with your <em>Book Title and Name</em> in the subject line.
              </p>
            </div>
          </Reveal>

          {/* Right Contact Form */}
          <Reveal variant="right" className="lg:col-span-7 bg-white rounded-2xl p-8 sm:p-10 border border-gray-200 shadow-xl self-start">
            {sent ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto animate-float" />
                <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">Message Sent</h2>
                <p className="text-gray-600 max-w-md mx-auto text-sm">
                  Thank you for contacting Nexus Book Awards. Our editorial and submissions team will respond shortly.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="px-6 py-2.5 rounded bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">Send an Inquiry</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#C59B27] focus:ring-4 focus:ring-[#C59B27]/15 transition-shadow"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#C59B27] focus:ring-4 focus:ring-[#C59B27]/15 transition-shadow"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Subject (Include Book Title if Applicable) *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    required
                    placeholder="e.g., Category Question / Manual Submission Receipt"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#C59B27] focus:ring-4 focus:ring-[#C59B27]/15 transition-shadow"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#C59B27] focus:ring-4 focus:ring-[#C59B27]/15 transition-shadow"
                  />
                </div>

                {/* Honeypot: hidden from people, bots fill it in */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                {error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded bg-[#C59B27] hover:bg-[#9E7918] text-[#0B1C2D] hover:text-white font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <Send className="w-4 h-4" /> {sending ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </div>
  );
}
