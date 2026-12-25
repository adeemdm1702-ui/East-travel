import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, ArrowRight, Plus, TrendingUp } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, getTranslation } from '../../data/translations';
import { revenueSeriesData } from '../../data/seedData';
import type { BookingStatus } from '../../types';
import { AnimatedCounter } from '../common/MotionPrimitives';
import { selectCls, StatusLabel } from './AdminHelpers';

const PIE_COLORS = ['#F4B52B', '#F58220', '#3B82F6', '#0B3D78'];

export const OverviewModule: React.FC = () => {
  const {
    language,
    settings,
    bookings,
    customers,
    visas,
    offers,
    updateBookingStatus,
    setAdminModule,
  } = useApp();
  const t = getTranslation(language);
  const DirArrow = language === 'ar' ? ArrowLeft : ArrowRight;

  const stats = useMemo(() => {
    const activeRevenue = bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((acc, b) => acc + b.amountDzd, 0);
    const confirmedCount = bookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').length;
    const pendingVisas = visas.filter((v) => v.status !== 'approved' && v.status !== 'rejected').length;
    const activeOffers = offers.filter((o) => o.active).length;
    return { activeRevenue, confirmedCount, pendingVisas, activeOffers };
  }, [bookings, visas, offers]);

  const chartData = useMemo(
    () =>
      revenueSeriesData.map((row) => ({
        name: row.month[language],
        revenue: Math.round(row.revenue / 1000),
        bookings: row.bookings,
      })),
    [language]
  );

  const serviceBreakdown = useMemo(() => {
    const counts = { trip: 0, hotel: 0, flight: 0, visa: 0 };
    bookings.forEach((b) => {
      counts[b.serviceType] = (counts[b.serviceType] || 0) + 1;
    });
    return [
      { name: t.search.tabs.trip, value: counts.trip },
      { name: t.search.tabs.hotel, value: counts.hotel },
      { name: t.search.tabs.flight, value: counts.flight },
      { name: t.search.tabs.visa, value: counts.visa },
    ].filter((item) => item.value > 0);
  }, [bookings, t]);

  const kpis = [
    {
      label: language === 'ar' ? 'إجمالي المبيعات (Demo)' : 'Total Sales (Demo)',
      num: Math.round(stats.activeRevenue),
      suffix: language === 'ar' ? ' دج' : ' DZD',
      delta: '+18.4%',
      note: language === 'ar' ? 'مقارنة بالشهر الماضي (Demo)' : 'vs last month (Demo)',
      accent: 'text-[#F4B52B]',
    },
    {
      label: language === 'ar' ? 'الحجوزات المؤكدة' : 'Confirmed Bookings',
      num: stats.confirmedCount,
      suffix: '',
      delta: '+12.1%',
      note: language === 'ar' ? `${bookings.filter((b) => b.status === 'pending').length} قيد الانتظار` : `${bookings.filter((b) => b.status === 'pending').length} pending`,
      accent: 'text-white',
    },
    {
      label: language === 'ar' ? 'العملاء المسجلون' : 'Registered Customers',
      num: customers.length,
      suffix: '',
      delta: '+9.6%',
      note: language === 'ar' ? `${customers.filter((c) => c.tier === 'vip').length} عملاء VIP` : `${customers.filter((c) => c.tier === 'vip').length} VIP`,
      accent: 'text-white',
    },
    {
      label: language === 'ar' ? 'ملفات التأشيرة النشطة' : 'Active Visa Files',
      num: stats.pendingVisas,
      suffix: '',
      delta: `${stats.activeOffers} offers`,
      note: language === 'ar' ? 'بانتظار الاستكمال / القبول' : 'in pipeline',
      accent: 'text-[#F58220]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Dark Royal KPI Strip with Animated Counters & Growth Deltas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div
            key={i}
            className="card-royal rounded-2xl p-5 flex flex-col justify-between transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#C7D7EF]">{kpi.label}</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold font-num text-[#4ADE80]">
                <TrendingUp className="w-3 h-3" />
                {kpi.delta}
              </span>
            </div>
            <div className={`text-2xl font-bold mt-3 truncate ${kpi.accent}`}>
              <AnimatedCounter value={kpi.num} suffix={kpi.suffix} duration={900} />
            </div>
            <p className="text-[11px] text-[#8FA7CC] mt-2 font-num">{kpi.note}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-royal rounded-2xl p-5">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'ar' ? 'تطور المداخيل والحجوزات الشهرية (ألف دج)' : 'Monthly Revenue Trend (k DZD)'}
              </h3>
              <p className="text-xs text-[#F4B52B] mt-0.5">{t.demo.badge}</p>
            </div>
            <button
              type="button"
              onClick={() => setAdminModule('reports')}
              className="text-xs font-bold text-[#F4B52B] hover:text-[#F58220] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {t.adminModules.reports}
              <DirArrow className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[265px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="goldRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F4B52B" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#F4B52B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#C7D7EF', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8FA7CC', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#041230',
                    borderRadius: '10px',
                    border: '1px solid rgba(244,181,43,0.35)',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={language === 'ar' ? 'المداخيل (ألف دج)' : 'Revenue (k DZD)'}
                  stroke="#F4B52B"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#goldRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 card-royal rounded-2xl p-5 flex flex-col">
          <h3 className="text-base font-bold text-white mb-1">
            {language === 'ar' ? 'توزيع الحجوزات حسب الخدمة' : 'Bookings by service'}
          </h3>
          <p className="text-xs text-[#F4B52B] mb-3">{t.demo.badge}</p>
          <div className="h-[190px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={serviceBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  stroke="none"
                >
                  {serviceBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#041230',
                    borderRadius: '8px',
                    border: '1px solid rgba(244,181,43,0.35)',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10 mt-auto">
            {serviceBreakdown.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs gap-2">
                <span className="inline-flex items-center gap-1.5 text-[#C7D7EF] truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-bold font-num text-[#F4B52B]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings & Visa Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-royal rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
            <h3 className="text-base font-bold text-white">
              {language === 'ar' ? 'أحدث الحجوزات' : 'Recent bookings'}
            </h3>
            <button
              type="button"
              onClick={() => setAdminModule('bookings')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F58220] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.adminModules.bookings}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#041230]/75 border-b border-white/10 text-xs text-[#8FA7CC]">
                <tr>
                  <th className="px-5 py-3 text-start font-semibold">{language === 'ar' ? 'المرجع' : 'Ref'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'العميل' : 'Customer'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الوجهة' : 'Destination'}</th>
                  <th className="px-4 py-3 text-end font-semibold">{language === 'ar' ? 'المبلغ' : 'Amount'}</th>
                  <th className="px-5 py-3 text-start font-semibold">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {bookings.slice(0, 5).map((bk) => (
                  <tr key={bk.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="px-5 py-3 font-num text-xs font-bold text-[#F4B52B] whitespace-nowrap">
                      {bk.reference}
                    </td>
                    <td className="px-4 py-3 text-white whitespace-nowrap">{bk.customerName}</td>
                    <td className="px-4 py-3 text-[#C7D7EF] whitespace-nowrap">{bk.destination}</td>
                    <td className="px-4 py-3 text-end font-num font-bold text-white whitespace-nowrap">
                      {formatCurrency(bk.amountDzd, 'DZD', settings.eurRate, language)}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={bk.status}
                        onChange={(e) => updateBookingStatus(bk.id, e.target.value as BookingStatus)}
                        className={selectCls}
                      >
                        <option value="pending">{t.status.pending}</option>
                        <option value="confirmed">{t.status.confirmed}</option>
                        <option value="completed">{t.status.completed}</option>
                        <option value="cancelled">{t.status.cancelled}</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 card-royal rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white">
              {language === 'ar' ? 'ملفات التأشيرة المفتوحة' : 'Visa queue'}
            </h3>
            <button
              type="button"
              onClick={() => setAdminModule('visas')}
              className="text-xs font-bold text-[#F4B52B] hover:text-[#F58220] cursor-pointer"
            >
              {t.labels.all}
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {visas.slice(0, 4).map((v) => {
              const docs = Object.values(v.checklist);
              const done = docs.filter(Boolean).length;
              return (
                <div key={v.id} className="pb-3 border-b border-white/10 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white truncate">{v.applicantName}</p>
                    <StatusLabel status={v.status} language={language} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#8FA7CC] mt-1">
                    <span>{v.targetCountry}</span>
                    <span className="font-num text-[#F4B52B]">{done}/{docs.length} docs</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
