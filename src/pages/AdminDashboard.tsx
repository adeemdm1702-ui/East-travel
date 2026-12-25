import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  Compass,
  ExternalLink,
  FileCheck2,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  Settings,
  Shield,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getTranslation } from '../data/translations';
import type { AdminModule, Language } from '../types';
import { BrandLogo } from '../components/common/BrandLogo';
import { OverviewModule } from '../components/admin/OverviewModule';
import { BookingsModule } from '../components/admin/BookingsModule';
import { CustomersModule } from '../components/admin/CustomersModule';
import { OffersModule } from '../components/admin/OffersModule';
import { FlightsModule, HotelsModule, VisasModule } from '../components/admin/OperationsModules';
import {
  ActivityLogModule,
  CalendarModule,
  NotificationsModule,
  ReportsModule,
  SettingsModule,
  StaffModule,
} from '../components/admin/GovernanceModules';

const NAV_ITEMS: { key: AdminModule; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'dashboard', icon: LayoutDashboard },
  { key: 'bookings', icon: Ticket },
  { key: 'customers', icon: Users },
  { key: 'offers', icon: Compass },
  { key: 'hotels', icon: Building2 },
  { key: 'flights', icon: Plane },
  { key: 'visas', icon: FileCheck2 },
  { key: 'calendar', icon: Calendar },
  { key: 'staff', icon: Shield },
  { key: 'reports', icon: BarChart3 },
  { key: 'notifications', icon: Bell },
  { key: 'activity', icon: History },
  { key: 'settings', icon: Settings },
];

export const AdminDashboard: React.FC = () => {
  const {
    language,
    setLanguage,
    settings,
    adminModule,
    setAdminModule,
    session,
    logoutDemo,
    setView,
    notifications,
  } = useApp();
  const t = getTranslation(language);
  const isRtl = language === 'ar';

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderModule = () => {
    switch (adminModule) {
      case 'dashboard': return <OverviewModule />;
      case 'bookings': return <BookingsModule />;
      case 'customers': return <CustomersModule />;
      case 'offers': return <OffersModule />;
      case 'hotels': return <HotelsModule />;
      case 'flights': return <FlightsModule />;
      case 'visas': return <VisasModule />;
      case 'calendar': return <CalendarModule />;
      case 'staff': return <StaffModule />;
      case 'reports': return <ReportsModule />;
      case 'notifications': return <NotificationsModule />;
      case 'activity': return <ActivityLogModule />;
      case 'settings': return <SettingsModule />;
      default: return <OverviewModule />;
    }
  };

  const SidebarContent = (
    <div className="h-full flex flex-col bg-[#041230] text-white border-e border-white/10">
      <div className="h-[78px] px-5 flex items-center gap-3 border-b border-white/10 shrink-0">
        <BrandLogo size={44} />
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-wide text-white truncate">EAST TRAVEL &amp; TOURISM</p>
          <p className="text-[11px] font-bold text-[#F4B52B] truncate">الشرق للخدمات السياحية</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ key, icon: Icon }) => {
          const active = adminModule === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setAdminModule(key);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B3D78] text-white border border-[#F4B52B]/35 shadow-sm'
                  : 'text-[#C7D7EF] hover:text-white hover:bg-white/[0.06] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F4B52B]' : 'text-[#8FA7CC]'}`} />
                <span className="truncate">{t.adminModules[key]}</span>
              </span>
              {key === 'notifications' && unreadCount > 0 && (
                <span className="font-num text-[11px] font-bold bg-[#F58220] text-white px-1.5 py-0.5 rounded-md">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
        <div className="px-3.5 py-2.5 rounded-xl bg-[#0B3D78]/45 border border-white/10 text-xs">
          <p className="font-bold text-white truncate">{session?.name || 'Demo Owner'}</p>
          <p className="text-[#F4B52B] truncate">{session?.roleLabel[language] || t.demo.shortLabel}</p>
        </div>
        <button
          type="button"
          onClick={logoutDemo}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold text-[#C7D7EF] hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {t.actions.signOut}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-royal-stage text-white">
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="absolute inset-0 bg-[#020B1F]/80 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: isRtl ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '100%' : '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute top-0 bottom-0 ${isRtl ? 'right-0' : 'left-0'} w-72 shadow-2xl`}
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close sidebar"
                className={`absolute top-5 ${isRtl ? 'left-4' : 'right-4'} z-10 p-2 rounded-lg text-white/80 hover:bg-white/10`}
              >
                <X className="w-5 h-5" />
              </button>
              {SidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[78px] bg-[#041230]/85 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg border border-white/15 text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#8FA7CC]">
                <Activity className="w-3.5 h-3.5 text-[#F4B52B] shrink-0" />
                <span className="truncate">{settings.name[language]}</span>
                <span aria-hidden="true">/</span>
                <span className="text-[#F4B52B] font-semibold truncate">{t.adminModules[adminModule]}</span>
              </div>
              <h1 className="text-lg font-bold text-white truncate">{t.adminModules[adminModule]}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-1 p-1 bg-[#061B45] border border-white/12 rounded-lg">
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

            <button
              type="button"
              onClick={() => setAdminModule('notifications')}
              aria-label={t.adminModules.notifications}
              className="relative w-10 h-10 rounded-lg bg-[#061B45] border border-white/12 flex items-center justify-center text-white hover:border-[#F4B52B] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 font-num text-[10px] font-bold bg-[#F58220] text-white w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setView('public')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#061B45] bg-[#F4B52B] hover:bg-[#F58220] hover:text-white rounded-lg whitespace-nowrap cursor-pointer transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.actions.backToSite}</span>
            </button>
          </div>
        </header>

        <div className="px-4 sm:px-8 pt-4">
          <div className="px-4 py-2 rounded-xl bg-[#F58220]/12 border border-[#F58220]/30 text-[11px] text-[#FBD3B0]">
            {t.demo.banner}
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={adminModule}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
