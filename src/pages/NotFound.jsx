import React from 'react';
import { Link } from 'react-router-dom';
import MedallionBadge from '../components/MedallionBadge';

export default function NotFound() {
  return (
    <section className="max-w-3xl mx-auto px-4 py-24 text-center">
      <div className="mx-auto w-fit opacity-90 animate-float">
        <MedallionBadge tier="Bronze" size="md" />
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">Error 404</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0B1C2D] mt-2">This page isn’t on our shelf</h1>
      <p className="text-gray-600 mt-4">The link may be old or mistyped. Try one of these instead:</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="px-6 py-3 rounded-full bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider">Home</Link>
        <Link to="/categories" className="px-6 py-3 rounded-full border border-gray-300 text-[#0B1C2D] text-xs font-bold uppercase tracking-wider hover:border-[#0B1C2D]">Categories</Link>
        <Link to="/enter" className="px-6 py-3 rounded-full bg-[#C59B27] text-[#0B1C2D] text-xs font-bold uppercase tracking-wider">Enter your book</Link>
      </div>
    </section>
  );
}
