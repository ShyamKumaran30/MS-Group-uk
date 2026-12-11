import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import StoryHome from './pages/StoryHome';
import VenuesPage from './pages/VenuesPage';
import CateringPage from './pages/CateringPage';
import EventsPage from './pages/EventsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col ms-group-watermark text-plum-950">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<StoryHome />} />
            <Route path="/venues" element={<VenuesPage />} />
            <Route path="/catering" element={<CateringPage />} />
            <Route path="/events" element={<EventsPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
