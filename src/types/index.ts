export type Language = 'ar' | 'fr' | 'en';

export type CurrencyMode = 'DZD' | 'EUR' | 'BOTH';

export type LocalizedText = {
  ar: string;
  fr: string;
  en: string;
};

export type AppView = 'public' | 'login' | 'admin';

export type AdminModule =
  | 'dashboard'
  | 'bookings'
  | 'customers'
  | 'offers'
  | 'hotels'
  | 'flights'
  | 'visas'
  | 'calendar'
  | 'staff'
  | 'reports'
  | 'notifications'
  | 'activity'
  | 'settings';

export type ServiceType = 'trip' | 'hotel' | 'flight' | 'visa';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type CustomerTier = 'vip' | 'regular' | 'new';

export type HotelStatus = 'requested' | 'reserved' | 'confirmed' | 'cancelled';

export type FlightStatus = 'pending' | 'issued' | 'changed' | 'cancelled';

export type VisaStatus = 'new' | 'under_review' | 'submitted' | 'approved' | 'rejected';

export type StaffRole = 'owner' | 'operations' | 'sales' | 'visa_officer' | 'finance';

export interface AgencySettings {
  name: LocalizedText;
  shortName: string;
  tagline: LocalizedText;
  address: LocalizedText;
  phone: string;
  whatsapp: string;
  email: string;
  workingHours: LocalizedText;
  defaultLanguage: Language;
  currencyMode: CurrencyMode;
  eurRate: number;
  showDemoBanner: boolean;
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
  };
}

export interface Destination {
  id: string;
  slug: string;
  name: LocalizedText;
  country: LocalizedText;
  region: 'europe' | 'middle_east' | 'islands' | 'north_africa';
  image: string;
  summary: LocalizedText;
  bestSeason: LocalizedText;
  startingPriceDzd: number;
  durationDays: number;
  highlights: LocalizedText[];
  featured: boolean;
  active: boolean;
}

export interface Offer {
  id: string;
  destinationId: string;
  title: LocalizedText;
  category: 'luxury' | 'family' | 'honeymoon' | 'umrah' | 'city_break' | 'coastal';
  durationDays: number;
  nights: number;
  priceDzd: number;
  originalPriceDzd?: number;
  seatsTotal: number;
  seatsBooked: number;
  departureDate: string;
  inclusions: LocalizedText[];
  hotelName: string;
  hotelStars: number;
  image: string;
  featured: boolean;
  active: boolean;
}

export interface Customer {
  id: string;
  fullName: string;
  city: string;
  phone: string;
  email: string;
  passportNumber: string;
  passportExpiry: string;
  tier: CustomerTier;
  notes: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceType: ServiceType;
  itemTitle: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  travelers: number;
  amountDzd: number;
  paidDzd: number;
  status: BookingStatus;
  paymentNote: string;
  createdAt: string;
}

export interface HotelRequest {
  id: string;
  reference: string;
  hotelName: string;
  city: string;
  stars: number;
  roomType: string;
  boardBasis: 'BB' | 'HB' | 'FB' | 'AI';
  guestName: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  nightlyRateDzd: number;
  status: HotelStatus;
}

export interface FlightTicket {
  id: string;
  pnr: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  passengerName: string;
  passengerPhone: string;
  departureDate: string;
  returnDate?: string;
  cabinClass: 'Economy' | 'Business' | 'First';
  passengers: number;
  priceDzd: number;
  status: FlightStatus;
}

export interface VisaDocumentChecklist {
  passport: boolean;
  photos: boolean;
  bankStatement: boolean;
  hotelVoucher: boolean;
  insurance: boolean;
  employmentLetter: boolean;
}

export interface VisaApplication {
  id: string;
  reference: string;
  applicantName: string;
  applicantPhone: string;
  passportNumber: string;
  targetCountry: string;
  visaType: 'Tourist' | 'Business' | 'Umrah' | 'Family';
  appointmentDate: string;
  submissionDate: string;
  feeDzd: number;
  status: VisaStatus;
  checklist: VisaDocumentChecklist;
  notes: string;
}

export interface StaffMember {
  id: string;
  fullName: string;
  email: string;
  role: StaffRole;
  department: string;
  active: boolean;
  permissions: {
    bookings: boolean;
    customers: boolean;
    offers: boolean;
    visas: boolean;
    reports: boolean;
    settings: boolean;
  };
  lastActive: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'trip' | 'flight' | 'visa' | 'hotel';
  reference?: string;
  details: string;
}

export interface NotificationItem {
  id: string;
  title: LocalizedText;
  message: LocalizedText;
  category: 'booking' | 'visa' | 'flight' | 'system';
  read: boolean;
  targetModule: AdminModule;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  category: 'booking' | 'customer' | 'offer' | 'visa' | 'flight' | 'hotel' | 'staff' | 'settings';
  timestamp: string;
}

export interface Testimonial {
  id: string;
  author: string;
  city: string;
  trip: LocalizedText;
  quote: LocalizedText;
  rating: number;
  date: string;
}

export interface DemoUserSession {
  name: string;
  email: string;
  role: StaffRole;
  roleLabel: LocalizedText;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
