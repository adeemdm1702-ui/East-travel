import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, KeyRound, ShieldAlert, UserCheck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getTranslation, MEDIA_ASSETS } from '../data/translations';
import type { Language, StaffRole } from '../types';
import { BrandLogo } from '../components/common/BrandLogo';
import { SafeImage } from '../components/common/SafeImage';

export const AdminLogin: React.FC = () => {
  const { language, setLanguage, setView, loginDemo } = useApp();
  const t = getTranslation(language);
  const isRtl = language === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  const [email, setEmail] = useState('owner@easttravel.demo');
  const [password, setPassword] = useState('EastDemo2026');
  const [selectedRole, setSelectedRole] = useState<StaffRole>('owner');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(language === 'ar' ? 'يرجى إدخال البريد وكلمة المرور التجريبية.' : 'Please enter demo credentials.');
      return;
    }
    loginDemo(email.trim(), selectedRole);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#041230] text-white">
      {/* Cinematic Left Visual */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#061B45] p-12 flex-col justify-between border-e border-white/10">
        <SafeImage
          src={MEDIA_ASSETS.hero}
          alt="EAST TRAVEL & TOURISM"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#041230] via-[#061B45]/72 to-[#041230]/65" />

        <div className="relative z-10 flex items-center gap-4">
          <BrandLogo size={64} />
          <div>
            <p className="text-xl font-extrabold tracking-wide text-white">EAST TRAVEL &amp; TOURISM</p>
            <p className="text-sm font-bold text-[#F4B52B]">الشرق للخدمات السياحية</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-4">
          <h1 className="font-editorial text-4xl font-bold text-white leading-snug">
            {language === 'ar'
              ? 'مركز قيادة متكامل بمستوى أنظمة الـ SaaS الاحترافية'
              : 'Executive travel operations cockpit in dark royal SaaS design'}
          </h1>
          <p className="text-sm text-[#C7D7EF] leading-relaxed">
            {language === 'ar'
              ? 'إدارة الحجوزات، العملاء، العروض، الوجهات، الفنادق، الطيران، التأشيرات، التقويم، الموظفين والتقارير ببيانات اصطناعية محفوظة محلياً.'
              : 'Manage bookings, CRM, offers, destinations, hotels, flights, visas, calendar, staff, and reports with instant local persistence.'}
          </p>
        </div>

        <p className="relative z-10 text-xs text-[#F4B52B]/90">{t.demo.banner}</p>
      </div>

      {/* Dark Royal Login Form */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 py-10 bg-royal-stage">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center justify-between mb-8">
            <button
              type="button"
              onClick={() => setView('public')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#C7D7EF] hover:text-[#F4B52B] cursor-pointer"
            >
              <BackArrow className="w-4 h-4" />
              {t.actions.backToSite}
            </button>

            <div className="inline-flex items-center gap-1 p-1 bg-[#041230] border border-white/15 rounded-lg">
              {(['ar', 'fr', 'en'] as Language[]).map((lng) => (
                <button
                  key={lng}
                  type="button"
                  onClick={() => setLanguage(lng)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-md cursor-pointer ${
                    language === lng ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'
                  }`}
                >
                  {lng.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="card-royal rounded-2xl p-7 sm:p-8 shadow-2xl shadow-black/40"
          >
            <div className="flex items-center gap-3 mb-6 lg:hidden">
              <BrandLogo size={48} />
              <div>
                <p className="text-sm font-extrabold text-white">EAST TRAVEL &amp; TOURISM</p>
                <p className="text-xs font-bold text-[#F4B52B]">الشرق للخدمات السياحية</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white">
              {language === 'ar' ? 'دخول لوحة التحكم التجريبية' : 'Executive Demo Sign-In'}
            </h2>
            <p className="text-xs text-[#C7D7EF] mt-1.5 leading-relaxed">
              {language === 'ar'
                ? 'حساب تجريبي مخصص لصاحب الوكالة دون ربط بأي حسابات حقيقية.'
                : 'Showcase owner account disconnected from real authentication.'}
            </p>

            <div className="mt-5 p-3.5 rounded-xl bg-[#F58220]/12 border border-[#F58220]/35 flex items-start gap-2.5 text-xs text-[#FBD3B0]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#F58220]" />
              <div className="space-y-1">
                <p className="font-bold text-white">{t.demo.shortLabel}</p>
                <p className="font-num">owner@easttravel.demo · EastDemo2026</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#F4B52B]">{t.labels.email}</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#041230] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F4B52B] font-num"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#F4B52B]">
                  {language === 'ar' ? 'كلمة المرور التجريبية' : 'Demo password'}
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#041230] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F4B52B] font-num"
                />
              </label>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#F4B52B]">
                  {language === 'ar' ? 'الدور التجريبي' : 'Preview role'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'owner', ar: 'صاحب الوكالة', fr: 'Directeur', en: 'Owner' },
                      { key: 'sales', ar: 'مبيعات وحجوزات', fr: 'Ventes', en: 'Sales' },
                      { key: 'visa_officer', ar: 'مسؤول التأشيرات', fr: 'Visas', en: 'Visa Desk' },
                      { key: 'operations', ar: 'العمليات والطيران', fr: 'Opérations', en: 'Operations' },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => {
                        setSelectedRole(r.key);
                        setEmail(
                          r.key === 'owner'
                            ? 'owner@easttravel.demo'
                            : r.key === 'sales'
                            ? 'sales@easttravel.demo'
                            : r.key === 'visa_officer'
                            ? 'visa@easttravel.demo'
                            : 'ops@easttravel.demo'
                        );
                      }}
                      className={`py-2 px-3 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        selectedRole === r.key
                          ? 'bg-[#F4B52B] text-[#061B45] border-[#F4B52B]'
                          : 'bg-[#041230] text-[#C7D7EF] border-white/12 hover:border-[#F4B52B]/40'
                      }`}
                    >
                      {r[language]}
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-xs text-[#FBD3B0] font-medium">{error}</p>}

              <button
                type="submit"
                className="w-full py-3 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                {language === 'ar' ? 'الدخول إلى لوحة التحكم' : 'Enter Admin Dashboard'}
              </button>

              <button
                type="button"
                onClick={() => loginDemo('owner@easttravel.demo', 'owner')}
                className="w-full py-2.5 text-xs font-bold text-[#F4B52B] bg-[#0B3D78]/65 hover:bg-[#0B3D78] border border-[#F4B52B]/35 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                {language === 'ar' ? 'دخول فوري بنقرة واحدة (صاحب الوكالة)' : 'One-click instant owner sign-in'}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
