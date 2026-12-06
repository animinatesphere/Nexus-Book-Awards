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
} from 'lucide-react';
import {
  CORE_LITERARY_AWARDS,
  CATEGORY_GROUPS,
  DEADLINES,
  SITE_INFO,
} from '../data/nexusContent';
import PageHero from '../components/PageHero';
import { Reveal, Photo } from '../components/Motion';
import { IMAGES } from '../data/images';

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
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    authorName: '',
    email: '',
    phone: '',
    bookTitle: '',
    subtitle: '',
    publisherType: 'Independent / Self-Published',
    copyrightYear: '2026',
    isbn: '',
    editionTarget: DEADLINES[0].edition,
    synopsis: '',
    authorBio: '',
    purchaseLinks: '',
    websiteAndSocials: '',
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

  const feePerEntry = 53.4;
  const totalFee = (selectedCategories.length * feePerEntry).toFixed(2);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (fieldName, e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, [fieldName]: file.name }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <PageHero
        crumb="Enter"
        eyebrow="Official online nomination portal"
        title="Enter the 2027 Nexus Book Awards"
        subtitle={`Submit your book in one or multiple categories (${SITE_INFO.entryFee} per entry via ${SITE_INFO.paymentGateway}). Every entry gets an initial quality screening, with a full refund if declined at that stage.`}
        image={IMAGES.typewriter}
      />

      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {submitted ? (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl p-8 sm:p-12 border border-[#C59B27] shadow-xl text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
              Nomination &amp; Flutterwave Checkout Ready
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D]">
              Thank You, {formData.authorName || 'Author'}!
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Your nomination for <strong className="text-[#0B1C2D]">“{formData.bookTitle}”</strong> across{' '}
              <strong>{selectedCategories.length}</strong>{' '}
              {selectedCategories.length === 1 ? 'category' : 'categories'} (Total:{' '}
              <strong>${totalFee}</strong> via Flutterwave) has been prepared.
            </p>
            <div className="bg-[#FAF8F4] rounded-xl p-6 text-left border border-gray-200 space-y-2 text-sm">
              <p>
                <strong>Selected Categories:</strong> {selectedCategories.join(' • ')}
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
              onClick={() => setSubmitted(false)}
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
                        {d.edition} — Deadline: {d.deadline} ({d.fee})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                    Add Award Categories ($53.40 per category)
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
                          <span className="text-xs font-bold text-[#9E7918]">$53.40</span>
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

              {/* Step 2: Author & Book Details */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D] border-b border-gray-100 pb-3">
                  2. Author &amp; Book Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Author / Entrant Full Name *
                    </label>
                    <input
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
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Book Title *
                    </label>
                    <input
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
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Publishing Path
                    </label>
                    <select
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Copyright Year (2017–2027) *
                    </label>
                    <select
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
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Book Synopsis (For Judges &amp; Permanent Book Webpage) *
                  </label>
                  <textarea
                    name="synopsis"
                    required
                    rows={4}
                    value={formData.synopsis}
                    onChange={handleChange}
                    placeholder="Provide a compelling summary of your book..."
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Author Biography *
                  </label>
                  <textarea
                    name="authorBio"
                    required
                    rows={3}
                    value={formData.authorBio}
                    onChange={handleChange}
                    placeholder="Share your background, writing journey, and previous works..."
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Book Purchase Links (Amazon, Retailers)
                    </label>
                    <input
                      type="text"
                      name="purchaseLinks"
                      value={formData.purchaseLinks}
                      onChange={handleChange}
                      placeholder="https://amazon.com/..."
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                      Author Website, Blog &amp; Social Media
                    </label>
                    <input
                      type="text"
                      name="websiteAndSocials"
                      value={formData.websiteAndSocials}
                      onChange={handleChange}
                      placeholder="https://yourwebsite.com | @handle"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
                    />
                  </div>
                </div>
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
                        {formData.manuscriptFileName || 'Choose .pdf or .epub manuscript file...'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0B1C2D] text-white text-xs font-semibold">
                        <Upload className="w-3.5 h-3.5" /> Browse
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.epub"
                        onChange={(e) => handleFileChange('manuscriptFileName', e)}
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
                        accept="image/*"
                        onChange={(e) => handleFileChange('coverFileName', e)}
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
                        accept="image/*"
                        onChange={(e) => handleFileChange('authorPhotoName', e)}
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

                <button
                  type="submit"
                  className="w-full py-4 rounded-lg bg-[#C59B27] hover:bg-[#9E7918] text-[#0B1C2D] hover:text-white font-bold uppercase tracking-wider text-sm transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-5 h-5" />
                  Proceed to Flutterwave Payment — ${totalFee}
                </button>
              </div>
            </form>

            {/* Right Sticky Summary Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="bg-[#0B1C2D] text-white rounded-2xl p-7 shadow-xl border border-[#C59B27]/40 space-y-5">
                <h3 className="font-serif text-2xl font-bold text-[#E2BE53]">
                  Nomination Summary
                </h3>

                <div className="space-y-2 text-sm border-y border-white/10 py-4">
                  <div className="flex justify-between">
                    <span className="text-white/75">Processing Fee per Entry</span>
                    <span className="font-semibold">$53.40</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/75">Categories Selected</span>
                    <span className="font-semibold">{selectedCategories.length}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#E2BE53] pt-2">
                    <span>Total Due (Flutterwave)</span>
                    <span>${totalFee}</span>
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
