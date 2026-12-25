import React, { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, getTranslation, MEDIA_ASSETS } from '../../data/translations';
import type { Destination, Offer } from '../../types';
import { Modal } from '../common/Modal';
import { SafeImage } from '../common/SafeImage';
import { inputCls, labelCls } from './AdminHelpers';

const IMAGE_CHOICES = [
  { label: 'Istanbul', value: MEDIA_ASSETS.istanbul },
  { label: 'Dubai', value: MEDIA_ASSETS.dubai },
  { label: 'Maldives', value: MEDIA_ASSETS.maldives },
  { label: 'Sharm El Sheikh', value: MEDIA_ASSETS.sharm },
  { label: 'Algiers Bay', value: MEDIA_ASSETS.algiers },
  { label: 'Paris', value: MEDIA_ASSETS.paris },
  { label: 'Djanet Sahara', value: MEDIA_ASSETS.sahara },
];

export const OffersModule: React.FC = () => {
  const {
    language,
    settings,
    offers,
    destinations,
    addOffer,
    updateOffer,
    deleteOffer,
    addDestination,
    updateDestination,
    deleteDestination,
  } = useApp();
  const t = getTranslation(language);

  const [tab, setTab] = useState<'offers' | 'destinations'>('offers');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);

  const [destModalOpen, setDestModalOpen] = useState(false);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);

  const [form, setForm] = useState({
    titleAr: '',
    titleFr: '',
    titleEn: '',
    destinationId: destinations[0]?.id || 'dest-istanbul',
    category: 'luxury' as Offer['category'],
    nights: 6,
    durationDays: 7,
    priceDzd: 165000,
    seatsTotal: 20,
    seatsBooked: 4,
    departureDate: '2026-06-10',
    hotelName: 'Grand Royal Palace',
    hotelStars: 5,
    image: MEDIA_ASSETS.dubai,
    featured: true,
    active: true,
  });

  const [destForm, setDestForm] = useState({
    nameAr: '',
    nameEn: '',
    countryAr: '',
    countryEn: '',
    region: 'europe' as Destination['region'],
    startingPriceDzd: 150000,
    durationDays: 6,
    image: MEDIA_ASSETS.paris,
    summaryAr: '',
    bestSeasonAr: 'أبريل – أكتوبر',
    active: true,
  });

  const openAddOffer = () => {
    setEditing(null);
    setForm({
      titleAr: '',
      titleFr: '',
      titleEn: '',
      destinationId: destinations[0]?.id || 'dest-istanbul',
      category: 'luxury',
      nights: 6,
      durationDays: 7,
      priceDzd: 165000,
      seatsTotal: 20,
      seatsBooked: 2,
      departureDate: '2026-06-10',
      hotelName: 'Azure Horizon Hotel',
      hotelStars: 5,
      image: MEDIA_ASSETS.dubai,
      featured: true,
      active: true,
    });
    setModalOpen(true);
  };

  const openEditOffer = (o: Offer) => {
    setEditing(o);
    setForm({
      titleAr: o.title.ar,
      titleFr: o.title.fr,
      titleEn: o.title.en,
      destinationId: o.destinationId,
      category: o.category,
      nights: o.nights,
      durationDays: o.durationDays,
      priceDzd: o.priceDzd,
      seatsTotal: o.seatsTotal,
      seatsBooked: o.seatsBooked,
      departureDate: o.departureDate,
      hotelName: o.hotelName,
      hotelStars: o.hotelStars,
      image: o.image,
      featured: o.featured,
      active: o.active,
    });
    setModalOpen(true);
  };

  const openAddDest = () => {
    setEditingDest(null);
    setDestForm({
      nameAr: '',
      nameEn: '',
      countryAr: '',
      countryEn: '',
      region: 'europe',
      startingPriceDzd: 150000,
      durationDays: 6,
      image: MEDIA_ASSETS.paris,
      summaryAr: '',
      bestSeasonAr: 'أبريل – أكتوبر',
      active: true,
    });
    setDestModalOpen(true);
  };

  const openEditDest = (d: Destination) => {
    setEditingDest(d);
    setDestForm({
      nameAr: d.name.ar,
      nameEn: d.name.en,
      countryAr: d.country.ar,
      countryEn: d.country.en,
      region: d.region,
      startingPriceDzd: d.startingPriceDzd,
      durationDays: d.durationDays,
      image: d.image,
      summaryAr: d.summary.ar,
      bestSeasonAr: d.bestSeason.ar,
      active: d.active,
    });
    setDestModalOpen(true);
  };

  const handleSaveOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const titleObj = {
      ar: form.titleAr.trim() || form.titleEn.trim() || 'عرض سياحي جديد',
      fr: form.titleFr.trim() || form.titleEn.trim() || form.titleAr.trim(),
      en: form.titleEn.trim() || form.titleFr.trim() || form.titleAr.trim(),
    };
    const payload = {
      destinationId: form.destinationId,
      title: titleObj,
      category: form.category,
      nights: form.nights,
      durationDays: form.durationDays,
      priceDzd: form.priceDzd,
      seatsTotal: form.seatsTotal,
      seatsBooked: form.seatsBooked,
      departureDate: form.departureDate,
      hotelName: form.hotelName,
      hotelStars: form.hotelStars,
      image: form.image,
      featured: form.featured,
      active: form.active,
      inclusions: editing?.inclusions || [
        { ar: 'تذكرة طيران ذهاب وإياب', fr: 'Vol aller-retour inclus', en: 'Round-trip airfare' },
        { ar: 'فندق مع الإفطار', fr: 'Hôtel avec petit-déjeuner', en: 'Hotel with breakfast' },
        { ar: 'تنقلات ومرافقة سياحية', fr: 'Transferts et guide', en: 'Airport transfers & guide' },
      ],
    };
    if (editing) updateOffer(editing.id, payload);
    else addOffer(payload);
    setModalOpen(false);
  };

  const handleSaveDest = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      slug: (destForm.nameEn || destForm.nameAr).toLowerCase().replace(/\s+/g, '-'),
      name: { ar: destForm.nameAr, fr: destForm.nameEn || destForm.nameAr, en: destForm.nameEn || destForm.nameAr },
      country: { ar: destForm.countryAr, fr: destForm.countryEn || destForm.countryAr, en: destForm.countryEn || destForm.countryAr },
      region: destForm.region,
      image: destForm.image,
      summary: { ar: destForm.summaryAr || 'وجهة سياحية مختارة بعناية.', fr: destForm.summaryAr || 'Destination d’exception.', en: destForm.summaryAr || 'Curated luxury destination.' },
      bestSeason: { ar: destForm.bestSeasonAr, fr: destForm.bestSeasonAr, en: destForm.bestSeasonAr },
      startingPriceDzd: destForm.startingPriceDzd,
      durationDays: destForm.durationDays,
      highlights: editingDest?.highlights || [
        { ar: 'إقامة فندقية 5 نجوم', fr: 'Séjour 5★', en: '5-star hotel stay' },
        { ar: 'تنقلات ومرافقة ميدانية', fr: 'Transferts & guide', en: 'Transfers & local guide' },
      ],
      featured: true,
      active: destForm.active,
    };
    if (editingDest) updateDestination(editingDest.id, payload);
    else addDestination(payload);
    setDestModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#041230] border border-white/12 rounded-xl">
          <button type="button" onClick={() => setTab('offers')} className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer ${tab === 'offers' ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'}`}>
            {t.nav.offers} ({offers.length})
          </button>
          <button type="button" onClick={() => setTab('destinations')} className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer ${tab === 'destinations' ? 'bg-[#F4B52B] text-[#061B45]' : 'text-[#C7D7EF]'}`}>
            {t.nav.destinations} ({destinations.length})
          </button>
        </div>

        <button
          type="button"
          onClick={tab === 'offers' ? openAddOffer : openAddDest}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#F58220] hover:bg-[#D86A0E] rounded-lg cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          {t.actions.add}
        </button>
      </div>

      {tab === 'offers' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {offers.map((offer) => {
            const dest = destinations.find((d) => d.id === offer.destinationId);
            return (
              <div key={offer.id} className="card-royal rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-[#041230] relative overflow-hidden">
                  <SafeImage src={offer.image} alt={offer.title[language]} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#061B45]/85 via-transparent to-transparent" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#C7D7EF] mb-1">
                      <span>{dest?.name[language] || 'Global'} · {offer.nights} {t.labels.nights}</span>
                      <button
                        type="button"
                        onClick={() => updateOffer(offer.id, { active: !offer.active })}
                        className={`text-[11px] font-bold cursor-pointer ${offer.active ? 'text-[#4ADE80]' : 'text-[#F58220]'}`}
                      >
                        {offer.active ? (language === 'ar' ? 'منشور' : 'Active') : (language === 'ar' ? 'مخفي' : 'Hidden')}
                      </button>
                    </div>
                    <h4 className="font-bold text-white">{offer.title[language]}</h4>
                    <p className="text-xs text-[#8FA7CC] mt-1">{offer.hotelName} · {offer.hotelStars}★</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <div>
                      <p className="font-num font-bold text-[#F4B52B] text-sm">{formatCurrency(offer.priceDzd, 'DZD', settings.eurRate, language)}</p>
                      <p className="text-[11px] text-[#8FA7CC] font-num">{offer.seatsBooked}/{offer.seatsTotal} seats</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => openEditOffer(offer)} className="p-2 rounded-md text-[#C7D7EF] hover:text-[#F4B52B] hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                      <button type="button" onClick={() => deleteOffer(offer.id)} className="p-2 rounded-md text-[#C7D7EF] hover:text-[#F58220] hover:bg-[#F58220]/15 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {destinations.map((dest) => (
            <div key={dest.id} className="card-royal rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-[#041230] relative overflow-hidden">
                <SafeImage src={dest.image} alt={dest.name[language]} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061B45]/85 via-transparent to-transparent" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-[#F4B52B]">{dest.country[language]} · {dest.durationDays} {t.labels.days}</p>
                  <h4 className="font-bold text-white text-base mt-0.5">{dest.name[language]}</h4>
                  <p className="text-xs text-[#8FA7CC] mt-1 line-clamp-2">{dest.summary[language]}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="font-num font-bold text-[#F4B52B] text-sm">
                    {formatCurrency(dest.startingPriceDzd, 'DZD', settings.eurRate, language)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => openEditDest(dest)} className="p-2 rounded-md text-[#C7D7EF] hover:text-[#F4B52B] hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => deleteDestination(dest.id)} className="p-2 rounded-md text-[#C7D7EF] hover:text-[#F58220] hover:bg-[#F58220]/15 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Offer Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `${t.actions.edit} — ${editing.title[language]}` : `${t.actions.add} (${t.nav.offers})`}>
        <form onSubmit={handleSaveOffer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1 sm:col-span-2"><span className={labelCls}>العنوان (AR) *</span><input className={inputCls} value={form.titleAr} onChange={(e) => setForm({ ...form, titleAr: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>Title (EN)</span><input className={inputCls} value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>Titre (FR)</span><input className={inputCls} value={form.titleFr} onChange={(e) => setForm({ ...form, titleFr: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{t.search.destination}</span><select className={inputCls} value={form.destinationId} onChange={(e) => setForm({ ...form, destinationId: e.target.value })}>{destinations.map((d) => (<option key={d.id} value={d.id}>{d.name[language]}</option>))}</select></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الصورة' : 'Image'}</span><select className={inputCls} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}>{IMAGE_CHOICES.map((ch) => (<option key={ch.value} value={ch.value}>{ch.label}</option>))}</select></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'السعر (DZD)' : 'Price (DZD)'}</span><input type="number" className={`${inputCls} font-num`} value={form.priceDzd} onChange={(e) => setForm({ ...form, priceDzd: Number(e.target.value) || 0 })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الليالي' : 'Nights'}</span><input type="number" min={1} className={`${inputCls} font-num`} value={form.nights} onChange={(e) => setForm({ ...form, nights: Number(e.target.value) || 1, durationDays: (Number(e.target.value) || 1) + 1 })} /></label>
            <label className="space-y-1 sm:col-span-2"><span className={labelCls}>{language === 'ar' ? 'اسم الفندق' : 'Hotel name'}</span><input className={inputCls} value={form.hotelName} onChange={(e) => setForm({ ...form, hotelName: e.target.value })} /></label>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#F4B52B]">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#F4B52B]" />
            {language === 'ar' ? 'نشر العرض مباشرة على الواجهة الرئيسية' : 'Publish live on public site'}
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>

      {/* Destination Modal */}
      <Modal open={destModalOpen} onClose={() => setDestModalOpen(false)} title={editingDest ? `${t.actions.edit} — ${editingDest.name[language]}` : `${t.actions.add} (${t.nav.destinations})`}>
        <form onSubmit={handleSaveDest} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1"><span className={labelCls}>اسم الوجهة (AR) *</span><input className={inputCls} value={destForm.nameAr} onChange={(e) => setDestForm({ ...destForm, nameAr: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>Name (EN/FR)</span><input className={inputCls} value={destForm.nameEn} onChange={(e) => setDestForm({ ...destForm, nameEn: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>البلد (AR) *</span><input className={inputCls} value={destForm.countryAr} onChange={(e) => setDestForm({ ...destForm, countryAr: e.target.value })} required /></label>
            <label className="space-y-1"><span className={labelCls}>Country (EN/FR)</span><input className={inputCls} value={destForm.countryEn} onChange={(e) => setDestForm({ ...destForm, countryEn: e.target.value })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'السعر الابتدائي (DZD)' : 'Starting Price'}</span><input type="number" className={`${inputCls} font-num`} value={destForm.startingPriceDzd} onChange={(e) => setDestForm({ ...destForm, startingPriceDzd: Number(e.target.value) || 0 })} /></label>
            <label className="space-y-1"><span className={labelCls}>{language === 'ar' ? 'الصورة' : 'Image'}</span><select className={inputCls} value={destForm.image} onChange={(e) => setDestForm({ ...destForm, image: e.target.value })}>{IMAGE_CHOICES.map((ch) => (<option key={ch.value} value={ch.value}>{ch.label}</option>))}</select></label>
            <label className="space-y-1 sm:col-span-2"><span className={labelCls}>{language === 'ar' ? 'وصف مختصر' : 'Summary'}</span><textarea rows={2} className={inputCls} value={destForm.summaryAr} onChange={(e) => setDestForm({ ...destForm, summaryAr: e.target.value })} /></label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setDestModalOpen(false)} className="px-4 py-2 text-sm text-[#C7D7EF] cursor-pointer">{t.actions.cancel}</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-[#F58220] rounded-lg cursor-pointer">{t.actions.save}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
