import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCheck, ChevronLeft, ChevronRight, Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getTranslation } from '../../data/translations';
import { revenueSeriesData } from '../../data/seedData';
import type { CalendarEvent, CurrencyMode, Language, StaffMember, StaffRole } from '../../types';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/StateViews';
import { exportToCsv, inputCls, labelCls } from './AdminHelpers';

/* ── Calendar ── */
export const CalendarModule: React.FC = () => {
  const { language, calendarEvents, addCalendarEvent, deleteCalendarEvent } = useApp();
  const t = getTranslation(language);

  const [monthOffset, setMonthOffset] = useState(0);
  const displayDate = new Date(2026, 11 + monthOffset, 1);
  const year = displayDate.getFullYear();
  const month = displayDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const pad = (n: number) => String(n).padStart(2, '0');

  const [selectedDay, setSelectedDay] = useState(`${year}-${pad(month + 1)}-18`);
  const [modalOpen, setModalOpen] = useState(false);
  const [evForm, setEvForm] = useState({ title: '', date: `${year}-${pad(month + 1)}-20`, type: 'trip' as CalendarEvent['type'], details: '' });

  const dayEvents = calendarEvents.filter((e) => e.date === selectedDay);
  const monthLabel = displayDate.toLocaleDateString(language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', year: 'numeric' });

  const eventTone = (type: CalendarEvent['type']) => {
    if (type === 'flight') return 'bg-[#3B82F6]/25 text-[#93C5FD]';
    if (type === 'visa') return 'bg-[#F58220]/25 text-[#FDBA74]';
    if (type === 'hotel') return 'bg-[#F4B52B]/25 text-[#F4B52B]';
    return 'bg-[#0B3D78] text-white';
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className="xl:col-span-8 card-royal rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-white">{monthLabel}</h3>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMonthOffset((m) => m - 1)} className="p-2 rounded-lg bg-[#041230] border border-white/15 text-white hover:border-[#F4B52B] cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
            <button type="button" onClick={() => setMonthOffset((m) => m + 1)} className="p-2 rounded-lg bg-[#041230] border border-white/15 text-white hover:border-[#F4B52B] cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
            <button type="button" onClick={() => { setEvForm({ ...evForm, date: selectedDay }); setModalOpen(true); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              {t.actions.add}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#8FA7CC] mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (<div key={d} className="py-1">{d}</div>))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstDay }).map((_, i) => (<div key={`b-${i}`} className="h-20 rounded-lg bg-white/[0.02]" />))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateStr = `${year}-${pad(month + 1)}-${pad(dayNum)}`;
            const evs = calendarEvents.filter((e) => e.date === dateStr);
            const active = dateStr === selectedDay;
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDay(dateStr)}
                className={`h-20 p-1.5 rounded-lg border text-start flex flex-col justify-between transition-colors cursor-pointer ${
                  active ? 'border-[#F4B52B] bg-[#F4B52B]/12' : 'border-white/10 bg-[#041230]/55 hover:border-white/30'
                }`}
              >
                <span className={`font-num text-xs font-bold ${active ? 'text-[#F4B52B]' : 'text-[#C7D7EF]'}`}>{dayNum}</span>
                <div className="space-y-0.5 overflow-hidden">
                  {evs.slice(0, 2).map((ev) => (
                    <div key={ev.id} className={`text-[10px] font-semibold px-1 py-0.5 rounded truncate ${eventTone(ev.type)}`}>{ev.title}</div>
                  ))}
                  {evs.length > 2 && <span className="text-[10px] text-[#8FA7CC] font-num">+{evs.length - 2}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="xl:col-span-4 card-royal rounded-2xl p-5">
        <h4 className="text-sm font-bold text-white mb-1">{language === 'ar' ? 'مواعيد اليوم المحدد' : 'Scheduled events'}</h4>
        <p className="text-xs text-[#F4B52B] font-num mb-4">{selectedDay}</p>
        {dayEvents.length === 0 ? (
          <EmptyState
            title={language === 'ar' ? 'لا توجد رحلات بهذا اليوم' : 'No events'}
            subtitle={language === 'ar' ? 'أضف رحلة أو موعد تأشيرة جديد.' : 'Schedule a departure or visa appointment.'}
            actionLabel={t.actions.add}
            onAction={() => { setEvForm({ ...evForm, date: selectedDay }); setModalOpen(true); }}
          />
        ) : (
          <div className="space-y-3">
            {dayEvents.map((ev) => (
              <div key={ev.id} className="p-3.5 rounded-xl border border-white/10 bg-[#041230] space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${eventTone(ev.type)}`}>{ev.type}</span>
                  <button type="button" onClick={() => deleteCalendarEvent(ev.id)} className="text-[#8FA7CC] hover:text-[#F58220] cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <p className="text-sm font-bold text-white">{ev.title}</p>
                <p className="text-xs text-[#C7D7EF]">{ev.details}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${t.actions.add} (${t.adminModules.calendar})`}>
        <form onSubmit={(e) => { e.preventDefault(); if (!evForm.title.trim()) return; addCalendarEvent(evForm); setSelectedDay(evForm.date); setModalOpen(false); }} className="space-y-4">
          <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'عنوان الموعد' : 'Title'} *</span><input className={inputCls} value={evForm.title} onChange={(e) => setEvForm({ ...evForm, title: e.target.value })} required /></label>
          <div className="grid grid-cols-2 gap-3.5">
            <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'التاريخ' : 'Date'}</span><input type="date" className={`${inputCls} font-num`} value={evForm.date} onChange={(e) => setEvForm({ ...evForm, date: e.target.value })} /></label>
            <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'النوع' : 'Type'}</span><select className={inputCls} value={evForm.type} onChange={(e) => setEvForm({ ...evForm, type: e.target.value as CalendarEvent['type'] })}><option value="trip">{t.search.tabs.trip}</option><option value="flight">{t.search.tabs.flight}</option><option value="hotel">{t.search.tabs.hotel}</option><option value="visa">{t.search.tabs.visa}</option></select></label>
          </div>
          <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'تفاصيل' : 'Details'}</span><textarea rows={2} className={inputCls} value={evForm.details} onChange={(e) => setEvForm({ ...evForm, details: e.target.value })} /></label>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ── Staff ── */
export const StaffModule: React.FC = () => {
  const { language, staff, addStaff, updateStaff, deleteStaff } = useApp();
  const t = getTranslation(language);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: 'member@easttravel.demo', role: 'sales' as StaffRole, department: 'المبيعات والحجوزات' });
  const permKeys: (keyof StaffMember['permissions'])[] = ['bookings', 'customers', 'offers', 'visas', 'reports', 'settings'];

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">
          <Plus className="w-3.5 h-3.5" />{t.actions.add}
        </button>
      </div>
      <div className="card-royal rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#041230]/80 border-b border-white/10 text-xs text-[#8FA7CC]">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الموظف' : 'Member'}</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الدور' : 'Role'}</th>
                {permKeys.map((pk) => (<th key={pk} className="px-3 py-3 text-center font-semibold capitalize">{pk}</th>))}
                <th className="px-4 py-3 text-end font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {staff.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.04]">
                  <td className="px-4 py-3 whitespace-nowrap"><p className="font-semibold text-white">{m.fullName}</p><p className="text-[11px] text-[#8FA7CC]">{m.email} · {m.department}</p></td>
                  <td className="px-4 py-3 text-xs font-bold text-[#F4B52B] capitalize whitespace-nowrap">{m.role}</td>
                  {permKeys.map((pk) => (
                    <td key={pk} className="px-3 py-3 text-center">
                      <input type="checkbox" checked={m.permissions[pk]} onChange={() => updateStaff(m.id, { permissions: { ...m.permissions, [pk]: !m.permissions[pk] } })} className="w-4 h-4 accent-[#F4B52B] cursor-pointer" />
                    </td>
                  ))}
                  <td className="px-4 py-3 text-end">
                    {m.role !== 'owner' && <button type="button" onClick={() => deleteStaff(m.id)} className="p-1.5 text-[#C7D7EF] hover:text-[#F58220] cursor-pointer"><Trash2 className="w-4 h-4" /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`${t.actions.add} (${t.adminModules.staff})`}>
        <form onSubmit={(e) => { e.preventDefault(); if (!form.fullName.trim()) return; addStaff({ ...form, active: true, permissions: { bookings: true, customers: true, offers: form.role === 'owner' || form.role === 'sales', visas: form.role === 'visa_officer', reports: form.role === 'finance', settings: false } }); setOpen(false); }} className="space-y-4">
          <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'الاسم الكامل' : 'Full name'} *</span><input className={inputCls} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></label>
          <div className="grid grid-cols-2 gap-3.5">
            <label className="space-y-1 block"><span className={labelCls}>{t.labels.email}</span><input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'الدور' : 'Role'}</span><select className={inputCls} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}><option value="sales">Sales</option><option value="operations">Operations</option><option value="visa_officer">Visa Specialist</option><option value="finance">Finance</option></select></label>
          </div>
          <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'القسم' : 'Department'}</span><input className={inputCls} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></label>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ── Reports ── */
export const ReportsModule: React.FC = () => {
  const { language, bookings } = useApp();
  const t = getTranslation(language);
  const [range, setRange] = useState<'quarter' | 'half' | 'year'>('half');

  const filteredSeries = useMemo(() => {
    const slice = range === 'quarter' ? revenueSeriesData.slice(-3) : revenueSeriesData;
    return slice.map((r) => ({ name: r.month[language], revenue: Math.round(r.revenue / 1000), bookings: r.bookings, visas: r.visas }));
  }, [range, language]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#041230] border border-white/12 rounded-xl">
          {([
            { key: 'quarter', label: language === 'ar' ? 'آخر 3 أشهر' : 'Last 3 months' },
            { key: 'half', label: language === 'ar' ? 'نصف سنوي' : '6 Months' },
            { key: 'year', label: language === 'ar' ? 'تراكمي' : 'Full view' },
          ] as const).map((item) => (
            <button key={item.key} type="button" onClick={() => setRange(item.key)} className={`px-3.5 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${range === item.key ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'}`}>
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => exportToCsv('east-travel-financial-report-demo.csv', ['Month', 'Revenue (k DZD)', 'Bookings', 'Visas'], filteredSeries.map((r) => [r.name, r.revenue, r.bookings, r.visas]))}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] rounded-lg cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          {t.actions.exportCsv}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-royal rounded-2xl p-5">
          <h3 className="text-base font-bold text-white mb-4">{language === 'ar' ? 'مقارنة المداخيل الشهرية (ألف دج)' : 'Monthly revenue (k DZD)'}</h3>
          <div className="h-[280px]" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#C7D7EF', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8FA7CC', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#041230', borderRadius: '8px', border: '1px solid rgba(244,181,43,0.35)', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="revenue" fill="#F4B52B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card-royal rounded-2xl p-5">
          <h3 className="text-base font-bold text-white mb-4">{language === 'ar' ? 'حجم الحجوزات والتأشيرات' : 'Bookings vs Visa files'}</h3>
          <div className="h-[280px]" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#C7D7EF', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8FA7CC', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#041230', borderRadius: '8px', border: '1px solid rgba(244,181,43,0.35)', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="bookings" name="Bookings" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="visas" name="Visas" fill="#F58220" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-royal rounded-xl p-4 text-xs text-[#C7D7EF] flex flex-wrap items-center justify-between gap-3">
        <span>{t.demo.banner}</span>
        <span className="font-num font-bold text-[#F4B52B]">{bookings.length} records in active session</span>
      </div>
    </div>
  );
};

/* ── Notifications ── */
export const NotificationsModule: React.FC = () => {
  const { language, notifications, markNotificationRead, markAllNotificationsRead, deleteNotification, setAdminModule } = useApp();
  const t = getTranslation(language);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const items = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#041230] border border-white/12 rounded-xl">
          <button type="button" onClick={() => setFilter('all')} className={`px-3.5 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${filter === 'all' ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'}`}>{t.labels.all} ({notifications.length})</button>
          <button type="button" onClick={() => setFilter('unread')} className={`px-3.5 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${filter === 'unread' ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'}`}>{language === 'ar' ? 'غير مقروءة' : 'Unread'} ({notifications.filter((n) => !n.read).length})</button>
        </div>
        <button type="button" onClick={markAllNotificationsRead} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#F4B52B] bg-[#041230] border border-[#F4B52B]/30 rounded-lg cursor-pointer">
          <CheckCheck className="w-4 h-4" />{t.actions.markAllRead}
        </button>
      </div>
      <div className="card-royal rounded-2xl divide-y divide-white/10">
        {items.length === 0 ? (
          <EmptyState title={t.labels.emptyTitle} subtitle={t.labels.emptySub} />
        ) : (
          items.map((n) => (
            <div key={n.id} className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${!n.read ? 'bg-[#F4B52B]/6' : ''}`}>
              <div>
                <p className="text-sm font-bold text-white">{n.title[language]}</p>
                <p className="text-xs text-[#C7D7EF] mt-0.5">{n.message[language]}</p>
                <p className="text-[11px] font-num text-[#8FA7CC] mt-1">{n.createdAt}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => { markNotificationRead(n.id); setAdminModule(n.targetModule); }} className="px-3 py-1.5 text-xs font-bold text-[#061B45] bg-[#F4B52B] rounded-lg cursor-pointer">{t.actions.viewDetails}</button>
                <button type="button" onClick={() => deleteNotification(n.id)} className="p-1.5 text-[#C7D7EF] hover:text-[#F58220] cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* ── Activity Log ── */
export const ActivityLogModule: React.FC = () => {
  const { language, activityLogs } = useApp();
  const [query, setQuery] = useState('');
  const filtered = activityLogs.filter((l) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return l.action.toLowerCase().includes(q) || l.actor.toLowerCase().includes(q) || l.target.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={language === 'ar' ? 'ابحث في سجل النشاطات...' : 'Search activity...'} className={`${inputCls} max-w-md`} />
      <div className="card-royal rounded-2xl divide-y divide-white/8">
        {filtered.map((log) => (
          <div key={log.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
            <div>
              <p className="font-semibold text-white">{log.action}</p>
              <p className="text-xs text-[#8FA7CC]">{log.actor} · {log.role} · {log.target}</p>
            </div>
            <span className="font-num text-xs text-[#F4B52B] whitespace-nowrap">{log.timestamp}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Settings ── */
export const SettingsModule: React.FC = () => {
  const { language, settings, updateSettings, resetDemoData, pushToast } = useApp();
  const t = getTranslation(language);
  const [form, setForm] = useState(settings);

  return (
    <form onSubmit={(e) => { e.preventDefault(); updateSettings(form); }} className="max-w-3xl space-y-6">
      <div className="card-royal rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white">{language === 'ar' ? 'إعدادات الوكالة ومعلومات الاتصال (تحديث فوري)' : 'Agency identity & live settings'}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1"><span className={labelCls}>اسم الوكالة (AR)</span><input className={inputCls} value={form.name.ar} onChange={(e) => setForm({ ...form, name: { ...form.name, ar: e.target.value } })} /></label>
          <label className="space-y-1"><span className={labelCls}>Official Name (EN/FR)</span><input className={inputCls} value={form.name.en} onChange={(e) => setForm({ ...form, name: { ...form.name, en: e.target.value, fr: e.target.value } })} /></label>
          <label className="space-y-1"><span className={labelCls}>{t.labels.phone}</span><input className={`${inputCls} font-num`} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label className="space-y-1"><span className={labelCls}>{t.labels.email}</span><input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="space-y-1 sm:col-span-2"><span className={labelCls}>{t.labels.address} (AR)</span><input className={inputCls} value={form.address.ar} onChange={(e) => setForm({ ...form, address: { ...form.address, ar: e.target.value } })} /></label>
          <label className="space-y-1"><span className={labelCls}>{t.labels.workingHours}</span><input className={inputCls} value={form.workingHours.ar} onChange={(e) => setForm({ ...form, workingHours: { ...form.workingHours, ar: e.target.value } })} /></label>
          <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'سعر صرف اليورو (Demo)' : 'Demo EUR rate'}</span><input type="number" className={`${inputCls} font-num`} value={form.eurRate} onChange={(e) => setForm({ ...form, eurRate: Number(e.target.value) || 245 })} /></label>
          <label className="space-y-1"><span className={labelCls}>{t.labels.language}</span><select className={inputCls} value={form.defaultLanguage} onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as Language })}><option value="ar">العربية (RTL)</option><option value="fr">Français (LTR)</option><option value="en">English (LTR)</option></select></label>
          <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'العملة' : 'Currency'}</span><select className={inputCls} value={form.currencyMode} onChange={(e) => setForm({ ...form, currencyMode: e.target.value as CurrencyMode })}><option value="BOTH">DZD + EUR</option><option value="DZD">DZD</option><option value="EUR">EUR</option></select></label>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-[#F4B52B] pt-2">
          <input type="checkbox" checked={form.showDemoBanner} onChange={(e) => setForm({ ...form, showDemoBanner: e.target.checked })} className="accent-[#F4B52B]" />
          {language === 'ar' ? 'إظهار تنبيه الوضع التجريبي في الموقع' : 'Show Demo Mode notice'}
        </label>
        <div className="flex justify-end pt-3 border-t border-white/10">
          <button type="submit" className="px-6 py-2.5 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer">{t.actions.save}</button>
        </div>
      </div>

      <div className="bg-[#F58220]/12 rounded-2xl border border-[#F58220]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-white">{t.demo.resetBtn}</p>
          <p className="text-xs text-[#FBD3B0] mt-0.5">{t.demo.banner}</p>
        </div>
        <button type="button" onClick={() => { resetDemoData(); pushToast(language === 'ar' ? 'تمت استعادة البيانات الافتراضية' : 'Demo reset complete', 'info'); }} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg whitespace-nowrap cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" />
          {t.demo.resetBtn}
        </button>
      </div>
    </form>
  );
};
