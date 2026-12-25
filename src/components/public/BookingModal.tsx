import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, getTranslation } from '../../data/translations';
import type { ServiceType } from '../../types';
import { Modal } from '../common/Modal';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  defaultService?: ServiceType;
  defaultTitle?: string;
  defaultDestination?: string;
  unitPriceDzd?: number;
  defaultDate?: string;
  defaultTravelers?: number;
}

const fieldCls =
  'w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#061B45] border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#F4B52B] transition-colors';

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  onClose,
  defaultService = 'trip',
  defaultTitle = '',
  defaultDestination = '',
  unitPriceDzd = 149000,
  defaultDate = '2026-05-14',
  defaultTravelers = 2,
}) => {
  const { language, settings, addBooking, addHotel, addFlight, addVisa, setView, setAdminModule, loginDemo } = useApp();
  const t = getTranslation(language);

  const [serviceType, setServiceType] = useState<ServiceType>(defaultService);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [destination, setDestination] = useState(defaultDestination || 'إسطنبول');
  const [departureDate, setDepartureDate] = useState(defaultDate);
  const [returnDate, setReturnDate] = useState('2026-05-21');
  const [travelers, setTravelers] = useState(defaultTravelers);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setServiceType(defaultService);
      setDestination(defaultDestination || (language === 'ar' ? 'إسطنبول' : 'Istanbul'));
      setDepartureDate(defaultDate || '2026-05-14');
      setTravelers(defaultTravelers || 2);
      setError('');
      setConfirmedRef(null);
    }
  }, [open, defaultService, defaultDestination, defaultDate, defaultTravelers, language]);

  const estimatedTotal = Math.max(unitPriceDzd, 22000) * Math.max(travelers, 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || customerName.trim().length < 2) {
      setError(language === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      setError(language === 'ar' ? 'يرجى إدخال رقم هاتف تجريبي صالح.' : 'Please enter a valid demo phone.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError(language === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }

    const title =
      defaultTitle ||
      (serviceType === 'hotel'
        ? `طلب إقامة فندقية — ${destination}`
        : serviceType === 'flight'
        ? `طلب تذكرة طيران — ${destination}`
        : serviceType === 'visa'
        ? `ملف تأشيرة — ${destination}`
        : `برنامج سياحي — ${destination}`);

    const booking = addBooking({
      customerId: `cust-pub-${Date.now()}`,
      customerName: `${customerName.trim()} (Demo)`,
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      serviceType,
      itemTitle: title,
      destination: destination.trim(),
      departureDate,
      returnDate,
      travelers,
      amountDzd: estimatedTotal,
      paidDzd: 0,
      status: 'pending',
      paymentNote: notes.trim() || 'طلب مرسل من الواجهة الرئيسية (Demo)',
    });

    if (serviceType === 'hotel') {
      addHotel({
        hotelName: `Selected Hotel — ${destination}`,
        city: destination,
        stars: 5,
        roomType: 'Deluxe Suite',
        boardBasis: 'BB',
        guestName: `${customerName.trim()} (Demo)`,
        guestPhone: phone.trim(),
        checkIn: departureDate,
        checkOut: returnDate,
        rooms: Math.ceil(travelers / 2),
        nightlyRateDzd: 36000,
        status: 'requested',
      });
    } else if (serviceType === 'flight') {
      addFlight({
        pnr: `ET${Math.floor(1000 + Math.random() * 8999)}`,
        airline: 'Air Algérie / Partner',
        flightNumber: 'AH-DEMO',
        origin: 'ALG',
        destination: destination.slice(0, 3).toUpperCase(),
        passengerName: `${customerName.trim()} (Demo)`,
        passengerPhone: phone.trim(),
        departureDate,
        returnDate,
        cabinClass: 'Economy',
        passengers: travelers,
        priceDzd: estimatedTotal,
        status: 'pending',
      });
    } else if (serviceType === 'visa') {
      addVisa({
        applicantName: `${customerName.trim()} (Demo)`,
        applicantPhone: phone.trim(),
        passportNumber: 'PENDING-DEMO',
        targetCountry: destination,
        visaType: 'Tourist',
        appointmentDate: departureDate,
        submissionDate: new Date().toISOString().slice(0, 10),
        feeDzd: 32000,
        status: 'new',
        checklist: {
          passport: true,
          photos: false,
          bankStatement: false,
          hotelVoucher: false,
          insurance: false,
          employmentLetter: false,
        },
        notes: notes.trim() || 'طلب فتح ملف تأشيرة عبر الموقع (Demo).',
      });
    }

    setConfirmedRef(booking.reference);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        confirmedRef
          ? language === 'ar'
            ? 'تم تسجيل الطلب التجريبي بنجاح'
            : 'Demo Request Confirmed'
          : defaultTitle || t.search.requestBtn
      }
      subtitle={`EAST TRAVEL & TOURISM · ${t.demo.shortLabel}`}
      maxWidth="max-w-xl"
    >
      {confirmedRef ? (
        <div className="text-center py-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#F4B52B]/15 border border-[#F4B52B]/40 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-7 h-7 text-[#F4B52B]" />
          </div>
          <p className="text-xs text-[#C7D7EF] mb-1">
            {language === 'ar' ? 'الرقم المرجعي التجريبي' : 'Demo Reference'}
          </p>
          <p className="text-2xl font-bold font-num text-[#F4B52B] tracking-wide">{confirmedRef}</p>
          <p className="text-sm text-[#C7D7EF] mt-3 max-w-md mx-auto leading-relaxed">
            {language === 'ar'
              ? 'تم حفظ هذا الطلب داخل قاعدة بيانات العرض المحلية، ويمكنك إدارته فوراً داخل لوحة التحكم.'
              : 'This request is now saved inside the local demo database and ready inside the Admin Console.'}
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                loginDemo('owner@easttravel.demo', 'owner');
                setAdminModule(
                  serviceType === 'visa' ? 'visas' : serviceType === 'flight' ? 'flights' : serviceType === 'hotel' ? 'hotels' : 'bookings'
                );
                setView('admin');
              }}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              {language === 'ar' ? 'معاينة الطلب في لوحة التحكم' : 'Open in Admin Portal'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-white border border-white/20 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
            >
              {t.actions.close}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F58220]/12 border border-[#F58220]/30 text-xs text-[#FBD3B0]">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#F58220]" />
            <span>{t.demo.disclaimerInline}</span>
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 bg-[#061B45] rounded-xl border border-white/10">
            {(['trip', 'hotel', 'flight', 'visa'] as ServiceType[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setServiceType(st)}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  serviceType === st ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF] hover:text-white'
                }`}
              >
                {t.search.tabs[st]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#F4B52B]">
                {language === 'ar' ? 'الاسم الكامل' : 'Full name'} *
              </span>
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder={language === 'ar' ? 'مثال: محمد بن عمر' : 'e.g. Mohamed Benomar'} className={fieldCls} />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#F4B52B]">{t.labels.phone} *</span>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+213 550 00 00 00" className={`${fieldCls} font-num`} />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-semibold text-[#F4B52B]">{t.labels.email} *</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="traveler@demo.example" className={fieldCls} />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#F4B52B]">{t.search.destination}</span>
              <input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} className={fieldCls} />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#F4B52B]">{t.search.travelers}</span>
              <input type="number" min={1} max={20} value={travelers} onChange={(e) => setTravelers(Math.max(1, Number(e.target.value) || 1))} className={`${fieldCls} font-num`} />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#F4B52B]">{t.search.date}</span>
              <input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} className={`${fieldCls} font-num`} />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#F4B52B]">
                {language === 'ar' ? 'تاريخ العودة' : 'Return date'}
              </span>
              <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={`${fieldCls} font-num`} />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#F4B52B]">
              {language === 'ar' ? 'ملاحظات إضافية' : 'Additional notes'}
            </span>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${fieldCls} resize-none`} />
          </label>

          {error && <p className="text-xs font-medium text-[#FBD3B0]">{error}</p>}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-white/10">
            <div>
              <p className="text-xs text-[#8FA7CC]">
                {language === 'ar' ? 'القيمة التقديرية (Demo)' : 'Estimated total (Demo)'}
              </p>
              <p className="text-base font-bold text-[#F4B52B] font-num">
                {formatCurrency(estimatedTotal, settings.currencyMode, settings.eurRate, language)}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-[#C7D7EF] hover:text-white cursor-pointer">
                {t.actions.cancel}
              </button>
              <button type="submit" className="px-6 py-2.5 text-sm font-semibold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-xl transition-colors whitespace-nowrap cursor-pointer">
                {t.actions.confirm}
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
};
