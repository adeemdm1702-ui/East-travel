
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, KeyRound, ShieldAlert } from 'lucide-react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useApp } from '../contexts/AppContext';
import { getTranslation, MEDIA_ASSETS } from '../data/translations';
import type { Language, StaffRole } from '../types';
import { BrandLogo } from '../components/common/BrandLogo';
import { SafeImage } from '../components/common/SafeImage';

const validRoles: StaffRole[] = [
  'owner',
  'operations',
  'sales',
  'visa_officer',
  'finance',
];

export const AdminLogin: React.FC = () => {
  const { language, setLanguage, setView, loginDemo } = useApp();
  const t = getTranslation(language);
  const isRtl = language === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError(
        language === 'ar'
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
          : 'Please enter your email and password.'
      );
      return;
    }

    setLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const profileRef = doc(db, 'staff_users', credential.user.uid);
      const profileSnapshot = await getDoc(profileRef);

      if (!profileSnapshot.exists()) {
        await signOut(auth);
        throw new Error('PROFILE_NOT_FOUND');
      }

      const profile = profileSnapshot.data();

      if (profile.active !== true) {
        await signOut(auth);
        throw new Error('ACCOUNT_DISABLED');
      }

      if (!validRoles.includes(profile.role as StaffRole)) {
        await signOut(auth);
        throw new Error('INVALID_ROLE');
      }

      loginDemo(
        credential.user.email || email.trim(),
        profile.role as StaffRole,
        profile.name || credential.user.displayName || 'EAST TRAVEL'
      );
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String(err.code)
          : '';

      const message =
        err instanceof Error ? err.message : '';

      if (code.includes('auth/invalid-credential') ||
          code.includes('auth/wrong-password') ||
          code.includes('auth/user-not-found')) {
        setError(
          language === 'ar'
            ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
            : 'Invalid email or password.'
        );
      } else if (code.includes('auth/too-many-requests')) {
        setError(
          language === 'ar'
            ? 'محاولات كثيرة. حاول لاحقاً.'
            : 'Too many attempts. Please try again later.'
        );
      } else if (message === 'PROFILE_NOT_FOUND') {
        setError(
          language === 'ar'
            ? 'الحساب غير مربوط بملف موظف. اتصل بصاحب النظام.'
            : 'No staff profile is linked to this account.'
        );
      } else if (message === 'ACCOUNT_DISABLED') {
        setError(
          language === 'ar'
            ? 'هذا الحساب غير نشط.'
            : 'This account is inactive.'
        );
      } else if (message === 'INVALID_ROLE') {
        setError(
          language === 'ar'
            ? 'صلاحيات هذا الحساب غير صالحة.'
            : 'This account has an invalid role.'
        );
      } else {
        setError(
          language === 'ar'
            ? 'تعذر تسجيل الدخول. تحقق من الاتصال وحاول مجدداً.'
            : 'Sign-in failed. Check your connection and try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#041230] text-white">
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
              ? 'إدارة الحجوزات والعملاء والعروض والوجهات والفنادق والطيران والتأشيرات والموظفين والتقارير.'
              : 'Manage bookings, customers, offers, destinations, hotels, flights, visas, staff, and reports.'}
          </p>
        </div>

        <p className="relative z-10 text-xs text-[#F4B52B]/90">
          EAST TRAVEL · SECURE MANAGEMENT
        </p>
      </div>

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
                    language === lng
                      ? 'bg-[#F4B52B] text-[#061B45]'
                      : 'text-[#C7D7EF]'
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
              {language === 'ar' ? 'الدخول إلى لوحة التحكم' : 'Secure Admin Sign-In'}
            </h2>
            <p className="text-xs text-[#C7D7EF] mt-1.5 leading-relaxed">
              {language === 'ar'
                ? 'دخول آمن باستخدام حساب الوكالة المعتمد.'
                : 'Secure access using your authorized agency account.'}
            </p>

            <div className="mt-5 p-3.5 rounded-xl bg-[#0B3D78]/35 border border-[#F4B52B]/25 flex items-start gap-2.5 text-xs text-[#C7D7EF]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#F4B52B]" />
              <p>
                {language === 'ar'
                  ? 'الدخول متاح للحسابات المسجلة والمفعّلة من طرف إدارة الوكالة.'
                  : 'Access is limited to accounts registered and activated by the agency.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#F4B52B]">
                  {t.labels.email}
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                  className="w-full px-4 py-2.5 text-sm bg-[#041230] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F4B52B] font-num"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#F4B52B]">
                  {language === 'ar' ? 'كلمة المرور' : 'Password'}
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="w-full px-4 py-2.5 text-sm bg-[#041230] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#F4B52B] font-num"
                />
              </label>

              {error && (
                <p className="text-xs text-[#FBD3B0] font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] disabled:opacity-60 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                {loading
                  ? (language === 'ar' ? 'جارٍ التحقق...' : 'Verifying...')
                  : (language === 'ar' ? 'الدخول إلى لوحة التحكم' : 'Enter Admin Dashboard')}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
