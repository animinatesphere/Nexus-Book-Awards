import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Upload,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  Plus,
  Trash2,
  Mail,
  Loader2,
  Globe,
  Instagram,
  Facebook,
  Twitter,
  Music2,
  Youtube,
  Linkedin,
  AtSign,
  BookOpen,
  ShoppingBag,
  ChevronDown,
} from 'lucide-react';
import { api, uploadFile, formatMoney } from '../lib/api';
import { usePricing } from '../lib/pricing';
import {
  CORE_LITERARY_AWARDS,
  CATEGORY_GROUPS,
  DEADLINES,
  SITE_INFO,
} from '../data/nexusContent';
import PageHero from '../components/PageHero';
import { Reveal, Photo } from '../components/Motion';
import { IMAGES } from '../data/images';
import MedallionBadge from '../components/MedallionBadge';

// Social profile fields. The first five always show; the rest sit behind "More profiles".
// Authors can paste a full link (even one copied from the app) or just type @handle.
const SOCIAL_FIELDS = [
  { key: 'website', label: 'Website', icon: Globe, placeholder: 'https://yourwebsite.com' },
  { key: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'Paste link or @handle' },
  { key: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'Paste your page or profile link' },
  { key: 'x', label: 'Twitter / X', icon: Twitter, placeholder: 'Paste link or @handle' },
  { key: 'tiktok', label: 'TikTok', icon: Music2, placeholder: 'Paste link or @handle' },
  { key: 'youtube', label: 'YouTube', icon: Youtube, placeholder: 'Paste link or @channel', more: true },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'Paste your profile link', more: true },
  { key: 'threads', label: 'Threads', icon: AtSign, placeholder: 'Paste link or @handle', more: true },
  { key: 'goodreads', label: 'Goodreads', icon: BookOpen, placeholder: 'Paste your Goodreads author link', more: true },
  { key: 'amazonAuthor', label: 'Amazon Author Page', icon: ShoppingBag, placeholder: 'Paste your Amazon author link', more: true },
];
const EMPTY_SOCIALS = Object.fromEntries(SOCIAL_FIELDS.map((f) => [f.key, '']));

const SUBMITTER_OPTIONS = [
  ['author', 'I am the author'],
  ['agent', 'Literary agent'],
  ['publisher', 'Publisher'],
  ['publicist', 'Publicist'],
  ['family', 'Family member'],
  ['other', 'Someone else on the author’s behalf'],
];

const ALL_CATEGORY_OPTIONS = [
  ...CORE_LITERARY_AWARDS.map((c) => `Core Award: ${c.title}`),
  ...CATEGORY_GROUPS.flatMap((g) => g.items.map((i) => `${i.num}. ${i.title}`)),
];

