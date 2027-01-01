import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { setPageMeta } from '../lib/seo';
import ShareButtons from '../components/ShareButtons';
import { JudgeCard, initials } from '../components/JudgesGrid';
import NotFound from './NotFound';

/* A judge's profile page: /judges/<slug> */
export default function JudgePage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    setState({ loading: true });
    api(`/judges/${encodeURIComponent(slug)}`)
      .then((d) => {
        setState(d);
        const j = d.judge;
        setPageMeta({
          title: `${j.name}${j.role ? `, ${j.role}` : ''} | Judge, Nexus Book Awards`,
          description: (j.bio || `${j.name} is a judge for the Nexus Book Awards.`).replace(/\s+/g, ' ').slice(0, 155),
          image: j.photoUrl,
        });
      })
      .catch((e) => {
        setState({ error: e.status === 404 ? 'notfound' : e.message });
        if (e.status === 404) setPageMeta({ title: 'Judge not found | Nexus Book Awards', description: '', noindex: true });
      });
  }, [slug]);

  if (state.error === 'notfound') return <NotFound />;
  if (state.error) return <p className="max-w-3xl mx-auto px-4 py-24 text-center text-red-700">{state.error}</p>;
  if (state.loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid md:grid-cols-12 gap-10 animate-pulse" aria-busy="true">
        <div className="md:col-span-5 aspect-square rounded-3xl bg-gray-200" />
        <div className="md:col-span-7 space-y-4"><div className="h-10 bg-gray-200 rounded w-2/3" /><div className="h-4 bg-gray-200 rounded w-1/3" /><div className="h-32 bg-gray-200 rounded" /></div>
      </div>
    );
  }

  const { judge: j, others } = state;
  return (
    <div>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 mb-8">
          <Link to="/" className="hover:text-[#0B1C2D]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/judges" className="hover:text-[#0B1C2D]">Judges</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0B1C2D] font-medium truncate">{j.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5">
            <div className="aspect-square rounded-3xl overflow-hidden bg-[#0B1C2D] shadow-xl border border-[#C59B27]/30">
              {j.photoUrl ? (
                <img src={j.photoUrl} alt={`Portrait of ${j.name}`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-serif text-8xl font-bold text-[#E2BE53]">{initials(j.name)}</div>
              )}
            </div>
          </div>
          <div className="md:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">Nexus Book Awards Judge</p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0B1C2D] leading-tight">{j.name}</h1>
            {j.role && <p className="text-lg font-semibold text-[#9E7918]">{j.role}</p>}
            {j.bio ? (
              <div className="text-gray-700 leading-relaxed text-[17px] whitespace-pre-line">{j.bio}</div>
            ) : (
              <p className="text-gray-500">A member of our independent judging panel.</p>
            )}
            <div className="pt-2">
              <ShareButtons title={`${j.name}, Nexus Book Awards judge`} />
            </div>
            <div className="flex flex-wrap gap-3 pt-4">
              <Link to="/judges" className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-gray-300 text-xs font-bold uppercase tracking-wider text-[#0B1C2D] hover:border-[#0B1C2D]">
                <ArrowLeft className="w-4 h-4" /> All judges
              </Link>
              <Link to="/enter" className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] text-xs font-bold uppercase tracking-wider">
                Submit your book <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="bg-white border-t border-gray-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-3xl font-bold text-[#0B1C2D] mb-8">More of our judges</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {others.slice(0, 4).map((o) => <JudgeCard key={o.id} judge={o} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
