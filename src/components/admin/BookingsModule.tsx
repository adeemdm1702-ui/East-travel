import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Printer, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, getTranslation } from '../../data/translations';
import type { Booking, BookingStatus, ServiceType } from '../../types';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/StateViews';
import { BrandLogo } from '../common/BrandLogo';
import { exportToCsv, inputCls, labelCls, selectCls, StatusLabel } from './AdminHelpers';

export const BookingsModule: React.FC = () => {
  const {
    language,
    settings,
    bookings,
    customers,
    addBooking,
    updateBooking,
    updateBookingStatus,
    deleteBooking,
  } = useApp();
  const t = getTranslation(language);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [serviceFilter, setServiceFilter] = useState<'all' | ServiceType>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [voucher, setVoucher] = useState<Booking | null>(null);

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    serviceType: 'trip' as ServiceType,
    itemTitle: '',
    destination: '',
    departureDate: '2026-05-15',
    returnDate: '2026-05-22',
    travelers: 2,
    amountDzd: 150000,
    paidDzd: 0,
    status: 'pending' as BookingStatus,
    paymentNote: '',
  });

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && b.serviceType !== serviceFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.reference.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.destination.toLowerCase().includes(q) ||
          b.itemTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, statusFilter, serviceFilter, search]);

  const openAdd = () => {
    setEditing(null);
    const firstCust = customers[0];
    setForm({
      customerName: firstCust?.fullName || '',
      customerPhone: firstCust?.phone || '+213 550 00 00 00',
      customerEmail: firstCust?.email || 'client@demo.example',
      serviceType: 'trip',
      itemTitle: language === 'ar' ? 'إسطنبول البوسفور الكلاسيكية' : 'Istanbul Bosphorus',
      destination: language === 'ar' ? 'إسطنبول' : 'Istanbul',
      departureDate: '2026-05-18',
      returnDate: '2026-05-25',
      travelers: 2,
      amountDzd: 298000,
      paidDzd: 100000,
      status: 'pending',
      paymentNote: 'حجز مسجل من لوحة الإدارة (Demo)',
    });
    setModalOpen(true);
  };

  const openEdit = (bk: Booking) => {
    setEditing(bk);
    setForm({
      customerName: bk.customerName,
      customerPhone: bk.customerPhone,
      customerEmail: bk.customerEmail,
      serviceType: bk.serviceType,
      itemTitle: bk.itemTitle,
      destination: bk.destination,
      departureDate: bk.departureDate,
      returnDate: bk.returnDate,
      travelers: bk.travelers,
      amountDzd: bk.amountDzd,
      paidDzd: bk.paidDzd,
      status: bk.status,
      paymentNote: bk.paymentNote,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.itemTitle.trim()) return;
    if (editing) {
      updateBooking(editing.id, form);
    } else {
      addBooking({
        ...form,
        customerId: customers.find((c) => c.fullName === form.customerName)?.id || `cust-${Date.now()}`,
      });
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    exportToCsv(
      'east-travel-bookings-demo.csv',
      ['Ref', 'Customer', 'Phone', 'Service', 'Destination', 'Departure', 'Travelers', 'Amount DZD', 'Paid DZD', 'Status'],
      filtered.map((b) => [b.reference, b.customerName, b.customerPhone, b.serviceType, b.destination, b.departureDate, b.travelers, b.amountDzd, b.paidDzd, b.status])
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className={`w-4 h-4 text-[#F4B52B] absolute top-1/2 -translate-y-1/2 ${language === 'ar' ? 'right-3.5' : 'left-3.5'}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.actions.searchPlaceholder}
            className={`${inputCls} ${language === 'ar' ? 'pr-10' : 'pl-10'}`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value as 'all' | ServiceType)} className={selectCls}>
            <option value="all">{t.labels.all}</option>
            <option value="trip">{t.search.tabs.trip}</option>
            <option value="hotel">{t.search.tabs.hotel}</option>
            <option value="flight">{t.search.tabs.flight}</option>
            <option value="visa">{t.search.tabs.visa}</option>
          </select>
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#F4B52B] bg-[#041230] border border-[#F4B52B]/30 hover:bg-[#0B3D78] rounded-lg cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            {t.actions.exportCsv}
          </button>
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer">
            <Plus className="w-3.5 h-3.5" />
            {t.actions.add}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#041230] border border-white/12 rounded-xl w-fit">
        {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              statusFilter === st ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF] hover:text-white'
            }`}
          >
            {st === 'all' ? t.labels.all : t.status[st]}
          </button>
        ))}
      </div>

      <div className="card-royal rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState title={t.labels.emptyTitle} subtitle={t.labels.emptySub} actionLabel={t.actions.add} onAction={openAdd} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#041230]/80 border-b border-white/10 text-xs text-[#8FA7CC]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'المرجع' : 'Ref'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'العميل' : 'Customer'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الخدمة والوجهة' : 'Service / Dest'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'المغادرة' : 'Departure'}</th>
                  <th className="px-4 py-3 text-end font-semibold">{language === 'ar' ? 'المبلغ' : 'Total'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="px-4 py-3 text-end font-semibold">{language === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filtered.map((bk) => (
                  <tr key={bk.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="px-4 py-3 font-num text-xs font-bold text-[#F4B52B] whitespace-nowrap">{bk.reference}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold text-white">{bk.customerName}</p>
                      <p className="text-[11px] text-[#8FA7CC] font-num">{bk.travelers} pax · {bk.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-white font-medium max-w-[240px] truncate">{bk.itemTitle}</p>
                      <p className="text-[11px] text-[#8FA7CC]">{t.search.tabs[bk.serviceType]} · {bk.destination}</p>
                    </td>
                    <td className="px-4 py-3 font-num text-xs text-[#C7D7EF] whitespace-nowrap">{bk.departureDate}</td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      <p className="font-num font-bold text-[#F4B52B] text-xs">{formatCurrency(bk.amountDzd, 'DZD', settings.eurRate, language)}</p>
                      <p className="font-num text-[11px] text-[#8FA7CC]">{language === 'ar' ? 'مدفوع:' : 'Paid:'} {formatCurrency(bk.paidDzd, 'DZD', settings.eurRate, language)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select value={bk.status} onChange={(e) => updateBookingStatus(bk.id, e.target.value as BookingStatus)} className={selectCls}>
                        <option value="pending">{t.status.pending}</option>
                        <option value="confirmed">{t.status.confirmed}</option>
                        <option value="completed">{t.status.completed}</option>
                        <option value="cancelled">{t.status.cancelled}</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button type="button" onClick={() => setVoucher(bk)} className="p-1.5 rounded-md text-[#C7D7EF] hover:text-[#F4B52B] hover:bg-white/10 cursor-pointer"><Printer className="w-4 h-4" /></button>
                        <button type="button" onClick={() => openEdit(bk)} className="p-1.5 rounded-md text-[#C7D7EF] hover:text-[#F4B52B] hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                        <button type="button" onClick={() => deleteBooking(bk.id)} className="p-1.5 rounded-md text-[#C7D7EF] hover:text-[#F58220] hover:bg-[#F58220]/15 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `${t.actions.edit} — ${editing.reference}` : `${t.actions.add} (${t.adminModules.bookings})`}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'العميل' : 'Customer'} *</span><input className={inputCls} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{t.labels.phone}</span><input className={`${inputCls} font-num`} value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{t.labels.email}</span><input type="email" className={inputCls} value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الخدمة' : 'Service'}</span><select className={inputCls} value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value as ServiceType })}><option value="trip">{t.search.tabs.trip}</option><option value="hotel">{t.search.tabs.hotel}</option><option value="flight">{t.search.tabs.flight}</option><option value="visa">{t.search.tabs.visa}</option></select></label>
            <label className="space-y-1 sm:col-span-2"><span className={labelCls}>{language === 'ar' ? 'عنوان الحجز' : 'Title'} *</span><input className={inputCls} value={form.itemTitle} onChange={(e) => setForm({ ...form, itemTitle: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{t.search.destination}</span><input className={inputCls} value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{t.search.travelers}</span><input type="number" min={1} className={`${inputCls} font-num`} value={form.travelers} onChange={(e) => setForm({ ...form, travelers: Number(e.target.value) || 1 })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المغادرة' : 'Departure'}</span><input type="date" className={`${inputCls} font-num`} value={form.departureDate} onChange={(e) => setForm({ ...form, departureDate: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'العودة' : 'Return'}</span><input type="date" className={`${inputCls} font-num`} value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المبلغ (DZD)' : 'Total (DZD)'}</span><input type="number" min={0} className={`${inputCls} font-num`} value={form.amountDzd} onChange={(e) => setForm({ ...form, amountDzd: Number(e.target.value) || 0 })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المدفوع (DZD)' : 'Paid (DZD)'}</span><input type="number" min={0} className={`${inputCls} font-num`} value={form.paidDzd} onChange={(e) => setForm({ ...form, paidDzd: Number(e.target.value) || 0 })} /></label>
          </div>
          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(voucher)} onClose={() => setVoucher(null)} title={voucher ? `${t.actions.print} — ${voucher.reference}` : ''} subtitle={t.demo.disclaimerInline} maxWidth="max-w-lg">
        {voucher && (
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <BrandLogo size={48} />
                <div>
                  <p className="font-extrabold text-white text-sm">EAST TRAVEL &amp; TOURISM</p>
                  <p className="text-xs text-[#F4B52B] font-num">{settings.phone}</p>
                </div>
              </div>
              <StatusLabel status={voucher.status} language={language} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'المرجع' : 'Ref'}</p><p className="font-num font-bold text-[#F4B52B]">{voucher.reference}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'العميل' : 'Customer'}</p><p className="font-semibold text-white">{voucher.customerName}</p></div>
              <div className="col-span-2"><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'الخدمة' : 'Service'}</p><p className="font-semibold text-white">{voucher.itemTitle}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'المغادرة' : 'Departure'}</p><p className="font-num text-white">{voucher.departureDate}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'العودة' : 'Return'}</p><p className="font-num text-white">{voucher.returnDate}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'الإجمالي' : 'Total'}</p><p className="font-num font-bold text-[#F4B52B]">{formatCurrency(voucher.amountDzd, settings.currencyMode, settings.eurRate, language)}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'المسافرون' : 'Travelers'}</p><p className="font-num font-semibold text-white">{voucher.travelers}</p></div>
            </div>
            <p className="text-[11px] text-[#FBD3B0] bg-[#F58220]/15 p-3 rounded-lg border border-[#F58220]/30">{t.demo.banner}</p>
            <div className="flex justify-end">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#061B45] bg-[#F4B52B] rounded-lg cursor-pointer">
                <Printer className="w-3.5 h-3.5" />
                {t.actions.print}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
