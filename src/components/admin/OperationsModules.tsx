import React, { useState } from 'react';
import { CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, getTranslation } from '../../data/translations';
import type { FlightStatus, HotelStatus, VisaDocumentChecklist, VisaStatus } from '../../types';
import { Modal } from '../common/Modal';
import { inputCls, labelCls, selectCls } from './AdminHelpers';

export const HotelsModule: React.FC = () => {
  const { language, settings, hotels, addHotel, updateHotel, deleteHotel } = useApp();
  const t = getTranslation(language);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    hotelName: '',
    city: 'دبي',
    stars: 5,
    roomType: 'Deluxe Sea View',
    boardBasis: 'BB' as const,
    guestName: '',
    guestPhone: '+213 550 00 00 00',
    checkIn: '2026-05-15',
    checkOut: '2026-05-20',
    rooms: 1,
    nightlyRateDzd: 38000,
    status: 'requested' as HotelStatus,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.hotelName.trim() || !form.guestName.trim()) return;
    addHotel(form);
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          {t.actions.add}
        </button>
      </div>
      <div className="card-royal rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#041230]/80 border-b border-white/10 text-xs text-[#8FA7CC]">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Ref</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الفندق والمدينة' : 'Hotel / City'}</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'النزيل' : 'Guest'}</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الإقامة' : 'Dates'}</th>
                <th className="px-4 py-3 text-end font-semibold">{language === 'ar' ? 'الليلة' : 'Rate/Night'}</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="px-4 py-3 text-end font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {hotels.map((h) => (
                <tr key={h.id} className="hover:bg-white/[0.04]">
                  <td className="px-4 py-3 font-num text-xs font-bold text-[#F4B52B]">{h.reference}</td>
                  <td className="px-4 py-3"><p className="font-semibold text-white">{h.hotelName}</p><p className="text-[11px] text-[#8FA7CC]">{h.city} · {h.stars}★ · {h.boardBasis} · {h.roomType}</p></td>
                  <td className="px-4 py-3 whitespace-nowrap"><p className="text-white">{h.guestName}</p><p className="text-[11px] text-[#8FA7CC] font-num">{h.guestPhone}</p></td>
                  <td className="px-4 py-3 font-num text-xs text-[#C7D7EF] whitespace-nowrap">{h.checkIn} → {h.checkOut}</td>
                  <td className="px-4 py-3 text-end font-num font-bold text-[#F4B52B] whitespace-nowrap">{formatCurrency(h.nightlyRateDzd, 'DZD', settings.eurRate, language)}</td>
                  <td className="px-4 py-3">
                    <select value={h.status} onChange={(e) => updateHotel(h.id, { status: e.target.value as HotelStatus })} className={selectCls}>
                      <option value="requested">{t.status.requested}</option>
                      <option value="reserved">{t.status.reserved}</option>
                      <option value="confirmed">{t.status.confirmed}</option>
                      <option value="cancelled">{t.status.cancelled}</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-end"><button type="button" onClick={() => deleteHotel(h.id)} className="p-1.5 text-[#C7D7EF] hover:text-[#F58220] cursor-pointer"><Trash2 className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`${t.actions.add} (${t.adminModules.hotels})`}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'اسم الفندق' : 'Hotel name'} *</span><input className={inputCls} value={form.hotelName} onChange={(e) => setForm({ ...form, hotelName: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المدينة' : 'City'}</span><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'اسم النزيل' : 'Guest name'} *</span><input className={inputCls} value={form.guestName} onChange={(e) => setForm({ ...form, guestName: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'السعر لليلة (DZD)' : 'Nightly rate'}</span><input type="number" className={`${inputCls} font-num`} value={form.nightlyRateDzd} onChange={(e) => setForm({ ...form, nightlyRateDzd: Number(e.target.value) || 0 })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الدخول' : 'Check-in'}</span><input type="date" className={`${inputCls} font-num`} value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المغادرة' : 'Check-out'}</span><input type="date" className={`${inputCls} font-num`} value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} /></label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const FlightsModule: React.FC = () => {
  const { language, settings, flights, addFlight, updateFlight, deleteFlight } = useApp();
  const t = getTranslation(language);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    pnr: 'ET7X2Q',
    airline: 'Turkish Airlines',
    flightNumber: 'TK652',
    origin: 'ALG',
    destination: 'IST',
    passengerName: '',
    passengerPhone: '+213 550 00 00 00',
    departureDate: '2026-06-02',
    returnDate: '2026-06-09',
    cabinClass: 'Economy' as const,
    passengers: 1,
    priceDzd: 108000,
    status: 'pending' as FlightStatus,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.passengerName.trim()) return;
    addFlight(form);
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          {t.actions.add}
        </button>
      </div>
      <div className="card-royal rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#041230]/80 border-b border-white/10 text-xs text-[#8FA7CC]">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">PNR</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'المسار والشركة' : 'Route / Airline'}</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'المسافر' : 'Passenger'}</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الموعد' : 'Date'}</th>
                <th className="px-4 py-3 text-end font-semibold">{language === 'ar' ? 'السعر' : 'Fare'}</th>
                <th className="px-4 py-3 text-start font-semibold">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="px-4 py-3 text-end font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {flights.map((f) => (
                <tr key={f.id} className="hover:bg-white/[0.04]">
                  <td className="px-4 py-3 font-num text-xs font-bold text-[#F4B52B]">{f.pnr}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><p className="font-semibold text-white font-num">{f.origin} → {f.destination}</p><p className="text-[11px] text-[#8FA7CC]">{f.airline} · {f.flightNumber} · {f.cabinClass}</p></td>
                  <td className="px-4 py-3 whitespace-nowrap"><p className="text-white">{f.passengerName}</p><p className="text-[11px] text-[#8FA7CC] font-num">{f.passengers} pax</p></td>
                  <td className="px-4 py-3 font-num text-xs text-[#C7D7EF] whitespace-nowrap">{f.departureDate}</td>
                  <td className="px-4 py-3 text-end font-num font-bold text-[#F4B52B] whitespace-nowrap">{formatCurrency(f.priceDzd, 'DZD', settings.eurRate, language)}</td>
                  <td className="px-4 py-3">
                    <select value={f.status} onChange={(e) => updateFlight(f.id, { status: e.target.value as FlightStatus })} className={selectCls}>
                      <option value="pending">{t.status.pending}</option>
                      <option value="issued">{t.status.issued}</option>
                      <option value="changed">{t.status.changed}</option>
                      <option value="cancelled">{t.status.cancelled}</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-end"><button type="button" onClick={() => deleteFlight(f.id)} className="p-1.5 text-[#C7D7EF] hover:text-[#F58220] cursor-pointer"><Trash2 className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`${t.actions.add} (${t.adminModules.flights})`}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1"><span className={labelCls}>PNR</span><input className={`${inputCls} font-num uppercase`} value={form.pnr} onChange={(e) => setForm({ ...form, pnr: e.target.value.toUpperCase() })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'شركة الطيران' : 'Airline'}</span><input className={inputCls} value={form.airline} onChange={(e) => setForm({ ...form, airline: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>Origin (IATA)</span><input className={`${inputCls} font-num uppercase`} value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value.toUpperCase() })} /></label>
            <label className="space-y-1"><span className={labelCls}>Destination (IATA)</span><input className={`${inputCls} font-num uppercase`} value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value.toUpperCase() })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المسافر' : 'Passenger'} *</span><input className={inputCls} value={form.passengerName} onChange={(e) => setForm({ ...form, passengerName: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'السعر (DZD)' : 'Price'}</span><input type="number" className={`${inputCls} font-num`} value={form.priceDzd} onChange={(e) => setForm({ ...form, priceDzd: Number(e.target.value) || 0 })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'المغادرة' : 'Departure'}</span><input type="date" className={`${inputCls} font-num`} value={form.departureDate} onChange={(e) => setForm({ ...form, departureDate: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'العودة' : 'Return'}</span><input type="date" className={`${inputCls} font-num`} value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} /></label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const VisasModule: React.FC = () => {
  const { language, settings, visas, addVisa, updateVisa, deleteVisa } = useApp();
  const t = getTranslation(language);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    applicantName: '',
    applicantPhone: '+213 550 00 00 00',
    passportNumber: 'DZ-DEMO-77101',
    targetCountry: 'فرنسا (شنغن)',
    visaType: 'Tourist' as const,
    appointmentDate: '2026-06-12',
    submissionDate: '2026-05-20',
    feeDzd: 38000,
    status: 'new' as VisaStatus,
    notes: '',
  });

  const checklistLabels: Record<keyof VisaDocumentChecklist, string> = {
    passport: language === 'ar' ? 'جواز السفر' : 'Passport',
    photos: language === 'ar' ? 'صور شمسية' : 'Photos',
    bankStatement: language === 'ar' ? 'كشف بنكي' : 'Bank statement',
    hotelVoucher: language === 'ar' ? 'حجز فندق' : 'Hotel voucher',
    insurance: language === 'ar' ? 'تأمين السفر' : 'Insurance',
    employmentLetter: language === 'ar' ? 'شهادة عمل' : 'Employment',
  };

  const toggleDoc = (id: string, current: VisaDocumentChecklist, key: keyof VisaDocumentChecklist) => {
    updateVisa(id, { checklist: { ...current, [key]: !current[key] } });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applicantName.trim()) return;
    addVisa({
      ...form,
      checklist: {
        passport: true,
        photos: true,
        bankStatement: false,
        hotelVoucher: false,
        insurance: false,
        employmentLetter: false,
      },
    });
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          {t.actions.add}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {visas.map((v) => {
          const keys = Object.keys(v.checklist) as (keyof VisaDocumentChecklist)[];
          const doneCount = keys.filter((k) => v.checklist[k]).length;
          return (
            <div key={v.id} className="card-royal rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-num text-xs font-bold text-[#F4B52B]">{v.reference}</p>
                  <h4 className="text-base font-bold text-white mt-0.5">{v.applicantName}</h4>
                  <p className="text-xs text-[#8FA7CC]">{v.targetCountry} · {v.visaType} · {v.passportNumber}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={v.status} onChange={(e) => updateVisa(v.id, { status: e.target.value as VisaStatus })} className={selectCls}>
                    <option value="new">{t.status.new}</option>
                    <option value="under_review">{t.status.under_review}</option>
                    <option value="submitted">{t.status.submitted}</option>
                    <option value="approved">{t.status.approved}</option>
                    <option value="rejected">{t.status.rejected}</option>
                  </select>
                  <button type="button" onClick={() => deleteVisa(v.id)} className="p-1 text-[#C7D7EF] hover:text-[#F58220] cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[#C7D7EF] mb-2">
                  <span>{language === 'ar' ? 'قائمة الوثائق المطلوبة' : 'Document checklist'}</span>
                  <span className="font-num font-bold text-[#F4B52B]">{doneCount}/{keys.length}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {keys.map((k) => {
                    const checked = v.checklist[k];
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => toggleDoc(v.id, v.checklist, k)}
                        className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#16A34A]/20 border-[#4ADE80]/40 text-[#4ADE80] font-bold'
                            : 'bg-[#041230] border-white/12 text-[#8FA7CC] hover:border-[#F4B52B]/40'
                        }`}
                      >
                        {checked ? <CheckSquare className="w-3.5 h-3.5 shrink-0" /> : <Square className="w-3.5 h-3.5 shrink-0" />}
                        <span className="truncate">{checklistLabels[k]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#8FA7CC]">
                <span className="font-num">{language === 'ar' ? 'الموعد:' : 'Appt:'} {v.appointmentDate}</span>
                <span className="font-num font-bold text-[#F4B52B]">{formatCurrency(v.feeDzd, 'DZD', settings.eurRate, language)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`${t.actions.add} (${t.adminModules.visas})`}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'صاحب الطلب' : 'Applicant'} *</span><input className={inputCls} value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'البلد' : 'Country'}</span><input className={inputCls} value={form.targetCountry} onChange={(e) => setForm({ ...form, targetCountry: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'رقم الجواز' : 'Passport'}</span><input className={`${inputCls} font-num`} value={form.passportNumber} onChange={(e) => setForm({ ...form, passportNumber: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الرسوم (DZD)' : 'Fee'}</span><input type="number" className={`${inputCls} font-num`} value={form.feeDzd} onChange={(e) => setForm({ ...form, feeDzd: Number(e.target.value) || 0 })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'تاريخ الموعد' : 'Appointment'}</span><input type="date" className={`${inputCls} font-num`} value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} /></label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
