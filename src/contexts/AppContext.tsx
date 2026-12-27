import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  initialActivityLogs,
  initialBookings,
  initialCalendarEvents,
  initialCustomers,
  initialDestinations,
  initialFlights,
  initialHotels,
  initialNotifications,
  initialOffers,
  initialSettings,
  initialStaff,
  initialTestimonials,
  initialVisas,
} from '../data/seedData';
import type {
  ActivityLog,
  AdminModule,
  AgencySettings,
  AppView,
  Booking,
  BookingStatus,
  CalendarEvent,
  Customer,
  DemoUserSession,
  Destination,
  FlightTicket,
  HotelRequest,
  Language,
  NotificationItem,
  Offer,
  StaffMember,
  StaffRole,
  Testimonial,
  ToastMessage,
  VisaApplication,
} from '../types';

const STORAGE_KEY = 'east_travel_demo_state_v2';

interface PersistedState {
  language: Language;
  settings: AgencySettings;
  destinations: Destination[];
  offers: Offer[];
  customers: Customer[];
  bookings: Booking[];
  hotels: HotelRequest[];
  flights: FlightTicket[];
  visas: VisaApplication[];
  staff: StaffMember[];
  calendarEvents: CalendarEvent[];
  notifications: NotificationItem[];
  activityLogs: ActivityLog[];
  testimonials: Testimonial[];
}

function getDefaultState(): PersistedState {
  return {
    language: 'ar',
    settings: initialSettings,
    destinations: initialDestinations,
    offers: initialOffers,
    customers: initialCustomers,
    bookings: initialBookings,
    hotels: initialHotels,
    flights: initialFlights,
    visas: initialVisas,
    staff: initialStaff,
    calendarEvents: initialCalendarEvents,
    notifications: initialNotifications,
    activityLogs: initialActivityLogs,
    testimonials: initialTestimonials,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...getDefaultState(),
      ...parsed,
      settings: { ...initialSettings, ...(parsed.settings || {}) },
    };
  } catch {
    return getDefaultState();
  }
}

function nowStamp() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

const ROLE_LABELS: Record<StaffRole, { ar: string; fr: string; en: string }> = {
  owner: { ar: 'صاحب الوكالة', fr: 'Directeur d’agence', en: 'Agency Owner' },
  operations: { ar: 'مدير العمليات', fr: 'Responsable Opérations', en: 'Operations Lead' },
  sales: { ar: 'مستشار مبيعات', fr: 'Conseiller Ventes', en: 'Sales Manager' },
  visa_officer: { ar: 'مسؤول التأشيرات', fr: 'Chargé Visas', en: 'Visa Specialist' },
  finance: { ar: 'المسؤول المالي', fr: 'Responsable Finance', en: 'Finance Officer' },
};

interface AppContextValue {
  view: AppView;
  setView: (v: AppView) => void;
  adminModule: AdminModule;
  setAdminModule: (m: AdminModule) => void;
  session: DemoUserSession | null;
  loginDemo: (email: string, role?: StaffRole, name?: string) => void;
  logoutDemo: () => Promise<void>;

  language: Language;
  setLanguage: (lang: Language) => void;
  settings: AgencySettings;
  updateSettings: (next: Partial<AgencySettings>) => void;

  destinations: Destination[];
  addDestination: (d: Omit<Destination, 'id'>) => void;
  updateDestination: (id: string, d: Partial<Destination>) => void;
  deleteDestination: (id: string) => void;

  offers: Offer[];
  addOffer: (o: Omit<Offer, 'id'>) => void;
  updateOffer: (id: string, o: Partial<Offer>) => void;
  deleteOffer: (id: string) => void;

