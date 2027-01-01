import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import PageHero from '../components/PageHero';
import JudgesGrid from '../components/JudgesGrid';
import { IMAGES } from '../data/images';

export default function Judges() {
  return (
    <div>
      <PageHero
        crumb="Judges"
        eyebrow="Independent evaluation panel"
        title="Meet the Judges"
        subtitle="Authors, editors, librarians, educators, filmmakers and dedicated book reviewers who read every entry with care and recommend the books they believe deserve attention."
        image={IMAGES.openBookLibrary}
      />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <JudgesGrid
          empty={
            <div className="text-center bg-white rounded-2xl border border-gray-200 py-16 px-6 max-w-2xl mx-auto">
              <Users className="w-10 h-10 text-[#C59B27] mx-auto" />
              <h2 className="font-serif text-2xl font-bold text-[#0B1C2D] mt-3">Our judging panel will be introduced soon</h2>
              <p className="text-gray-600 mt-2">
                Read how judging works in our <Link to="/about#selection-process" className="text-[#9E7918] font-semibold hover:underline">selection process</Link>.
              </p>
            </div>
          }
        />
        <div className="mt-14 text-center">
          <Link to="/enter" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold text-xs uppercase tracking-wider transition-colors">
            Submit your book to the judges <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
