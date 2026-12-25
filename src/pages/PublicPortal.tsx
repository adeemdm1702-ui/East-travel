import React, { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Clock,
  Compass,
  Heart,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plane,
  Search,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatCurrency, getTranslation, MEDIA_ASSETS } from '../data/translations';
import type { Destination, Language, Offer, ServiceType } from '../types';
import { BrandLogo } from '../components/common/BrandLogo';
import { SafeImage } from '../components/common/SafeImage';
import { Modal } from '../components/common/Modal';
import { BookingModal } from '../components/public/BookingModal';
import {
  AnimatedCounter,
  FlightPathsBackdrop,
  MagneticButton,
} from '../components/common/MotionPrimitives';

export const PublicPortal: React.FC = () => {
  const {
    language,
    setLanguage,
    settings,
    destinations,
    offers,
    testimonials,
    setView,
    pushToast,
  } = useApp();
  const t = getTranslation(language);
  const isRtl = language === 'ar';
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  // Parallax Hero
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroBgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.13]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.08]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search Engine State
  const [searchTab, setSearchTab] = useState<ServiceType>('trip');
  const [searchDest, setSearchDest] = useState('');
  const [searchDate, setSearchDate] = useState('2026-05-14');
  const [searchTravelers, setSearchTravelers] = useState(2);

  // Offers Filter State
  const [offerCategory, setOfferCategory] = useState<'all' | Offer['category']>('all');
  const [appliedDestFilter, setAppliedDestFilter] = useState('');

  // Selected Destination Modal
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);

  // Booking Modal State
  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    service: ServiceType;
    title: string;
    destination: string;
    unitPriceDzd: number;
  }>({
    open: false,
    service: 'trip',
    title: '',
    destination: '',
    unitPriceDzd: 149000,
  });

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  const activeDestinations = useMemo(() => destinations.filter((d) => d.active), [destinations]);

  const filteredOffers = useMemo(() => {
    return offers.filter((o) => {
      if (!o.active) return false;
      if (offerCategory !== 'all' && o.category !== offerCategory) return false;
      if (appliedDestFilter) {
        const destObj = destinations.find((d) => d.id === o.destinationId);
        const query = appliedDestFilter.toLowerCase();
        const matchDest =
          destObj &&
          (destObj.id === appliedDestFilter ||
            destObj.name.ar.toLowerCase().includes(query) ||
            destObj.name.fr.toLowerCase().includes(query) ||
            destObj.name.en.toLowerCase().includes(query));
        const matchTitle =
          o.title.ar.toLowerCase().includes(query) ||
          o.title.fr.toLowerCase().includes(query) ||
          o.title.en.toLowerCase().includes(query);
        return Boolean(matchDest || matchTitle);
      }
      return true;
    });
  }, [offers, offerCategory, appliedDestFilter, destinations]);

  const openBooking = (
    service: ServiceType,
    title: string,
    destination: string,
    unitPriceDzd: number
  ) => {
    setBookingModal({ open: true, service, title, destination, unitPriceDzd });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTab === 'trip') {
      setAppliedDestFilter(searchDest);
      setOfferCategory('all');
      document.getElementById('offers')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      pushToast(
        language === 'ar'
          ? 'تم تحديث قائمة العروض حسب بحثك'
          : 'Offers filtered by your selection',
        'info'
      );
    } else {
      const targetDest = searchDest
        ? destinations.find((d) => d.id === searchDest)?.name[language] || searchDest
        : language === 'ar'
        ? 'إسطنبول'
        : 'Istanbul';
      openBooking(
        searchTab,
        `${t.search.tabs[searchTab]} — ${targetDest}`,
        targetDest,
        searchTab === 'visa' ? 32000 : searchTab === 'flight' ? 115000 : 145000
      );
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@') || !contactMsg.trim()) {
      pushToast(
        language === 'ar' ? 'يرجى تعبئة جميع الحقول بشكل صحيح' : 'Please complete all fields',
        'warning'
      );
      return;
    }
    setContactName('');
    setContactEmail('');
    setContactMsg('');
    pushToast(
      language === 'ar'
        ? 'تم تسجيل استفسارك التجريبي بنجاح (Demo Mode)'
        : 'Demo inquiry recorded successfully'
    );
  };

  const serviceIcon = (key: ServiceType) => {
    if (key === 'hotel') return <Building2 className="w-4 h-4" strokeWidth={1.7} />;
    if (key === 'flight') return <Plane className="w-4 h-4" strokeWidth={1.7} />;
    if (key === 'visa') return <ShieldCheck className="w-4 h-4" strokeWidth={1.7} />;
    return <Compass className="w-4 h-4" strokeWidth={1.7} />;
  };

  return (
    <div className="min-h-screen bg-[#061B45] text-white flex flex-col overflow-x-clip">
      {/* Dark Royal Glass Sticky Header — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 h-[76px] bg-[#041230]/88 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1320px] h-full mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Verbatim Official Brand Logo + Name */}
          <a
            href="#top"
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F4B52B] rounded-lg"
          >
            <BrandLogo size={46} ring={true} />
            <span className="text-sm sm:text-base font-extrabold tracking-[0.06em] text-white whitespace-nowrap shrink-0">
              EAST TRAVEL <span className="text-[#F4B52B]">&amp; TOURISM</span>
            </span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#C7D7EF]">
            <a href="#destinations" className="hover:text-[#F4B52B] transition-colors whitespace-nowrap shrink-0">
              {t.nav.destinations}
            </a>
            <a href="#offers" className="hover:text-[#F4B52B] transition-colors whitespace-nowrap shrink-0">
              {t.nav.offers}
            </a>
            <a href="#flights" className="hover:text-[#F4B52B] transition-colors whitespace-nowrap shrink-0">
              {language === 'ar' ? 'الطيران والفنادق' : language === 'fr' ? 'Vols & Hôtels' : 'Flights & Hotels'}
            </a>
            <a href="#algeria" className="hover:text-[#F4B52B] transition-colors whitespace-nowrap shrink-0">
              {language === 'ar' ? 'سياحة الجزائر' : language === 'fr' ? 'Algérie' : 'Algeria'}
            </a>
            <a href="#contact" className="hover:text-[#F4B52B] transition-colors whitespace-nowrap shrink-0">
              {t.nav.contact}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setView('login')}
              className="px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-[#061B45] bg-[#F4B52B] hover:bg-[#F58220] hover:text-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-black/25"
            >
              {t.nav.adminPortal}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#020B1F]/80 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: isRtl ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '100%' : '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute top-0 bottom-0 ${isRtl ? 'right-0' : 'left-0'} w-76 bg-[#061B45] border-e border-[#F4B52B]/25 shadow-2xl p-6 flex flex-col`}
            >
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size={40} />
                  <span className="text-xs font-extrabold text-white tracking-wide">EAST TRAVEL &amp; TOURISM</span>
                </div>
                <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-2 text-white/70 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-1 mt-5">
                {[
                  { href: '#destinations', label: t.nav.destinations },
                  { href: '#offers', label: t.nav.offers },
                  { href: '#hotels', label: t.search.tabs.hotel },
                  { href: '#flights', label: t.search.tabs.flight },
                  { href: '#honeymoon', label: t.sections.honeymoon },
                  { href: '#visas', label: t.search.tabs.visa },
                  { href: '#algeria', label: language === 'ar' ? 'السياحة داخل الجزائر' : 'Discover Algeria' },
                  { href: '#contact', label: t.nav.contact },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 text-sm font-medium text-[#C7D7EF] hover:text-[#F4B52B] hover:bg-white/5 rounded-lg"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="mt-auto pt-6 border-t border-white/10 space-y-4">
                <div className="flex items-center gap-1 p-1 bg-[#041230] rounded-lg border border-white/10">
                  {(['ar', 'fr', 'en'] as Language[]).map((lng) => (
                    <button
                      key={lng}
                      type="button"
                      onClick={() => setLanguage(lng)}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        language === lng ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'
                      }`}
                    >
                      {lng.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setView('login');
                  }}
                  className="w-full py-2.5 text-sm font-bold text-white bg-[#F58220] rounded-xl cursor-pointer"
                >
                  {t.nav.adminPortal}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main id="top" className="flex-1">
        {/* ═══ 1. CINEMATIC FULL-VIEWPORT AVIATION HERO ═══ */}
        <section
          ref={heroRef}
          className="relative min-h-[92vh] lg:min-h-[95vh] flex items-center overflow-hidden bg-[#041230]"
        >
          {/* Parallax Aviation Backdrop */}
          <motion.div
            style={{ y: heroBgY, scale: heroBgScale }}
            className="absolute inset-0 will-change-transform"
          >
            <SafeImage
              src={MEDIA_ASSETS.hero}
              alt="EAST TRAVEL & TOURISM — Global Luxury Aviation"
              className="w-full h-full object-cover object-center"
            />
          </motion.div>

          {/* Animated SVG Curved Flight Paths Overlay */}
          <div className="absolute inset-0 z-[2] mix-blend-screen opacity-75">
            <FlightPathsBackdrop />
          </div>

          {/* Cinematic Royal-Blue Lighting Scrims */}
          <div
            className={`absolute inset-0 z-[3] ${
              isRtl
                ? 'bg-gradient-to-l from-[#041230]/94 via-[#061B45]/72 to-[#061B45]/30'
                : 'bg-gradient-to-r from-[#041230]/94 via-[#061B45]/72 to-[#061B45]/30'
            }`}
          />
          <div className="absolute inset-x-0 bottom-0 h-44 z-[3] bg-gradient-to-t from-[#061B45] via-[#061B45]/75 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-24 z-[3] bg-gradient-to-b from-[#041230]/80 to-transparent" />

          {/* Hero Content */}
          <motion.div
            style={{ y: heroTextY, opacity: heroTextOpacity }}
            className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 pt-14 pb-32"
          >
            {/* Verbatim Brand Lockup with Original Logo */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4 mb-6"
            >
              <BrandLogo size={68} />
              <div>
                <p className="text-lg sm:text-2xl font-extrabold tracking-[0.08em] text-white leading-tight">
                  EAST TRAVEL <span className="text-[#F4B52B]">&amp; TOURISM</span>
                </p>
                <p className="text-sm sm:text-base font-bold text-[#F4B52B] mt-0.5">
                  الشرق للخدمات السياحية
                </p>
              </div>
            </motion.div>

            {/* Staggered Display Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.78, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="font-editorial font-bold text-white max-w-3xl text-balance drop-shadow-sm"
              style={{ fontSize: 'clamp(2.5rem, 5vw, 4.4rem)' }}
            >
              {language === 'ar' ? (
                <>
                  اكتشف العالم بأسلوب <span className="text-[#F4B52B]">استثنائي</span> يليق بطموحك
                </>
              ) : language === 'fr' ? (
                <>
                  Découvrez le monde avec une signature <span className="text-[#F4B52B]">d’exception</span>
                </>
              ) : (
                <>
                  Discover the world with <span className="text-[#F4B52B]">extraordinary</span> precision
                </>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base sm:text-lg text-[#C7D7EF] max-w-2xl leading-relaxed"
            >
              {t.hero.subtitle}
            </motion.p>

            {/* Magnetic CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <MagneticButton
                href="#offers"
                className="inline-flex items-center gap-2.5 px-7 py-4 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors shadow-xl shadow-[#F58220]/25 whitespace-nowrap cursor-pointer"
              >
                {t.hero.primaryCta}
                <DirArrow className="w-4 h-4" />
              </MagneticButton>
              <MagneticButton
                onClick={() => setView('login')}
                className="inline-flex items-center gap-2.5 px-6 py-4 text-sm font-bold text-[#F4B52B] bg-[#0B3D78]/70 hover:bg-[#0B3D78] border border-[#F4B52B]/45 rounded-xl backdrop-blur-xs transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.hero.secondaryCta}
              </MagneticButton>
            </motion.div>

            {/* Language Switcher + Animated Demo Metrics */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.42 }}
              className="mt-12 pt-6 border-t border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6 max-w-4xl"
            >
              <div className="grid grid-cols-3 gap-6 sm:gap-10">
                <div>
                  <AnimatedCounter value={35} suffix="+" className="text-2xl sm:text-3xl font-bold text-[#F4B52B]" />
                  <p className="text-xs text-[#C7D7EF] mt-0.5">{language === 'ar' ? 'وجهة عالمية' : 'Destinations'}</p>
                </div>
                <div>
                  <AnimatedCounter value={1840} suffix="+" className="text-2xl sm:text-3xl font-bold text-white" />
                  <p className="text-xs text-[#C7D7EF] mt-0.5">{language === 'ar' ? 'مسافر سنوياً (Demo)' : 'Travelers (Demo)'}</p>
                </div>
                <div>
                  <AnimatedCounter value={98} suffix="%" className="text-2xl sm:text-3xl font-bold text-[#F58220]" />
                  <p className="text-xs text-[#C7D7EF] mt-0.5">{language === 'ar' ? 'رضا العملاء (Demo)' : 'Satisfaction (Demo)'}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#041230]/80 border border-white/15 w-fit">
                {(['ar', 'fr', 'en'] as Language[]).map((lng) => (
                  <button
                    key={lng}
                    type="button"
                    onClick={() => setLanguage(lng)}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      language === lng
                        ? 'bg-[#F4B52B] text-[#061B45]'
                        : 'text-[#C7D7EF] hover:text-white'
                    }`}
                  >
                    {lng === 'ar' ? 'العربية' : lng === 'fr' ? 'FR' : 'EN'}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* ═══ OVERLAPPING DARK ROYAL BOOKING SEARCH ENGINE ═══ */}
        <section className="relative z-20 max-w-[1200px] mx-auto px-5 sm:px-8 -mt-16">
          <motion.form
            onSubmit={handleSearchSubmit}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="rounded-2xl bg-[#082356]/92 backdrop-blur-xl border border-[#F4B52B]/30 shadow-2xl shadow-black/45 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#041230] rounded-xl border border-white/10">
                {(['trip', 'hotel', 'flight', 'visa'] as ServiceType[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSearchTab(tab)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      searchTab === tab
                        ? 'bg-[#F4B52B] text-[#061B45]'
                        : 'text-[#C7D7EF] hover:text-white'
                    }`}
                  >
                    {serviceIcon(tab)}
                    {t.search.tabs[tab]}
                  </button>
                ))}
              </div>
              {settings.showDemoBanner && (
                <p className="text-[11px] text-[#F4B52B]/90">{t.demo.shortLabel}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <label className="md:col-span-4 block space-y-1.5">
                <span className="text-xs font-semibold text-[#C7D7EF]">{t.search.destination}</span>
                <div className="relative">
                  <MapPin className={`w-4 h-4 text-[#F4B52B] absolute top-1/2 -translate-y-1/2 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
                  <select
                    value={searchDest}
                    onChange={(e) => setSearchDest(e.target.value)}
                    className={`w-full py-3 text-sm bg-[#041230] border border-white/15 rounded-xl focus:outline-none focus:border-[#F4B52B] text-white ${
                      isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
                    }`}
                  >
                    <option value="">{t.search.anyDestination}</option>
                    {activeDestinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name[language]} — {d.country[language]}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <label className="md:col-span-3 block space-y-1.5">
                <span className="text-xs font-semibold text-[#C7D7EF]">{t.search.date}</span>
                <div className="relative">
                  <Calendar className={`w-4 h-4 text-[#F4B52B] absolute top-1/2 -translate-y-1/2 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
                  <input
                    type="date"
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                    className={`w-full py-3 text-sm bg-[#041230] border border-white/15 rounded-xl focus:outline-none focus:border-[#F4B52B] font-num text-white ${
                      isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
                    }`}
                  />
                </div>
              </label>

              <label className="md:col-span-2 block space-y-1.5">
                <span className="text-xs font-semibold text-[#C7D7EF]">{t.search.travelers}</span>
                <div className="relative">
                  <Users className={`w-4 h-4 text-[#F4B52B] absolute top-1/2 -translate-y-1/2 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={searchTravelers}
                    onChange={(e) => setSearchTravelers(Math.max(1, Number(e.target.value) || 1))}
                    className={`w-full py-3 text-sm bg-[#041230] border border-white/15 rounded-xl focus:outline-none focus:border-[#F4B52B] font-num text-white ${
                      isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
                    }`}
                  />
                </div>
              </label>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full h-[46px] inline-flex items-center justify-center gap-2 px-5 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors whitespace-nowrap cursor-pointer shadow-lg shadow-[#F58220]/25"
                >
                  <Search className="w-4 h-4" />
                  {searchTab === 'trip' ? t.search.searchBtn : t.search.requestBtn}
                </button>
              </div>
            </div>
          </motion.form>
        </section>

        {/* ═══ 2. GLOBAL DESTINATIONS GALLERY ═══ */}
        <section id="destinations" className="bg-royal-stage pt-24 pb-20">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#F4B52B] mb-2">
                  EAST TRAVEL &amp; TOURISM · GLOBAL COLLECTION
                </p>
                <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-white text-balance">
                  {t.sections.destinationsTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#C7D7EF] mt-3 max-w-2xl leading-relaxed">
                  {t.sections.destinationsSubtitle}
                </p>
              </div>
              <span className="text-xs font-num text-[#F4B52B]">
                {activeDestinations.length} {t.nav.destinations}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {activeDestinations.map((dest, idx) => {
                const span =
                  idx === 0
                    ? 'md:col-span-7 aspect-[16/10]'
                    : idx === 1
                    ? 'md:col-span-5 aspect-[16/10] md:aspect-auto'
                    : idx === 5
                    ? 'md:col-span-6 aspect-[16/10]'
                    : idx === 6
                    ? 'md:col-span-6 aspect-[16/10]'
                    : 'md:col-span-4 aspect-[4/3]';
                return (
                  <motion.button
                    key={dest.id}
                    type="button"
                    onClick={() => setSelectedDest(dest)}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.18 }}
                    transition={{ duration: 0.55, delay: (idx % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className={`group relative overflow-hidden rounded-2xl border border-white/10 hover:border-[#F4B52B]/60 transition-colors bg-[#041230] text-start cursor-pointer ${span}`}
                  >
                    <SafeImage
                      src={dest.image}
                      alt={`${dest.name[language]} — ${dest.country[language]}`}
                      fallbackTitle={dest.name[language]}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041230]/92 via-[#061B45]/28 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end">
                      <div className="flex items-center gap-2 text-xs text-[#C7D7EF] mb-1.5">
                        <span>{dest.country[language]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-num">
                          {dest.durationDays} {t.labels.days}
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-4">
                        <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white group-hover:text-[#F4B52B] transition-colors">
                          {dest.name[language]}
                        </h3>
                        <span className="text-xs sm:text-sm font-bold font-num text-[#F4B52B] whitespace-nowrap">
                          {formatCurrency(dest.startingPriceDzd, 'DZD', settings.eurRate, language)}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="gold-rule" />

        {/* ═══ 3. EXCLUSIVE OFFERS & PACKAGES ═══ */}
        <section id="offers" className="bg-[#041230] py-24 bg-zellige-luxe">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#F58220] mb-2">
                  SIGNATURE PACKAGES
                </p>
                <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-white">
                  {t.sections.offersTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#C7D7EF] mt-3 max-w-2xl">
                  {t.sections.offersSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#061B45] border border-white/12 rounded-xl">
                {(['all', 'luxury', 'family', 'honeymoon', 'city_break', 'coastal'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setOfferCategory(cat);
                      setAppliedDestFilter('');
                    }}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      offerCategory === cat && !appliedDestFilter
                        ? 'bg-[#F4B52B] text-[#061B45]'
                        : 'text-[#C7D7EF] hover:text-white'
                    }`}
                  >
                    {cat === 'all' ? t.sections.allOffers : t.sections[cat]}
                  </button>
                ))}
              </div>
            </div>

            {appliedDestFilter && (
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10 text-sm">
                <p className="text-[#C7D7EF]">
                  <span className="font-bold text-[#F4B52B] font-num">{filteredOffers.length}</span>{' '}
                  {t.search.resultsFound}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedDestFilter('');
                    setSearchDest('');
                  }}
                  className="text-xs font-bold text-[#F58220] hover:underline cursor-pointer"
                >
                  {t.actions.reset}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOffers.map((offer, idx) => {
                const destObj = destinations.find((d) => d.id === offer.destinationId);
                const seatsLeft = Math.max(offer.seatsTotal - offer.seatsBooked, 0);
                return (
                  <motion.article
                    key={offer.id}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.14 }}
                    transition={{ duration: 0.48, delay: (idx % 3) * 0.05 }}
                    className="group card-royal rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#061B45] relative">
                      <SafeImage
                        src={offer.image}
                        alt={offer.title[language]}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#061B45]/85 via-transparent to-transparent" />
                    </div>
                    <div className="flex-1 p-5 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-[#F4B52B] mb-2">
                        <span>{destObj?.name[language] || 'Global'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-num">{offer.nights} {t.labels.nights}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-num text-[#C7D7EF]">{seatsLeft} {t.labels.seatsLeft}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white leading-snug">
                        {offer.title[language]}
                      </h3>
                      <p className="text-xs text-[#8FA7CC] mt-1">
                        {offer.hotelName} · {offer.hotelStars}★
                      </p>

                      <ul className="mt-4 space-y-1.5 text-xs text-[#C7D7EF] flex-1">
                        {offer.inclusions.map((inc, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#F4B52B] shrink-0" />
                            <span>{inc[language]}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[11px] text-[#8FA7CC]">{t.labels.from}</p>
                          <p className="text-lg font-bold text-[#F4B52B] font-num">
                            {formatCurrency(offer.priceDzd, 'DZD', settings.eurRate, language)}
                          </p>
                          {settings.currencyMode === 'BOTH' && (
                            <p className="text-[11px] text-[#C7D7EF] font-num">
                              ≈ €{Math.round(offer.priceDzd / Math.max(settings.eurRate, 1))}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            openBooking(
                              'trip',
                              offer.title[language],
                              destObj?.name[language] || 'Istanbul',
                              offer.priceDzd
                            )
                          }
                          className="px-4 py-2.5 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {t.actions.bookNow}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ═══ 4. HOTELS & LUXURY STAYS ═══ */}
        <section id="hotels" className="bg-[#061B45] py-24">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, x: isRtl ? 28 : -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#F4B52B]/25 relative min-h-[340px]"
            >
              <SafeImage
                src={MEDIA_ASSETS.hotel}
                alt="Luxury five-star coastal palace hotel"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#041230]/80 via-transparent to-transparent" />
            </motion.div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-bold tracking-[0.14em] text-[#F4B52B]">01. HOSPITALITY</p>
              <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-white leading-tight">
                {language === 'ar'
                  ? 'حجوزات الفنادق والمنتجعات الفاخرة'
                  : language === 'fr'
                  ? 'Hôtels 5 étoiles & Resorts d’exception'
                  : 'Five-Star Hotels & Coastal Resorts'}
              </h2>
              <p className="text-sm sm:text-base text-[#C7D7EF] leading-relaxed">
                {language === 'ar'
                  ? 'تعاقدات مباشرة مع أبرز الفنادق العالمية في إسطنبول، دبي، باريس، شرم الشيخ وجزر المالديف بمرونة كاملة في الإقامة (BB · HB · AI).'
                  : 'Direct contracting with flagship 4- and 5-star properties across Istanbul, Dubai, Paris, Sharm El Sheikh, and the Maldives.'}
              </p>
              <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/10">
                <div>
                  <p className="font-num text-xl font-bold text-[#F4B52B]">5★</p>
                  <p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'معيار الإقامة' : 'Tier focus'}</p>
                </div>
                <div>
                  <p className="font-num text-xl font-bold text-white">24h</p>
                  <p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'تأكيد سريع' : 'Fast desk'}</p>
                </div>
                <div>
                  <p className="font-num text-xl font-bold text-[#F58220]">VIP</p>
                  <p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'أجنحة خاصة' : 'Suites'}</p>
                </div>
              </div>
              <div>
                <MagneticButton
                  onClick={() => openBooking('hotel', t.search.tabs.hotel, language === 'ar' ? 'دبي' : 'Dubai', 148000)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold text-[#061B45] bg-[#F4B52B] hover:bg-[#F58220] hover:text-white rounded-xl transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'اطلب حجزاً فندقياً' : 'Request hotel stay'}
                  <DirArrow className="w-4 h-4" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ 5. INTERNATIONAL FLIGHTS & ROUTES ═══ */}
        <section id="flights" className="bg-[#082356] py-24 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <FlightPathsBackdrop />
          </div>
          <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 order-2 lg:order-1">
              <p className="text-xs font-bold tracking-[0.14em] text-[#F58220]">02. GLOBAL AVIATION</p>
              <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-white leading-tight">
                {language === 'ar'
                  ? 'تذاكر الطيران الدولية وإدارة الـ PNR'
                  : language === 'fr'
                  ? 'Billetterie internationale & suivi PNR'
                  : 'International Flight Ticketing & PNR Desk'}
              </h2>
              <p className="text-sm sm:text-base text-[#C7D7EF] leading-relaxed">
                {language === 'ar'
                  ? 'حجز وإصدار فوري للدرجة الاقتصادية ودرجة رجال الأعمال مع شركاء الطيران العالميين من الجزائر إلى أوروبا والخليج وآسيا.'
                  : 'Economy and business-class fares issued across premier carriers connecting Algiers with Europe, the Gulf, and Asia.'}
              </p>
              <div className="grid grid-cols-2 gap-3 font-num text-xs">
                {['ALG → IST', 'ALG → DXB', 'ALG → CDG', 'ALG → MLE'].map((route) => (
                  <div key={route} className="px-4 py-3 rounded-xl bg-[#041230]/80 border border-white/12 flex items-center justify-between text-white">
                    <span className="font-bold">{route}</span>
                    <Plane className="w-3.5 h-3.5 text-[#F4B52B]" />
                  </div>
                ))}
              </div>
              <div>
                <MagneticButton
                  onClick={() => openBooking('flight', t.search.tabs.flight, 'IST', 112000)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'احجز تذكرة طيران' : 'Request flight ticket'}
                  <DirArrow className="w-4 h-4" />
                </MagneticButton>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: isRtl ? -28 : 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 rounded-2xl overflow-hidden border border-white/15 relative min-h-[340px] order-1 lg:order-2"
            >
              <SafeImage
                src={MEDIA_ASSETS.cabin}
                alt="First-class aircraft cabin wing view at dusk"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>
        </section>

        {/* ═══ 6. HONEYMOON ESCAPES ═══ */}
        <section id="honeymoon" className="relative py-28 overflow-hidden bg-[#041230]">
          <div className="absolute inset-0">
            <SafeImage
              src={MEDIA_ASSETS.honeymoon}
              alt="Luxury twilight honeymoon terrace"
              className="w-full h-full object-cover opacity-55"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#041230]/95 via-[#061B45]/75 to-[#041230]/60" />

          <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#F4B52B]">
                <Heart className="w-4 h-4 fill-[#F4B52B]" />
                <span>03. HONEYMOON COLLECTION</span>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl font-bold text-white leading-tight">
                {language === 'ar'
                  ? 'رحلات شهر العسل المصممة بلحظات لا تُنسى'
                  : language === 'fr'
                  ? 'Lunes de miel conçues sur mesure'
                  : 'Bespoke Honeymoon Sanctuaries'}
              </h2>
              <p className="text-sm sm:text-base text-[#C7D7EF] leading-relaxed">
                {language === 'ar'
                  ? 'فلل خاصة فوق الماء في المالديف، أمسيات باريسية على نهر السين، وأجنحة شاطئية هادئة مجهزة بعناية خاصة للأزواج.'
                  : 'Overwater villas in the Maldives, candlelit Parisian evenings, and private coastal terraces curated exclusively for couples.'}
              </p>
              <div className="pt-2">
                <MagneticButton
                  onClick={() =>
                    openBooking(
                      'trip',
                      language === 'ar' ? 'باقة شهر العسل — المالديف' : 'Maldives Honeymoon Package',
                      language === 'ar' ? 'جزر المالديف' : 'Maldives',
                      389000
                    )
                  }
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-bold text-[#061B45] bg-[#F4B52B] hover:bg-[#F58220] hover:text-white rounded-xl transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'صمم رحلة شهر العسل' : 'Plan honeymoon'}
                  <DirArrow className="w-4 h-4" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ 7. VISA SERVICES DESK ═══ */}
        <section id="visas" className="bg-[#061B45] py-24 border-t border-white/10">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#F4B52B] mb-2">04. VISA DESK</p>
                <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-white">
                  {language === 'ar'
                    ? 'خدمات التأشيرات وتجهيز الملفات'
                    : language === 'fr'
                    ? 'Assistance Visa & Dossiers'
                    : 'Visa Coordination & Document Desk'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openBooking('visa', t.search.tabs.visa, language === 'ar' ? 'فرنسا (شنغن)' : 'Schengen', 38000)}
                className="px-5 py-2.5 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl cursor-pointer whitespace-nowrap"
              >
                {language === 'ar' ? 'افتح ملف تأشيرة تجريبي' : 'Open demo visa file'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { num: '01', name: language === 'ar' ? 'تأشيرة شنغن' : 'Schengen', desc: language === 'ar' ? 'فرنسا، إسبانيا، إيطاليا — تدقيق شامل للملف والموعد.' : 'France, Spain & Italy document audit & appointments.' },
                { num: '02', name: language === 'ar' ? 'تأشيرة تركيا' : 'Turkey', desc: language === 'ar' ? 'تجهيز ملف السياحة والأعمال والمتابعة حتى القبول.' : 'Tourist and business files coordinated end-to-end.' },
                { num: '03', name: language === 'ar' ? 'تأشيرة الإمارات' : 'UAE · Dubai', desc: language === 'ar' ? 'إصدار سريع للتأشيرة الإلكترونية مع حجز الفندق.' : 'Fast-track e-visa coordinated with hotel booking.' },
                { num: '04', name: language === 'ar' ? 'مصر والعمرة' : 'Egypt & Umrah', desc: language === 'ar' ? 'برامج عائلية وإجراءات مبسطة للمجموعات والأفراد.' : 'Streamlined group and family travel documentation.' },
              ].map((item) => (
                <div key={item.num} className="card-royal rounded-2xl p-6 space-y-3">
                  <span className="font-num text-sm font-bold text-[#F4B52B]">{item.num}.</span>
                  <h3 className="text-lg font-bold text-white">{item.name}</h3>
                  <p className="text-xs text-[#C7D7EF] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ 8. DISCOVER ALGERIA ═══ */}
        <section id="algeria" className="bg-[#041230] py-24 bg-zellige-luxe border-t border-white/10">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-bold tracking-[0.14em] text-[#F58220] mb-2">
                05. DISCOVER ALGERIA
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-white">
                {language === 'ar'
                  ? 'خدمات سياحية فاخرة داخل الجزائر'
                  : language === 'fr'
                  ? 'Circuits & Prestige en Algérie'
                  : 'Curated Experiences Across Algeria'}
              </h2>
              <p className="text-sm sm:text-base text-[#C7D7EF] mt-3 leading-relaxed">
                {language === 'ar'
                  ? 'من سحر خليج الجزائر العاصمة إلى ذهبية كثبان جانت والطاسيلي، ننظم برامج سياحة داخلية واستقبال وفود بمعايير عالمية.'
                  : 'From Algiers Bay heritage weekends to luxury lantern camps in Djanet and Tassili n’Ajjer.'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[
                {
                  img: MEDIA_ASSETS.algiers,
                  title: language === 'ar' ? 'الجزائر العاصمة · القصبة والخليج' : 'Algiers Bay & Historic Casbah',
                  price: 64000,
                  dest: language === 'ar' ? 'الجزائر العاصمة' : 'Algiers',
                },
                {
                  img: MEDIA_ASSETS.sahara,
                  title: language === 'ar' ? 'جانت · مخيمات الطاسيلي الفاخرة' : 'Djanet · Tassili Desert Camp',
                  price: 92000,
                  dest: language === 'ar' ? 'جانت · الطاسيلي' : 'Djanet',
                },
              ].map((card, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: i * 0.08 }}
                  className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#F4B52B]/25"
                >
                  <SafeImage src={card.img} alt={card.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041230]/92 via-[#061B45]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <p className="font-num text-xs text-[#F4B52B] mb-1">
                        {formatCurrency(card.price, settings.currencyMode, settings.eurRate, language)}
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white">{card.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBooking('trip', card.title, card.dest, card.price)}
                      className="px-5 py-2.5 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl whitespace-nowrap cursor-pointer w-fit"
                    >
                      {t.actions.bookNow}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ DEMO TESTIMONIALS ═══ */}
        <section id="reviews" className="bg-[#061B45] py-20 border-t border-white/10">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-white">{t.sections.reviewsTitle}</h2>
                <p className="text-sm text-[#C7D7EF] mt-1.5">{t.sections.reviewsSubtitle}</p>
              </div>
              <p className="text-xs text-[#F4B52B]">{t.demo.testimonialNote}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((item) => (
                <article key={item.id} className="card-royal rounded-2xl p-6 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-1 text-[#F4B52B] mb-4">
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-white/90 leading-relaxed">“{item.quote[language]}”</p>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <p className="text-sm font-bold text-white">{item.author}</p>
                    <p className="text-xs text-[#8FA7CC] mt-0.5">{item.city} · {item.trip[language]}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ 9. CONTACT & EXECUTIVE PORTAL CTA ═══ */}
        <section id="contact" className="bg-[#041230] py-24 border-t border-white/10">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0B3D78] to-[#061B45] border border-[#F4B52B]/35 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3.5 mb-6">
                  <BrandLogo size={60} />
                  <div>
                    <p className="text-base font-extrabold tracking-wide text-white">EAST TRAVEL &amp; TOURISM</p>
                    <p className="text-xs font-bold text-[#F4B52B]">الشرق للخدمات السياحية</p>
                  </div>
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-snug">
                  {t.sections.footerCta}
                </h2>
                <p className="text-sm text-[#C7D7EF] mt-3 leading-relaxed">{t.sections.footerCtaSub}</p>
              </div>

              <div className="mt-8 space-y-3 text-sm text-white/90">
                <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-[#F4B52B] shrink-0" /><span className="font-num">{settings.phone}</span></div>
                <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-[#F4B52B] shrink-0" /><span>{settings.email}</span></div>
                <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-[#F4B52B] shrink-0" /><span>{settings.address[language]}</span></div>
                <div className="flex items-center gap-3"><Clock className="w-4 h-4 text-[#F4B52B] shrink-0" /><span>{settings.workingHours[language]}</span></div>
              </div>

              <button
                type="button"
                onClick={() => setView('login')}
                className="mt-8 w-full py-3.5 text-sm font-bold text-[#061B45] bg-[#F4B52B] hover:bg-[#F58220] hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                {t.hero.secondaryCta}
              </button>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 card-royal rounded-2xl p-8 sm:p-10 flex flex-col justify-between gap-5"
            >
              <div>
                <h3 className="text-xl font-bold text-white">
                  {language === 'ar' ? 'تواصل مباشر مع مستشاري السفر (Demo)' : 'Direct travel concierge inquiry (Demo)'}
                </h3>
                <p className="text-xs text-[#F4B52B] mt-1">{t.demo.disclaimerInline}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 block">
                  <span className="text-xs font-semibold text-[#C7D7EF]">{language === 'ar' ? 'الاسم الكامل' : 'Full name'}</span>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#041230] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F4B52B]"
                  />
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-xs font-semibold text-[#C7D7EF]">{t.labels.email}</span>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#041230] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F4B52B]"
                  />
                </label>
              </div>

              <label className="space-y-1.5 block flex-1">
                <span className="text-xs font-semibold text-[#C7D7EF]">{language === 'ar' ? 'الرسالة أو الوجهة المطلوبة' : 'Message or desired destination'}</span>
                <textarea
                  rows={4}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  className="w-full px-4 py-3 text-sm bg-[#041230] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F4B52B] resize-none"
                />
              </label>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-7 py-3 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors cursor-pointer"
                >
                  {t.search.requestBtn}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* Dark Royal Footer */}
      <footer className="bg-[#020B1F] border-t border-white/10 py-12 text-[#C7D7EF]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <BrandLogo size={50} />
                <div>
                  <p className="text-base font-extrabold text-white tracking-wide">EAST TRAVEL &amp; TOURISM</p>
                  <p className="text-xs font-bold text-[#F4B52B]">الشرق للخدمات السياحية</p>
                </div>
              </div>
              <p className="text-xs text-[#8FA7CC] leading-relaxed max-w-md">{t.demo.banner}</p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-bold text-white mb-3">{t.labels.quickLinks}</p>
              <a href="#destinations" className="block hover:text-[#F4B52B]">{t.nav.destinations}</a>
              <a href="#offers" className="block hover:text-[#F4B52B]">{t.nav.offers}</a>
              <a href="#algeria" className="block hover:text-[#F4B52B]">{language === 'ar' ? 'السياحة داخل الجزائر' : 'Algeria'}</a>
              <button type="button" onClick={() => setView('login')} className="block text-[#F58220] font-bold hover:underline cursor-pointer">
                {t.nav.adminPortal}
              </button>
            </div>
            <div className="md:col-span-4 space-y-3 text-sm">
              <p className="font-bold text-white mb-3">{t.labels.language}</p>
              <div className="inline-flex items-center gap-1 p-1 bg-[#061B45] border border-white/12 rounded-lg">
                {(['ar', 'fr', 'en'] as Language[]).map((lng) => (
                  <button
                    key={lng}
                    type="button"
                    onClick={() => setLanguage(lng)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                      language === lng ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'
                    }`}
                  >
                    {lng === 'ar' ? 'العربية' : lng === 'fr' ? 'Français' : 'English'}
                  </button>
                ))}
              </div>
              <p className="text-xs font-num text-[#8FA7CC] pt-1">{settings.phone}</p>
              <p className="text-xs text-[#8FA7CC]">{settings.email}</p>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8FA7CC]">
            <p>© 2026 EAST TRAVEL &amp; TOURISM — الشرق للخدمات السياحية</p>
            <p className="text-[#F4B52B]">{t.demo.shortLabel}</p>
          </div>
        </div>
      </footer>

      {/* Destination Details Modal */}
      <Modal
        open={Boolean(selectedDest)}
        onClose={() => setSelectedDest(null)}
        title={selectedDest ? selectedDest.name[language] : ''}
        subtitle={
          selectedDest
            ? `${selectedDest.country[language]} · ${selectedDest.durationDays} ${t.labels.days} · ${selectedDest.bestSeason[language]}`
            : ''
        }
      >
        {selectedDest && (
          <div className="space-y-5">
            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/10">
              <SafeImage src={selectedDest.image} alt={selectedDest.name[language]} className="w-full h-full object-cover" />
            </div>
            <p className="text-sm text-[#C7D7EF] leading-relaxed">{selectedDest.summary[language]}</p>
            <div>
              <p className="text-xs font-bold text-[#F4B52B] mb-2.5">{t.labels.highlights}</p>
              <ul className="space-y-2 text-sm text-white/90">
                {selectedDest.highlights.map((h, i) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#F4B52B] shrink-0" />
                    <span>{h[language]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#8FA7CC]">{t.labels.from}</p>
                <p className="text-xl font-bold text-[#F4B52B] font-num">
                  {formatCurrency(selectedDest.startingPriceDzd, settings.currencyMode, settings.eurRate, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const dest = selectedDest;
                  setSelectedDest(null);
                  openBooking('trip', dest.name[language], dest.name[language], dest.startingPriceDzd);
                }}
                className="px-6 py-2.5 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors cursor-pointer"
              >
                {t.actions.bookNow}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <BookingModal
        open={bookingModal.open}
        onClose={() => setBookingModal((prev) => ({ ...prev, open: false }))}
        defaultService={bookingModal.service}
        defaultTitle={bookingModal.title}
        defaultDestination={bookingModal.destination}
        unitPriceDzd={bookingModal.unitPriceDzd}
        defaultDate={searchDate}
        defaultTravelers={searchTravelers}
      />
    </div>
  );
};
