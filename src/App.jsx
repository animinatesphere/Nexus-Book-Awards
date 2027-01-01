import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Categories from './pages/Categories';
import Guidelines from './pages/Guidelines';
import Enter from './pages/Enter';
import EnterComplete from './pages/EnterComplete';
import Medalists from './pages/Medalists';
import Judges from './pages/Judges';
import JudgePage from './pages/JudgePage';
import Contact from './pages/Contact';
import BookPage from './pages/BookPage';
import AuthorPage from './pages/AuthorPage';
import CookiePolicy from './pages/CookiePolicy';
import Unsubscribe from './pages/Unsubscribe';
import NotFound from './pages/NotFound';
import CookieBanner from './components/CookieBanner';
import { useSeo } from './lib/seo';

// Admin screens load on demand, so public visitors never download them.
const AdminApp = lazy(() => import('./admin/AdminApp'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}

function PublicSite() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#111827]">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/guidelines" element={<Guidelines />} />
          <Route path="/enter" element={<Enter />} />
          <Route path="/enter/complete" element={<EnterComplete />} />
          <Route path="/medalists" element={<Medalists />} />
          <Route path="/judges" element={<Judges />} />
          <Route path="/judges/:slug" element={<JudgePage />} />
          <Route path="/books/:slug" element={<BookPage />} />
          <Route path="/authors/:slug" element={<AuthorPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  useSeo();
  return (
    <>
      <ScrollToTop />
      <CookieBanner />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="/*" element={<PublicSite />} />
      </Routes>
    </>
  );
}
