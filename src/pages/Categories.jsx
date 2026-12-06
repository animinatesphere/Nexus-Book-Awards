import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Award, BookOpen, ArrowRight, Filter } from 'lucide-react';
import { CORE_LITERARY_AWARDS, CATEGORY_GROUPS } from '../data/nexusContent';
import PageHero from '../components/PageHero';
import { Reveal, Photo } from '../components/Motion';
import { IMAGES } from '../data/images';

export default function Categories() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState('all');

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATEGORY_GROUPS.filter((g) => activeGroup === 'all' || g.id === activeGroup)
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            !q ||
            item.title.toLowerCase().includes(q) ||
            String(item.num).includes(q) ||
            group.name.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [searchQuery, activeGroup]);

  const totalVisible = filteredGroups.reduce((acc, g) => acc + g.items.length, 0);

  return (
    <div>
      <PageHero
        crumb="Categories"
        eyebrow="95+ literary & publishing categories"
        title="Nexus Book Awards Categories"
        subtitle="Whether your work is traditionally published, independently published or self-published — in print, eBook or audiobook — find the categories that best showcase your achievement. You may enter a title in multiple categories."
        image={IMAGES.libraryShelves}
      />

      {/* Core Literary Awards (Top 4 Premier Honours) */}
      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-[#C59B27]/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
                Premier Overall Distinctions
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D]">
                Core Literary Awards
              </h2>
            </div>
            <Link
              to="/enter"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1C2D] hover:text-[#9E7918]"
            >
              Enter a Core Category <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CORE_LITERARY_AWARDS.map((award, i) => (
              <Reveal
                key={award.title}
                delay={i * 100}
                className="group lift relative overflow-hidden p-5 rounded-xl bg-[#0B1C2D] text-white border border-[#C59B27]/40 flex flex-col justify-between"
              >
                <Photo
                  src={[IMAGES.bookGlasses, IMAGES.colourStack, IMAGES.openBookLibrary, IMAGES.magazineBook][i % 4]}
                  alt=""
                  className="absolute inset-0 !bg-transparent"
                  imgClassName="opacity-20 transition-all duration-700 group-hover:opacity-35 group-hover:scale-110"
                />
                <div className="relative">
                  <Award className="w-6 h-6 text-[#E2BE53] mb-3 transition-transform group-hover:rotate-12" />
                  <h3 className="font-serif text-xl font-bold text-[#E2BE53]">{award.title}</h3>
                  <p className="text-xs text-white/80 mt-2 leading-relaxed">{award.description}</p>
                </div>
                <Link
                  to={`/enter?category=${encodeURIComponent(award.title)}`}
                  className="relative mt-4 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-white hover:text-[#E2BE53]"
                >
                  Select Category &gt;
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Search & Group Filter Bar */}
      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20">
        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search all 95 categories (e.g., Memoir, Fantasy, Poetry, Audiobook, Children's, Thriller)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#0B1C2D]"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 shrink-0">
              <Filter className="w-4 h-4 text-[#9E7918]" />
              <span>
                Showing <strong className="text-[#0B1C2D]">{totalVisible}</strong> of 95 numbered categories
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveGroup('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeGroup === 'all'
                  ? 'bg-[#0B1C2D] text-[#E2BE53]'
                  : 'bg-[#FAF8F4] text-gray-700 hover:bg-gray-200/70'
              }`}
            >
              All Divisions (95)
            </button>
            {CATEGORY_GROUPS.map((group) => (
              <button
                key={group.id}
                onClick={() => setActiveGroup(group.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  activeGroup === group.id
                    ? 'bg-[#0B1C2D] text-[#E2BE53]'
                    : 'bg-[#FAF8F4] text-gray-700 hover:bg-gray-200/70'
                }`}
              >
                {group.name} ({group.items.length})
              </button>
            ))}
          </div>
        </div>

        {/* Category Divisions */}
        {filteredGroups.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <BookOpen className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <h3 className="font-serif text-2xl font-bold text-[#0B1C2D]">No matching categories</h3>
            <p className="text-sm text-gray-600 mt-1">
              Try clearing your search filter to browse all 95 categories.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveGroup('all');
              }}
              className="mt-4 px-5 py-2 rounded bg-[#0B1C2D] text-white text-xs font-bold uppercase tracking-wider"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredGroups.map((group) => (
              <div
                key={group.id}
                className="bg-white rounded-2xl border border-gray-200/90 overflow-hidden shadow-sm"
              >
                <div className="bg-[#F1ECE1] px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-[#0B1C2D]">{group.name}</h2>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9E7918]">
                    {group.range} • {group.items.length} Categories
                  </span>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.items.map((cat) => (
                    <Link
                      key={cat.num}
                      to={`/enter?category=${encodeURIComponent(`${cat.num}. ${cat.title}`)}`}
                      className="group flex items-start justify-between gap-3 p-3.5 rounded-lg border border-gray-100 hover:border-[#C59B27] hover:bg-[#FAF8F4] transition-all"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#0B1C2D]/5 group-hover:bg-[#0B1C2D] text-[#0B1C2D] group-hover:text-[#E2BE53] font-bold text-xs shrink-0 transition-colors">
                          {cat.num}
                        </span>
                        <span className="text-sm font-medium text-gray-800 group-hover:text-[#0B1C2D] leading-snug">
                          {cat.title}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#9E7918] shrink-0 mt-1 transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Reveal>
    </div>
  );
}