  customers: Customer[];
  addCustomer: (c: Omit<Customer, 'id' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, c: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  bookings: Booking[];
  addBooking: (b: Omit<Booking, 'id' | 'reference' | 'createdAt'>) => Booking;
  updateBooking: (id: string, b: Partial<Booking>) => void;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  deleteBooking: (id: string) => void;

  hotels: HotelRequest[];
  addHotel: (h: Omit<HotelRequest, 'id' | 'reference'>) => void;
  updateHotel: (id: string, h: Partial<HotelRequest>) => void;
  deleteHotel: (id: string) => void;

  flights: FlightTicket[];
  addFlight: (f: Omit<FlightTicket, 'id'>) => void;
  updateFlight: (id: string, f: Partial<FlightTicket>) => void;
  deleteFlight: (id: string) => void;

  visas: VisaApplication[];
  addVisa: (v: Omit<VisaApplication, 'id' | 'reference'>) => void;
  updateVisa: (id: string, v: Partial<VisaApplication>) => void;
  deleteVisa: (id: string) => void;

  staff: StaffMember[];
  addStaff: (s: Omit<StaffMember, 'id' | 'lastActive'>) => void;
  updateStaff: (id: string, s: Partial<StaffMember>) => void;
  deleteStaff: (id: string) => void;

  calendarEvents: CalendarEvent[];
  addCalendarEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  deleteCalendarEvent: (id: string) => void;

  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;

  activityLogs: ActivityLog[];
  testimonials: Testimonial[];

  toasts: ToastMessage[];
  pushToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [view, setView] = useState<AppView>('public');
  const [adminModule, setAdminModule] = useState<AdminModule>('dashboard');
  const [session, setSession] = useState<DemoUserSession | null>(null);

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (!cancelled) {
          setSession(null);
          setView('public');
        }
        return;
      }