export default function Enter() {
  const [searchParams] = useSearchParams();
  const preselected = searchParams.get('category') || '';

  const [selectedCategories, setSelectedCategories] = useState(
    preselected ? [preselected] : ['Novel of the Year']
  );
  const [categoryPicker, setCategoryPicker] = useState(ALL_CATEGORY_OPTIONS[0]);
  const [isAudiobook, setIsAudiobook] = useState(false);
  const [humanAuthoredConfirmed, setHumanAuthoredConfirmed] = useState(false);
  const [submitted, setSubmitted] = useState(null); // { reference, totalCents, categories } once saved
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState({ label: '', value: 0 });
  const [error, setError] = useState('');
  const [files, setFiles] = useState({ manuscript: null, cover: null, author_photo: null });
  const [socials, setSocials] = useState(EMPTY_SOCIALS);
  const [showMoreSocials, setShowMoreSocials] = useState(false);
  const [consentPublicPage, setConsentPublicPage] = useState(true);

  // Pricing: authors based in Nigeria pay in naira through Paystack (when the admin
  // has set a naira price); everyone else pays in US dollars.
  const pricing = usePricing();
  const [residence, setResidence] = useState(null); // 'NG' | 'INTL'; null until chosen or detected
  useEffect(() => {
    if (pricing.loaded && residence === null) setResidence(pricing.country === 'NG' ? 'NG' : 'INTL');
  }, [pricing.loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  const payInNaira = Boolean(pricing.ngn) && residence === 'NG';
  const currency = payInNaira ? 'NGN' : 'USD';
  const feeMinor = payInNaira ? pricing.ngn.perEntry : pricing.usd.perEntry;
  const money = (n) => formatMoney(n, currency);

  const [formData, setFormData] = useState({
    authorName: '',
    penName: '',
    submitterRelationship: 'author',
    submitterName: '',
    email: '',
    phone: '',
    bookTitle: '',
    subtitle: '',
    publisherType: 'Self-Published',
    copyrightYear: '2026',
    isbn: '',
    editionTarget: DEADLINES[0].edition,
    synopsis: '',
    authorBio: '',
    purchaseLinks: '',
    audiobookGiftCode: '',
    manuscriptFileName: '',
    coverFileName: '',
    authorPhotoName: '',
  });

  useEffect(() => {
    if (preselected && !selectedCategories.includes(preselected)) {
      setSelectedCategories([preselected]);
    }
  }, [preselected]);

  const addCategory = () => {
    if (categoryPicker && !selectedCategories.includes(categoryPicker)) {
      setSelectedCategories([...selectedCategories, categoryPicker]);
    }
  };

  const removeCategory = (cat) => {
    if (selectedCategories.length > 1) {
      setSelectedCategories(selectedCategories.filter((c) => c !== cat));
    }
  };

  const totalFee = money(selectedCategories.length * feeMinor);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const FILE_LIMITS_MB = { manuscript: 50, cover: 15, author_photo: 15 };
  const FILE_FIELD = { manuscript: 'manuscriptFileName', cover: 'coverFileName', author_photo: 'authorPhotoName' };

  const handleFileChange = (kind, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > FILE_LIMITS_MB[kind] * 1024 * 1024) {
      setError(`“${file.name}” is larger than ${FILE_LIMITS_MB[kind]} MB. Please choose a smaller file.`);
      e.target.value = '';
      return;
    }
    setError('');
    setFiles((prev) => ({ ...prev, [kind]: file }));
    setFormData((prev) => ({ ...prev, [FILE_FIELD[kind]]: file.name }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isAudiobook && !files.manuscript) return setError('Please choose your PDF or ePub book file.');
    if (!files.cover) return setError('Please upload your book cover image.');
    if (!files.author_photo) return setError('Please upload your author photo.');

    setSubmitting(true);
    try {
      // 1. Upload files one by one, showing progress.
      const toUpload = Object.entries(files).filter(([kind, f]) => f && !(isAudiobook && kind === 'manuscript'));
      const totalBytes = toUpload.reduce((n, [, f]) => n + f.size, 0) || 1;
      let doneBytes = 0;
      const uploaded = [];
      for (const [kind, file] of toUpload) {
        const label = { manuscript: 'book file', cover: 'cover image', author_photo: 'author photo' }[kind];
        const ref = await uploadFile(file, kind, (p) =>
          setProgress({ label: `Uploading ${label}…`, value: (doneBytes + p * file.size) / totalBytes })
        );
        doneBytes += file.size;
        uploaded.push(ref);
      }

      // 2. Save the entry. The server emails the author and the admin team.
      setProgress({ label: 'Saving your entry…', value: 1 });
      const result = await api('/submissions', {
        method: 'POST',
        body: {
          authorName: formData.authorName,
          penName: formData.penName,
          subtitle: formData.subtitle,
          submitterRelationship: formData.submitterRelationship,
          submitterName: formData.submitterRelationship === 'author' ? '' : formData.submitterName,
          email: formData.email,
          phone: formData.phone,
          bookTitle: formData.bookTitle,
          publisherType: formData.publisherType,
          copyrightYear: Number(formData.copyrightYear),
          isbn: formData.isbn,
          editionTarget: formData.editionTarget,
          categories: selectedCategories,
          synopsis: formData.synopsis,
          authorBio: formData.authorBio,
          purchaseLinks: formData.purchaseLinks,
          socials: Object.fromEntries(Object.entries(socials).filter(([, v]) => v.trim())),
          consentPublicPage,
          residence: payInNaira ? 'NG' : residence || 'INTL',
          isAudiobook,
          audiobookGiftCode: formData.audiobookGiftCode,
          humanAuthored: humanAuthoredConfirmed,
          files: uploaded,
        },
      });

      // 3. Off to the payment page (Paystack for naira, Flutterwave for dollars) if online payment is on,
      //    otherwise show the confirmation.
      if (result.paymentUrl) {
        window.location.assign(result.paymentUrl);
        return;
      }
      setSubmitted(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
      setProgress({ label: '', value: 0 });
    }
  };

  const resetForm = () => {
    setSubmitted(null);
    setFiles({ manuscript: null, cover: null, author_photo: null });
    setFormData((prev) => ({ ...prev, bookTitle: '', subtitle: '', isbn: '', synopsis: '', audiobookGiftCode: '', manuscriptFileName: '', coverFileName: '', authorPhotoName: '' }));
    setHumanAuthoredConfirmed(false);
  };

  return (
    <div>
      <PageHero
        crumb="Enter"
        eyebrow="Official online nomination portal"
        title="Enter the 2027 Nexus Book Awards"
        subtitle="Submit your book in one or more categories. Every entry gets a fair initial screening by our team, followed by review from our panel of judges."
        image={IMAGES.typewriter}
      />

      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {submitted ? (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl p-8 sm:p-12 border border-[#C59B27] shadow-xl text-center space-y-6">
            <div className="relative w-fit mx-auto">
              <MedallionBadge tier="Gold" size="md" />
              <span className="absolute -right-1 bottom-2 w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center ring-4 ring-white">
                <CheckCircle2 className="w-6 h-6" />
              </span>
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
              Entry {submitted?.reference}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D]">
              Thank You, {formData.authorName || 'Author'}!
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Your nomination for <strong className="text-[#0B1C2D]">“{formData.bookTitle}”</strong> across{' '}
              <strong>{submitted?.categories.length}</strong>{' '}
              {submitted?.categories.length === 1 ? 'category' : 'categories'} has been received. We’ve sent a
              confirmation to <strong>{formData.email}</strong>.
            </p>
            <div className="bg-[#FAF8F4] rounded-xl p-6 text-left border border-gray-200 space-y-2 text-sm">
              <p>
                <strong>Entry reference:</strong> {submitted?.reference}
              </p>
              <p>
                <strong>Selected Categories:</strong> {submitted?.categories.join(' • ')}
              </p>
              <p>
                <strong>Total:</strong> {submitted && formatMoney(submitted.totalCents, submitted.currency)} (payment pending; our team will be in touch if you haven’t paid yet)
              </p>
              <p>
                <strong>Target Publication Cycle:</strong> {formData.editionTarget}
              </p>
              <p>
                <strong>Confirmation Contact:</strong> {formData.email} (please whitelist{' '}
                <span className="text-[#9E7918] font-semibold">{SITE_INFO.email}</span>)
              </p>
              <p className="text-gray-600 pt-2">
                Our team processes entries manually within a few business days, followed by initial screening and a 3–4 week judging review period.
              </p>
            </div>
            <button
              onClick={resetForm}
              className="px-6 py-3 rounded bg-[#0B1C2D] text-[#E2BE53] font-bold text-xs uppercase tracking-wider"
            >
              Submit Another Book
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Form Column */}
            <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-8">
              {/* Step 1: Categories & Quarterly Edition */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D] border-b border-gray-100 pb-3">
                  1. Select Categories &amp; Magazine Issue
                </h2>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                    Target Quarterly Magazine Cycle
                  </label>
                  <select
                    name="editionTarget"
                    value={formData.editionTarget}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0B1C2D]"
                  >
                    {DEADLINES.map((d) => (
                      <option key={d.edition} value={d.edition}>
                        {d.edition} — Deadline: {d.deadline}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                    Add Award Categories ({money(feeMinor)} per category)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={categoryPicker}
                      onChange={(e) => setCategoryPicker(e.target.value)}
                      className="flex-1 px-4 py-3 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0B1C2D]"
                    >
                      {ALL_CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={addCategory}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-lg bg-[#0B1C2D] text-[#E2BE53] font-bold text-xs uppercase tracking-wider hover:bg-[#142B42]"
                    >
                      <Plus className="w-4 h-4" /> Add Category
                    </button>
                  </div>

                  {/* Selected Category Pills */}
                  <div className="mt-4 space-y-2">
                    {selectedCategories.map((cat) => (
                      <div
                        key={cat}
                        className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#C59B27]/40 text-sm"
                      >
                        <span className="font-medium text-[#0B1C2D]">{cat}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-[#9E7918]">{money(feeMinor)}</span>
                          {selectedCategories.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeCategory(cat)}
                              className="text-gray-400 hover:text-red-600"
                              aria-label="Remove category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Where are you based? Decides naira (Paystack) or dollars. */}
              {pricing.ngn && (
                <fieldset className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-4">
                  <legend className="sr-only">Where are you based?</legend>
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-[#0B1C2D]">Where are you based?</h2>
                    <p className="text-sm text-gray-600 mt-1">Authors based in Nigeria can pay in naira with Paystack.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { value: 'NG', title: 'Nigeria', note: `${formatMoney(pricing.ngn.perEntry, 'NGN')} per category · pay with Paystack (card, bank transfer, USSD)` },
                      { value: 'INTL', title: 'Outside Nigeria', note: `${formatMoney(pricing.usd.perEntry, 'USD')} per category · pay in US dollars${pricing.usd.online ? ' by card' : ''}` },
                    ].map((o) => (
                      <label
                        key={o.value}
                        className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                          residence === o.value ? 'border-[#C59B27] bg-[#FAF8F4]' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="residence"
                          value={o.value}
                          checked={residence === o.value}
                          onChange={() => setResidence(o.value)}
                          className="mt-1"
                        />
                        <span>
                          <span className="block font-semibold text-[#0B1C2D]">{o.title}</span>
                          <span className="block text-xs text-gray-600 mt-0.5">{o.note}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* Step 2: Author & Book Details */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D] border-b border-gray-100 pb-3">
                  2. Author &amp; Book Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="submitterRelationship" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Who is submitting this book? *
                    </label>
                    <select
                      id="submitterRelationship"
                      name="submitterRelationship"
                      value={formData.submitterRelationship}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0B1C2D]"
                    >
                      {SUBMITTER_OPTIONS.map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                  {formData.submitterRelationship !== 'author' && (
                    <div>
                      <label htmlFor="submitterName" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        id="submitterName"
                        type="text"
                        name="submitterName"
                        required
                        value={formData.submitterName}
                        onChange={handleChange}
                        placeholder="The person filling in this form"
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="authorName" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Author&apos;s Full Name *
                    </label>
                    <input
                      id="authorName"
                      type="text"
                      name="authorName"
                      required
                      value={formData.authorName}
                      onChange={handleChange}
                      placeholder="e.g., Amara Okafor"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="penName" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Pen Name <span className="normal-case tracking-normal font-normal text-gray-500">(optional)</span>
                    </label>
                    <input
                      id="penName"
                      type="text"
                      name="penName"
                      value={formData.penName}
                      onChange={handleChange}
                      placeholder="If the book is published under another name"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      {formData.submitterRelationship === 'author' ? 'Email Address *' : 'Your Email Address *'}
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                    <p className="text-[11px] text-gray-500 mt-1">We send the confirmation and all results to this address.</p>
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Contact Phone
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+234 800 000 0000"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="bookTitle" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Book Title *
                    </label>
                    <input
                      id="bookTitle"
                      type="text"
                      name="bookTitle"
                      required
                      value={formData.bookTitle}
                      onChange={handleChange}
                      placeholder="Enter exact published book title"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="subtitle" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Subtitle <span className="normal-case tracking-normal font-normal text-gray-500">(optional)</span>
                    </label>
                    <input
                      id="subtitle"
                      type="text"
                      name="subtitle"
                      value={formData.subtitle}
                      onChange={handleChange}
                      placeholder="e.g., A Memoir of Lagos"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="publisherType" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Publishing Path
                    </label>
                    <select
                      id="publisherType"
                      name="publisherType"
                      value={formData.publisherType}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0B1C2D]"
                    >
                      <option>Traditionally Published</option>
                      <option>Independently Published</option>
                      <option>Self-Published</option>
                      <option>Publisher Submitting on Behalf of Author</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="copyrightYear" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Copyright Year (2017–2027) *
                    </label>
                    <select
                      id="copyrightYear"
                      name="copyrightYear"
                      value={formData.copyrightYear}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0B1C2D]"
                    >
                      {Array.from({ length: 11 }, (_, i) => String(2027 - i)).map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      ISBN (Optional)
                    </label>
                    <input
                      type="text"
                      name="isbn"
                      value={formData.isbn}
                      onChange={handleChange}
                      placeholder="Not required"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="synopsis" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    About the Book *
                  </label>
                  <p id="synopsis-hint" className="text-xs text-gray-500 mb-2">
                    What is your book about? Share the story or main ideas, who it is for, and what makes it special. Judges read this, and it appears on your book page if your book is honoured.
                  </p>
                  <textarea
                    id="synopsis"
                    name="synopsis"
                    required
                    minLength={20}
                    maxLength={5000}
                    rows={7}
                    value={formData.synopsis}
                    onChange={handleChange}
                    aria-describedby="synopsis-hint synopsis-count"
                    placeholder="e.g. When the river floods for the first time in forty years, Ngozi returns home to bury her grandmother…"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm leading-relaxed focus:outline-none focus:border-[#0B1C2D]"
                  />
                  <p id="synopsis-count" className="text-[11px] text-gray-400 text-right mt-1">
                    {formData.synopsis.length.toLocaleString()} / 5,000 characters
                  </p>
                </div>

                <div>
                  <label htmlFor="authorBio" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    About the Author *
                  </label>
                  <p id="authorBio-hint" className="text-xs text-gray-500 mb-2">
                    Tell readers about the author: where they are from, their background, what inspires their writing, and any previous books or achievements. Written in the third person works best (“Ada is a novelist from Lagos…”).
                  </p>
                  <textarea
                    id="authorBio"
                    name="authorBio"
                    required
                    minLength={10}
                    maxLength={3000}
                    rows={5}
                    value={formData.authorBio}
                    onChange={handleChange}
                    aria-describedby="authorBio-hint authorBio-count"
                    placeholder="e.g. Ada Okafor is a Lagos-born novelist and former radio producer whose stories explore memory and family…"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm leading-relaxed focus:outline-none focus:border-[#0B1C2D]"
                  />
                  <p id="authorBio-count" className="text-[11px] text-gray-400 text-right mt-1">
                    {formData.authorBio.length.toLocaleString()} / 3,000 characters
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Book Purchase Links (Amazon, Retailers)
                  </label>
                  <input
                    type="text"
                    name="purchaseLinks"
                    value={formData.purchaseLinks}
                    onChange={handleChange}
                    placeholder="https://amazon.com/… (separate several links with a space)"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                  />
                </div>

                <fieldset className="space-y-3">
                  <legend className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Author Website &amp; Social Media <span className="normal-case tracking-normal font-normal text-gray-500">(optional)</span>
                  </legend>
                  <p className="text-xs text-gray-500 -mt-1">
                    Paste the link straight from the app, or just type your @handle. These appear on your author page if your book is honoured.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SOCIAL_FIELDS.filter((f) => !f.more || showMoreSocials).map(({ key, label, icon: Icon, placeholder }) => (
                      <label key={key} className="block">
                        <span className="sr-only">{label}</span>
                        <span className="flex items-center rounded-lg border border-gray-300 focus-within:border-[#0B1C2D] bg-white overflow-hidden">
                          <span className="flex items-center gap-1.5 pl-3 pr-2 text-xs font-semibold text-[#0B1C2D] whitespace-nowrap min-w-[7.5rem]">
                            <Icon className="w-4 h-4 text-[#9E7918]" aria-hidden="true" /> {label}
                          </span>
                          <input
                            type="text"
                            inputMode="url"
                            autoComplete="off"
                            value={socials[key]}
                            onChange={(e) => setSocials((prev) => ({ ...prev, [key]: e.target.value }))}
                            placeholder={placeholder}
                            maxLength={300}
                            className="flex-1 min-w-0 px-3 py-2.5 text-sm focus:outline-none border-l border-gray-200"
                          />
                        </span>
                      </label>
                    ))}
                  </div>
                  {!showMoreSocials && (
                    <button
                      type="button"
                      onClick={() => setShowMoreSocials(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7918] hover:underline"
                    >
                      <ChevronDown className="w-3.5 h-3.5" /> More profiles (YouTube, LinkedIn, Threads, Goodreads, Amazon)
                    </button>
                  )}
                </fieldset>

                <label className="flex items-start gap-3 p-4 rounded-xl bg-[#FAF8F4] border border-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentPublicPage}
                    onChange={(e) => setConsentPublicPage(e.target.checked)}
                    className="mt-1 rounded border-gray-300"
                  />
                  <span className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    <strong className="text-[#0B1C2D]">Feature my book if it wins.</strong> If my book is awarded, Nexus Book Awards may publish a book page and author page showing my cover, synopsis, biography, author photo, purchase links and the social profiles above. My email and phone number are never shown.
                  </span>
                </label>
              </div>

              {/* Step 3: Files & Artwork Uploads */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D]">
                    3. Digital Files &amp; High-Definition Artwork
                  </h2>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1C2D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAudiobook}
                      onChange={(e) => setIsAudiobook(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    Entering an Audiobook Category?
                  </label>
                </div>

                {isAudiobook ? (
                  <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#C59B27]/40 space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0B1C2D]">
                      Audiobook Platform Gift Code *
                    </label>
                    <input
                      type="text"
                      name="audiobookGiftCode"
                      required={isAudiobook}
                      value={formData.audiobookGiftCode}
                      onChange={handleChange}
                      placeholder="Enter Audible / Spotify / platform gift code (audio files are not accepted)"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm bg-white"
                    />
                    <p className="text-xs text-gray-600">
                      Audio files will not be accepted. eBooks (PDF/ePub) are also eligible in Audiobook categories.
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Digital Book File (PDF or ePub Only) *
                    </label>
                    <label className="flex items-center justify-between px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 hover:border-[#0B1C2D] cursor-pointer bg-[#FAF8F4]">
                      <span className="text-sm text-gray-700">
                        {formData.manuscriptFileName || 'Choose .pdf or .epub file (max 50 MB)…'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0B1C2D] text-white text-xs font-semibold">
                        <Upload className="w-3.5 h-3.5" /> Browse
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.epub"
                        onChange={(e) => handleFileChange('manuscript', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      High-Definition Book Cover Image *
                    </label>
                    <label className="flex items-center justify-between px-4 py-3 rounded-lg border border-dashed border-gray-300 hover:border-[#0B1C2D] cursor-pointer bg-[#FAF8F4]">
                      <span className="text-xs text-gray-700 truncate">
                        {formData.coverFileName || 'Upload HD Book Cover (JPG/PNG)'}
                      </span>
                      <Upload className="w-4 h-4 text-[#0B1C2D] shrink-0" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/tiff"
                        onChange={(e) => handleFileChange('cover', e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      High-Definition Author Portrait *
                    </label>
                    <label className="flex items-center justify-between px-4 py-3 rounded-lg border border-dashed border-gray-300 hover:border-[#0B1C2D] cursor-pointer bg-[#FAF8F4]">
                      <span className="text-xs text-gray-700 truncate">
                        {formData.authorPhotoName || 'Upload HD Author Photo (JPG/PNG)'}
                      </span>
                      <Upload className="w-4 h-4 text-[#0B1C2D] shrink-0" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/tiff"
                        onChange={(e) => handleFileChange('author_photo', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Human Authorship Attestation */}
                <label className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={humanAuthoredConfirmed}
                    onChange={(e) => setHumanAuthoredConfirmed(e.target.checked)}
                    className="mt-1 rounded border-amber-400"
                  />
                  <span className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    <strong>Human Creativity Declaration:</strong> I confirm this book is written in English, holds a 2017–2027 copyright, and is <strong>not AI-written</strong> (generative AI writing is prohibited by Nexus Book Awards).
                  </span>
                </label>

                {error && (
                  <div role="alert" className="flex items-start gap-2 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                    <AlertCircle className="w-5 h-5 shrink-0" /> <span>{error}</span>
                  </div>
                )}

                {submitting && (
                  <div className="space-y-2" aria-live="polite">
                    <div className="flex justify-between text-xs font-semibold text-[#0B1C2D]">
                      <span>{progress.label || 'Preparing…'}</span>
                      <span>{Math.round(progress.value * 100)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C59B27] to-[#E2BE53] transition-[width] duration-300"
                        style={{ width: `${Math.max(4, progress.value * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-lg bg-[#C59B27] hover:bg-[#9E7918] text-[#0B1C2D] hover:text-white font-bold uppercase tracking-wider text-sm transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CreditCard className="w-5 h-5" />}
                  {submitting ? 'Submitting your entry…' : `Submit Entry & Pay ${totalFee}${payInNaira ? ' with Paystack' : pricing.usd.online ? ' by Card' : ''}`}
                </button>
              </div>
            </form>

            {/* Right Sticky Summary Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="relative bg-[#0B1C2D] text-white rounded-2xl p-7 pt-16 mt-12 shadow-xl border border-[#C59B27]/40 space-y-5">
                <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                  <MedallionBadge tier="Gold" size="sm" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#E2BE53] text-center">
                  Nomination Summary
                </h3>

                <div className="space-y-2 text-sm border-y border-white/10 py-4">
                  <div className="flex justify-between">
                    <span className="text-white/75">Processing Fee per Entry</span>
                    <span className="font-semibold">{money(feeMinor)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/75">Categories Selected</span>
                    <span className="font-semibold">{selectedCategories.length}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#E2BE53] pt-2">
                    <span>Total Due</span>
                    <span>{totalFee}</span>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-white/80">
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                    <span>
                      <strong>Full Refund Guarantee:</strong> If your book does not pass initial screening standards, your processing fee is refunded in full.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                    <span>
                      <strong>3–4 Week Review:</strong> Includes ratings summary report &amp; 3 judge comments.
                    </span>
                  </p>
                </div>
              </div>

              {/* Manual Submission Help Card */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-[#0B1C2D] font-bold text-sm">
                  <AlertCircle className="w-4 h-4 text-[#9E7918]" /> Need Manual Submission?
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Having trouble with file upload or payment? Complete a transfer via Western Union or your preferred payment option and email your <strong>PDF, payment receipt, and MTCN</strong> to:
                </p>
                <a
                  href={`mailto:${SITE_INFO.email}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E7918] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" /> {SITE_INFO.email}
                </a>
                <p className="text-[11px] text-gray-500">
                  Subject line: <em>Book Title &amp; Author Name</em>
                </p>
              </div>
            </aside>
          </div>
        )}
      </Reveal>
    </div>
  );
}
