import React, { useMemo, useState } from 'react';
import { Edit3, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, getTranslation } from '../../data/translations';
import type { Customer, CustomerTier } from '../../types';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/StateViews';
import { inputCls, labelCls, StatusLabel } from './AdminHelpers';

export const CustomersModule: React.FC = () => {
  const { language, settings, customers, bookings, addCustomer, updateCustomer, deleteCustomer } = useApp();
  const t = getTranslation(language);

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | CustomerTier>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [profile, setProfile] = useState<Customer | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    city: '',
    phone: '',
    email: '',
    passportNumber: '',
    passportExpiry: '2030-01-01',
    tier: 'regular' as CustomerTier,
    notes: '',
  });

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (tierFilter !== 'all' && c.tier !== tierFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.fullName.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [customers, tierFilter, search]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      fullName: '',
      city: language === 'ar' ? 'الجزائر العاصمة' : 'Algiers',
      phone: '+213 550 00 00 99',
      email: 'new.client@demo.example',
      passportNumber: 'DZ-DEMO-00000',
      passportExpiry: '2030-06-01',
      tier: 'new',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      fullName: c.fullName,
      city: c.city,
      phone: c.phone,
      email: c.email,
      passportNumber: c.passportNumber,
      passportExpiry: c.passportExpiry,
      tier: c.tier,
      notes: c.notes,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    if (editing) updateCustomer(editing.id, form);
    else addCustomer(form);
    setModalOpen(false);
  };

  const profileBookings = useMemo(() => {
    if (!profile) return [];
    return bookings.filter((b) => b.customerId === profile.id || b.customerEmail === profile.email);
  }, [profile, bookings]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className={`w-4 h-4 text-[#F4B52B] absolute top-1/2 -translate-y-1/2 ${language === 'ar' ? 'right-3.5' : 'left-3.5'}`} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.actions.searchPlaceholder} className={`${inputCls} ${language === 'ar' ? 'pr-10' : 'pl-10'}`} />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-[#041230] border border-white/12 rounded-xl">
            {(['all', 'vip', 'regular', 'new'] as const).map((tier) => (
              <button key={tier} type="button" onClick={() => setTierFilter(tier)} className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${tierFilter === tier ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'}`}>
                {tier === 'all' ? t.labels.all : t.status[tier]}
              </button>
            ))}
          </div>
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer whitespace-nowrap">
            <Plus className="w-3.5 h-3.5" />
            {t.actions.add}
          </button>
        </div>
      </div>

      <div className="card-royal rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState title={t.labels.emptyTitle} subtitle={t.labels.emptySub} actionLabel={t.actions.add} onAction={openAdd} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#041230]/80 border-b border-white/10 text-xs text-[#8FA7CC]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'العميل' : 'Customer'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'المدينة' : 'City'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الجواز' : 'Passport'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'التصنيف' : 'Tier'}</th>
                  <th className="px-4 py-3 text-end font-semibold">{language === 'ar' ? 'الحجوزات' : 'Bookings'}</th>
                  <th className="px-4 py-3 text-end font-semibold">{language === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filtered.map((c) => {
                  const count = bookings.filter((b) => b.customerId === c.id || b.customerEmail === c.email).length;
                  return (
                    <tr key={c.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-semibold text-white">{c.fullName}</p>
                        <p className="text-[11px] text-[#8FA7CC] font-num">{c.phone} · {c.email}</p>
                      </td>
                      <td className="px-4 py-3 text-[#C7D7EF] whitespace-nowrap">{c.city}</td>
                      <td className="px-4 py-3 font-num text-xs text-[#F4B52B] whitespace-nowrap">{c.passportNumber}</td>
                      <td className="px-4 py-3"><StatusLabel status={c.tier} language={language} /></td>
                      <td className="px-4 py-3 text-end font-num font-bold text-white">{count}</td>
                      <td className="px-4 py-3 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => setProfile(c)} className="p-1.5 rounded-md text-[#C7D7EF] hover:text-[#F4B52B] hover:bg-white/10 cursor-pointer"><Eye className="w-4 h-4" /></button>
                          <button type="button" onClick={() => openEdit(c)} className="p-1.5 rounded-md text-[#C7D7EF] hover:text-[#F4B52B] hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                          <button type="button" onClick={() => deleteCustomer(c.id)} className="p-1.5 rounded-md text-[#C7D7EF] hover:text-[#F58220] hover:bg-[#F58220]/15 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `${t.actions.edit} — ${editing.fullName}` : `${t.actions.add} (${t.adminModules.customers})`}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الاسم الكامل' : 'Full name'} *</span><input className={inputCls} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المدينة' : 'City'}</span><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{t.labels.phone}</span><input className={`${inputCls} font-num`} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{t.labels.email}</span><input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'رقم الجواز' : 'Passport'}</span><input className={`${inputCls} font-num`} value={form.passportNumber} onChange={(e) => setForm({ ...form, passportNumber: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الانتهاء' : 'Expiry'}</span><input type="date" className={`${inputCls} font-num`} value={form.passportExpiry} onChange={(e) => setForm({ ...form, passportExpiry: e.target.value })} /></label>
          </div>
          <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'التصنيف' : 'Tier'}</span><select className={inputCls} value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value as CustomerTier })}><option value="vip">VIP</option><option value="regular">{t.status.regular}</option><option value="new">{t.status.new}</option></select></label>
          <label className="space-y-1 block"><span className={labelCls}>{language === 'ar' ? 'ملاحظات' : 'Notes'}</span><textarea rows={2} className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(profile)} onClose={() => setProfile(null)} title={profile ? profile.fullName : ''} subtitle={profile ? `${profile.city} · ${profile.passportNumber}` : ''}>
        {profile && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm bg-[#041230] p-4 rounded-xl border border-white/10">
              <div><p className="text-xs text-[#8FA7CC]">{t.labels.phone}</p><p className="font-num font-bold text-[#F4B52B]">{profile.phone}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{t.labels.email}</p><p className="text-white truncate">{profile.email}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'تاريخ الانضمام' : 'Joined'}</p><p className="font-num text-white">{profile.createdAt}</p></div>
              <div><p className="text-xs text-[#8FA7CC]">{language === 'ar' ? 'التصنيف' : 'Tier'}</p><StatusLabel status={profile.tier} language={language} /></div>
            </div>
            {profile.notes && <p className="text-xs text-[#C7D7EF]">{profile.notes}</p>}
            <div>
              <h4 className="text-sm font-bold text-[#F4B52B] mb-3">{language === 'ar' ? 'سجل التعاملات' : 'Booking history'} ({profileBookings.length})</h4>
              <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden bg-[#041230]">
                {profileBookings.map((b) => (
                  <div key={b.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-white">{b.itemTitle}</p>
                      <p className="text-[#8FA7CC] font-num">{b.reference} · {b.departureDate}</p>
                    </div>
                    <div className="text-end shrink-0">
                      <p className="font-num font-bold text-[#F4B52B]">{formatCurrency(b.amountDzd, 'DZD', settings.eurRate, language)}</p>
                      <StatusLabel status={b.status} language={language} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