      try {
        const profileRef = doc(db, 'staff_users', user.uid);
        const profileSnap = await getDoc(profileRef);

        if (cancelled) return;

        if (!profileSnap.exists()) {
          await signOut(auth);
          if (!cancelled) {
            setSession(null);
            setView('public');
          }
          return;
        }

        const profile = profileSnap.data();
        const allowedRoles: StaffRole[] = [
          'owner',
          'operations',
          'sales',
          'visa_officer',
          'finance',
        ];

        if (
          profile.active !== true ||
          !allowedRoles.includes(profile.role as StaffRole)
        ) {
          await signOut(auth);
          if (!cancelled) {
            setSession(null);
            setView('public');
          }
          return;
        }

        const role = profile.role as StaffRole;

        setSession({
          name: profile.name || user.displayName || user.email || 'EAST TRAVEL',
          email: user.email || '',
          role,
          roleLabel: ROLE_LABELS[role],
        });

        setView('admin');
        setAdminModule('dashboard');
      } catch (error) {
        console.error('Firebase session restoration failed:', error);

        if (!cancelled) {
          setSession(null);
          setView('public');
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);
  
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
  }, [state.language]);

  const pushToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logActivity = useCallback(
    (action: string, target: string, category: ActivityLog['category'], actorName?: string) => {
      const entry: ActivityLog = {
        id: uid('ac'),
        actor: actorName || session?.name || 'طارق بن علي',
        role: session?.role || 'owner',
        action,
        target,
        category,
        timestamp: nowStamp(),
      };
      setState((prev) => ({ ...prev, activityLogs: [entry, ...prev.activityLogs].slice(0, 60) }));
    },
    [session]
  );

  const loginDemo = useCallback(
    (email: string, role: StaffRole = 'owner', name?: string) => {
      const user = auth.currentUser;

      if (!user) {
        setSession(null);
        setView('public');
        pushToast(
          state.language === 'ar'
            ? 'يرجى تسجيل الدخول بحساب Firebase'
            : 'Firebase login required',
          'error'
        );
        return;
      }

      const displayName =
        name || user.displayName || user.email || 'EAST TRAVEL';

      setSession({
        name: displayName,
        email: user.email || email,
        role,
        roleLabel: ROLE_LABELS[role],
      });

      setView('admin');
      setAdminModule('dashboard');

      pushToast(
        state.language === 'ar'
          ? `تم تسجيل الدخول بنجاح — مرحباً ${displayName}`
          : state.language === 'fr'
          ? `Connexion réussie — Bienvenue ${displayName}`
          : `Login successful — Welcome ${displayName}`,
        'success'
      );
    },
    [pushToast, state.language]
  );

  const logoutDemo = useCallback(async () => {
    try {
      await signOut(auth);
    } finally {
      setSession(null);
      setView('public');
      setAdminModule('dashboard');
    }
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const updateSettings = useCallback(
    (next: Partial<AgencySettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...next },
        language: next.defaultLanguage ? next.defaultLanguage : prev.language,
      }));
      logActivity('تحديث إعدادات الوكالة', 'Agency Settings', 'settings');
      pushToast(
        state.language === 'ar'
          ? 'تم حفظ إعدادات الوكالة وتطبيقها على الموقع'
          : state.language === 'fr'
          ? 'Paramètres enregistrés et appliqués'
          : 'Agency settings saved and applied live'
      );
    },
    [logActivity, pushToast, state.language]
  );

  // Destinations CRUD
  const addDestination = useCallback(
    (d: Omit<Destination, 'id'>) => {
      const created: Destination = { ...d, id: uid('dest') };
      setState((prev) => ({ ...prev, destinations: [created, ...prev.destinations] }));
      logActivity('إضافة وجهة سياحية جديدة', d.name.ar || d.name.en, 'offer');
      pushToast(state.language === 'ar' ? 'تمت إضافة الوجهة بنجاح' : 'Destination added');
    },
    [logActivity, pushToast, state.language]
  );

  const updateDestination = useCallback(
    (id: string, d: Partial<Destination>) => {
      setState((prev) => ({
        ...prev,
        destinations: prev.destinations.map((item) => (item.id === id ? { ...item, ...d } : item)),
      }));
      logActivity('تعديل وجهة سياحية', d.name?.ar || id, 'offer');
      pushToast(state.language === 'ar' ? 'تم تحديث الوجهة' : 'Destination updated');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteDestination = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, destinations: prev.destinations.filter((item) => item.id !== id) }));
      logActivity('حذف وجهة سياحية', id, 'offer');
      pushToast(state.language === 'ar' ? 'تم حذف الوجهة' : 'Destination removed', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Offers CRUD
  const addOffer = useCallback(
    (o: Omit<Offer, 'id'>) => {
      const created: Offer = { ...o, id: uid('off') };
      setState((prev) => ({ ...prev, offers: [created, ...prev.offers] }));
      logActivity('إضافة عرض سياحي جديد', o.title.ar || o.title.en, 'offer');
      pushToast(state.language === 'ar' ? 'تمت إضافة العرض السياحي ويظهر الآن في الموقع' : 'Offer published live');
    },
    [logActivity, pushToast, state.language]
  );

  const updateOffer = useCallback(
    (id: string, o: Partial<Offer>) => {
      setState((prev) => ({
        ...prev,
        offers: prev.offers.map((item) => (item.id === id ? { ...item, ...o } : item)),
      }));
      logActivity('تعديل عرض سياحي', o.title?.ar || id, 'offer');
      pushToast(state.language === 'ar' ? 'تم حفظ تعديلات العرض' : 'Offer updated');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteOffer = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, offers: prev.offers.filter((item) => item.id !== id) }));
      logActivity('حذف عرض سياحي', id, 'offer');
      pushToast(state.language === 'ar' ? 'تم حذف العرض' : 'Offer deleted', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Customers CRUD
  const addCustomer = useCallback(
    (c: Omit<Customer, 'id' | 'createdAt'>): Customer => {
      const created: Customer = {
        ...c,
        id: uid('cust'),
        createdAt: nowStamp().slice(0, 10),
      };
      setState((prev) => ({ ...prev, customers: [created, ...prev.customers] }));
      logActivity('إضافة عميل جديد', created.fullName, 'customer');
      pushToast(state.language === 'ar' ? 'تم إضافة ملف العميل بنجاح' : 'Customer created');
      return created;
    },
    [logActivity, pushToast, state.language]
  );

  const updateCustomer = useCallback(
    (id: string, c: Partial<Customer>) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((item) => (item.id === id ? { ...item, ...c } : item)),
      }));
      logActivity('تحديث ملف عميل', c.fullName || id, 'customer');
      pushToast(state.language === 'ar' ? 'تم حفظ بيانات العميل' : 'Customer updated');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteCustomer = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, customers: prev.customers.filter((item) => item.id !== id) }));
      logActivity('حذف ملف عميل', id, 'customer');
      pushToast(state.language === 'ar' ? 'تم حذف ملف العميل' : 'Customer deleted', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Bookings CRUD
  const addBooking = useCallback(
    (b: Omit<Booking, 'id' | 'reference' | 'createdAt'>): Booking => {
      const refNum = `ET-2026-${Math.floor(1100 + Math.random() * 8800)}`;
      const created: Booking = {
        ...b,
        id: uid('bk'),
        reference: refNum,
        createdAt: nowStamp().slice(0, 10),
      };
      const notif: NotificationItem = {
        id: uid('nt'),
        title: {
          ar: `حجز جديد (${refNum})`,
          fr: `Nouvelle réservation (${refNum})`,
          en: `New booking (${refNum})`,
        },
        message: {
          ar: `${b.customerName} — ${b.itemTitle}`,
          fr: `${b.customerName} — ${b.itemTitle}`,
          en: `${b.customerName} — ${b.itemTitle}`,
        },
        category: 'booking',
        read: false,
        targetModule: 'bookings',
        createdAt: nowStamp(),
      };
      setState((prev) => {
        // Also ensure customer exists if new email
        const exists = prev.customers.some((c) => c.id === b.customerId || c.email === b.customerEmail);
        const customers = exists
          ? prev.customers
          : [
              {
                id: created.customerId || uid('cust'),
                fullName: b.customerName,
                city: 'الجزائر (Demo)',
                phone: b.customerPhone,
                email: b.customerEmail,
                passportNumber: 'PENDING-DEMO',
                passportExpiry: '2030-01-01',
                tier: 'new' as const,
                notes: 'أُضيف تلقائياً من طلب حجز تجريبي.',
                createdAt: nowStamp().slice(0, 10),
              },
              ...prev.customers,
            ];
        return {
          ...prev,
          bookings: [created, ...prev.bookings],
          customers,
          notifications: [notif, ...prev.notifications],
        };
      });
      logActivity('إنشاء حجز تجريبي جديد', `${refNum} — ${b.destination}`, 'booking', b.customerName);
      pushToast(state.language === 'ar' ? `تم تسجيل الحجز التجريبي ${refNum}` : `Demo booking ${refNum} created`);
      return created;
    },
    [logActivity, pushToast, state.language]
  );

  const updateBooking = useCallback(
    (id: string, b: Partial<Booking>) => {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((item) => (item.id === id ? { ...item, ...b } : item)),
      }));
      logActivity('تحديث بيانات حجز', b.reference || id, 'booking');
      pushToast(state.language === 'ar' ? 'تم تحديث الحجز بنجاح' : 'Booking updated');
    },
    [logActivity, pushToast, state.language]
  );

  const updateBookingStatus = useCallback(
    (id: string, status: BookingStatus) => {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((item) => (item.id === id ? { ...item, status } : item)),
      }));
      logActivity(`تغيير حالة الحجز إلى ${status}`, id, 'booking');
      pushToast(state.language === 'ar' ? 'تم تحديث حالة الحجز' : 'Booking status updated', 'info');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteBooking = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, bookings: prev.bookings.filter((item) => item.id !== id) }));
      logActivity('حذف حجز', id, 'booking');
      pushToast(state.language === 'ar' ? 'تم حذف الحجز' : 'Booking deleted', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Hotels CRUD
  const addHotel = useCallback(
    (h: Omit<HotelRequest, 'id' | 'reference'>) => {
      const created: HotelRequest = {
        ...h,
        id: uid('ht'),
        reference: `HT-${Math.floor(500 + Math.random() * 499)}`,
      };
      setState((prev) => ({ ...prev, hotels: [created, ...prev.hotels] }));
      logActivity('إضافة طلب إقامة فندقية', `${created.reference} — ${h.hotelName}`, 'hotel');
      pushToast(state.language === 'ar' ? 'تم تسجيل طلب الفندق بنجاح' : 'Hotel request added');
    },
    [logActivity, pushToast, state.language]
  );

  const updateHotel = useCallback(
    (id: string, h: Partial<HotelRequest>) => {
      setState((prev) => ({
        ...prev,
        hotels: prev.hotels.map((item) => (item.id === id ? { ...item, ...h } : item)),
      }));
      logActivity('تحديث طلب فندق', h.hotelName || id, 'hotel');
      pushToast(state.language === 'ar' ? 'تم تحديث طلب الفندق' : 'Hotel request updated');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteHotel = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, hotels: prev.hotels.filter((item) => item.id !== id) }));
      logActivity('حذف طلب فندق', id, 'hotel');
      pushToast(state.language === 'ar' ? 'تم حذف الطلب الفندقي' : 'Hotel request removed', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Flights CRUD
  const addFlight = useCallback(
    (f: Omit<FlightTicket, 'id'>) => {
      const created: FlightTicket = { ...f, id: uid('fl') };
      setState((prev) => ({ ...prev, flights: [created, ...prev.flights] }));
      logActivity('إضافة تذكرة طيران', `PNR: ${f.pnr} (${f.origin}→${f.destination})`, 'flight');
      pushToast(state.language === 'ar' ? 'تم تسجيل تذكرة الطيران' : 'Flight ticket saved');
    },
    [logActivity, pushToast, state.language]
  );

  const updateFlight = useCallback(
    (id: string, f: Partial<FlightTicket>) => {
      setState((prev) => ({
        ...prev,
        flights: prev.flights.map((item) => (item.id === id ? { ...item, ...f } : item)),
      }));
      logActivity('تحديث تذكرة طيران', f.pnr || id, 'flight');
      pushToast(state.language === 'ar' ? 'تم تحديث التذكرة' : 'Flight ticket updated');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteFlight = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, flights: prev.flights.filter((item) => item.id !== id) }));
      logActivity('حذف تذكرة طيران', id, 'flight');
      pushToast(state.language === 'ar' ? 'تم حذف التذكرة' : 'Flight ticket removed', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Visas CRUD
  const addVisa = useCallback(
    (v: Omit<VisaApplication, 'id' | 'reference'>) => {
      const created: VisaApplication = {
        ...v,
        id: uid('vs'),
        reference: `VS-2026-${Math.floor(400 + Math.random() * 599)}`,
      };
      const notif: NotificationItem = {
        id: uid('nt'),
        title: {
          ar: `ملف تأشيرة جديد (${created.reference})`,
          fr: `Nouveau dossier visa (${created.reference})`,
          en: `New visa file (${created.reference})`,
        },
        message: {
          ar: `${v.applicantName} — ${v.targetCountry}`,
          fr: `${v.applicantName} — ${v.targetCountry}`,
          en: `${v.applicantName} — ${v.targetCountry}`,
        },
        category: 'visa',
        read: false,
        targetModule: 'visas',
        createdAt: nowStamp(),
      };
      setState((prev) => ({
        ...prev,
        visas: [created, ...prev.visas],
        notifications: [notif, ...prev.notifications],
      }));
      logActivity('فتح ملف تأشيرة جديد', `${created.reference} — ${v.targetCountry}`, 'visa');
      pushToast(state.language === 'ar' ? 'تم إنشاء ملف التأشيرة بنجاح' : 'Visa file created');
    },
    [logActivity, pushToast, state.language]
  );

  const updateVisa = useCallback(
    (id: string, v: Partial<VisaApplication>) => {
      setState((prev) => ({
        ...prev,
        visas: prev.visas.map((item) => (item.id === id ? { ...item, ...v } : item)),
      }));
      logActivity('تحديث ملف تأشيرة', v.reference || id, 'visa');
      pushToast(state.language === 'ar' ? 'تم تحديث ملف التأشيرة' : 'Visa file updated');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteVisa = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, visas: prev.visas.filter((item) => item.id !== id) }));
      logActivity('حذف ملف تأشيرة', id, 'visa');
      pushToast(state.language === 'ar' ? 'تم حذف ملف التأشيرة' : 'Visa file deleted', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Staff CRUD
  const addStaff = useCallback(
    (s: Omit<StaffMember, 'id' | 'lastActive'>) => {
      const created: StaffMember = { ...s, id: uid('st'), lastActive: 'الآن' };
      setState((prev) => ({ ...prev, staff: [...prev.staff, created] }));
      logActivity('إضافة موظف جديد', s.fullName, 'staff');
      pushToast(state.language === 'ar' ? 'تمت إضافة الموظف بنجاح' : 'Staff member added');
    },
    [logActivity, pushToast, state.language]
  );

  const updateStaff = useCallback(
    (id: string, s: Partial<StaffMember>) => {
      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((item) => (item.id === id ? { ...item, ...s } : item)),
      }));
      logActivity('تعديل صلاحيات موظف', s.fullName || id, 'staff');
      pushToast(state.language === 'ar' ? 'تم حفظ صلاحيات الموظف' : 'Permissions saved');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteStaff = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, staff: prev.staff.filter((item) => item.id !== id) }));
      logActivity('إزالة حساب موظف', id, 'staff');
      pushToast(state.language === 'ar' ? 'تم حذف حساب الموظف' : 'Staff removed', 'warning');
    },
    [logActivity, pushToast, state.language]
  );

  // Calendar Events
  const addCalendarEvent = useCallback(
    (ev: Omit<CalendarEvent, 'id'>) => {
      const created: CalendarEvent = { ...ev, id: uid('ev') };
      setState((prev) => ({ ...prev, calendarEvents: [...prev.calendarEvents, created] }));
      logActivity('جدولة موعد في التقويم', `${ev.title} (${ev.date})`, 'booking');
      pushToast(state.language === 'ar' ? 'تمت إضافة الموعد إلى التقويم' : 'Event scheduled');
    },
    [logActivity, pushToast, state.language]
  );

  const deleteCalendarEvent = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, calendarEvents: prev.calendarEvents.filter((item) => item.id !== id) }));
      pushToast(state.language === 'ar' ? 'تم حذف الموعد' : 'Event removed', 'info');
    },
    [pushToast, state.language]
  );

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast(state.language === 'ar' ? 'تم تحديد جميع الإشعارات كمقروءة' : 'All notifications marked read', 'info');
  }, [pushToast, state.language]);

  const deleteNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultState();
    fresh.language = state.language;
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast(
      state.language === 'ar'
        ? 'تمت استعادة بيانات العرض التجريبي الافتراضية'
        : state.language === 'fr'
        ? 'Données Démo réinitialisées'
        : 'Demo data restored to defaults',
      'info'
    );
  }, [pushToast, state.language]);

  return (
    <AppContext.Provider
      value={{
        view,
        setView,
        adminModule,
        setAdminModule,
        session,
        loginDemo,
        logoutDemo,
        language: state.language,
        setLanguage,
        settings: state.settings,
        updateSettings,
        destinations: state.destinations,
        addDestination,
        updateDestination,
        deleteDestination,
        offers: state.offers,
        addOffer,
        updateOffer,
        deleteOffer,
        customers: state.customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        bookings: state.bookings,
        addBooking,
        updateBooking,
        updateBookingStatus,
        deleteBooking,
        hotels: state.hotels,
        addHotel,
        updateHotel,
        deleteHotel,
        flights: state.flights,
        addFlight,
        updateFlight,
        deleteFlight,
        visas: state.visas,
        addVisa,
        updateVisa,
        deleteVisa,
        staff: state.staff,
        addStaff,
        updateStaff,
        deleteStaff,
        calendarEvents: state.calendarEvents,
        addCalendarEvent,
        deleteCalendarEvent,
        notifications: state.notifications,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        activityLogs: state.activityLogs,
        testimonials: state.testimonials,
        toasts,
        pushToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
