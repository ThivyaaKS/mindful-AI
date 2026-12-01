export type RoutePage =
  | "home"
  | "about"
  | "story"
  | "studio"
  | "editor"
  | "album-designer"
  | "shop"
  | "product-detail"
  | "albums"
  | "collections"
  | "campus-campaign"
  | "institutional"
  | "events"
  | "book-booth"
  | "stalls"
  | "qr-gallery"
  | "cart"
  | "checkout"
  | "login"
  | "register"
  | "dashboard"
  | "tracking"
  | "studio-pickup"
  | "stall-pickup"
  | "contact"
  | "faq"
  | "privacy"
  | "terms"
  | "admin-login"
  | "admin"
  | "staff"
  | "kiosk"
  | "pricing"
  | "memory-box"
  | "campaigns"
  | "slideshow"
  | "gift-friend"
  | "ceo";

export type OrderStatus =
  | "Order Placed"
  | "Payment Confirmed"
  | "Order Accepted"
  | "Photo Processing"
  | "Editing and Designing"
  | "Printing in Progress"
  | "Quality Check"
  | "Ready for Pickup"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Collected"
  | "Cancelled";

export type StaffRoleType =
  | "ceo"
  | "super_admin"
  | "admin"
  | "studio_manager"
  | "photography_staff"
  | "event_manager"
  | "stall_manager"
  | "order_processing_staff";

export interface ProductItem {
  id: string;
  name: string;
  category:
    | "Wall Calendars"
    | "Photo Frames"
    | "Photo Books & Albums"
    | "Instant Photography"
    | "Personalized Gifts";
  visualType?:
    | "calendar"
    | "frame"
    | "book"
    | "album"
    | "polaroid"
    | "memory-box"
    | "strips"
    | "keychain"
    | "magnet";
  description: string;
  price: number | null;
  priceOnRequest?: boolean;
  adminVerificationRequired?: boolean;
  catalogueSource: string;
  sizes: string[];
  variations: string[];
  image: string;
  rating: number;
  reviewCount: number;
  active: boolean;
  featured?: boolean;
}

export interface AlbumPricingRow {
  id: string;
  photoCount: number;
  a4Price: number;
  a3PremiumPrice: number;
  signaturePrice: number;
}

export interface ComboPackage {
  id: string;
  collectionSlug: string;
  collectionName: string;
  collectionTagline?: string;
  name: string;
  tierLabel?: string;
  price: number | null;
  priceLabel?: string;
  priceNote?: string;
  priceOnRequest?: boolean;
  adminVerificationRequired?: boolean;
  verificationReason?: string;
  items: string[];
  upgradeOption?: {
    label: string;
    extraPrice: number;
  };
  image: string;
  active: boolean;
}

export interface RelationshipCollectionMeta {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  posterHighlight?: boolean;
  groupCount?: number;
  targetComboSlug?: string;
}

export interface CartItem {
  cartItemId: string;
  itemId: string;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  selectedSize?: string;
  selectedVariation?: string;
  upgradeSelected?: string;
  upgradePrice?: number;
  uploadedPhotoNames?: string[];
  previewDataUrl?: string;
  customNotes?: string;
  image: string;
}

export interface OrderRecord {
  id?: string;
  orderRef: string;
  pickupCode: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  fulfillmentType: "home_delivery" | "free_delivery" | "studio_pickup" | "stall_pickup" | "kiosk_pickup";
  fulfillmentLocation: string;
  pickupSlot?: string;
  status: OrderStatus;
  paymentStatus: "pending" | "paid_test_mode" | "paid_verified" | "failed" | "refunded";
  paymentRef: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode?: string;
  itemsCount: number;
  itemsSummary: string;
  assignedStaffUid?: string;
  collectedByStaff?: string;
  collectedAt?: string;
  createdAt: string;
}

export interface BookingRecord {
  id?: string;
  bookingRef: string;
  customerUid: string;
  name: string;
  phone: string;
  email: string;
  eventCategory: string;
  packageTier: "Basic" | "Standard" | "Premium" | "Custom";
  eventDate: string;
  location: string;
  expectedCrowd: number;
  stallDurationHours: number;
  photographerCount: number;
  instantPrinting: boolean;
  customizationNotes: string;
  status: "Requested" | "Approved" | "Assigned" | "Completed" | "Rejected";
  assignedStaffUid?: string;
  createdAt: string;
}

export interface StallRecord {
  id: string;
  name: string;
  venueType: string;
  city: string;
  area: string;
  address: string;
  hours: string;
  phone: string;
  pickupAvailable: boolean;
  isSample: boolean;
  active: boolean;
  services: string;
  image: string;
  mapCoords: { x: number; y: number };
}

export interface EventGalleryRecord {
  id: string;
  eventName: string;
  eventCode: string;
  eventDate: string;
  venue: string;
  isPrivate: boolean;
  passcode: string;
  downloadAllowed: boolean;
  expiresAt: string;
  photoCount: number;
  active: boolean;
  samplePhotos: { id: string; title: string; image: string; tags: string[] }[];
}

export interface PhotoDesignRecord {
  id?: string;
  ownerUid: string;
  title: string;
  template: string;
  frame: string;
  filter: string;
  caption: string;
  previewDataUrl: string;
  updatedAt: string;
}

export interface AlbumDesignRecord {
  id?: string;
  ownerUid: string;
  title: string;
  albumType: "A4" | "A3 Premium" | "Signature";
  photoCount: 80 | 100 | 150 | 200;
  theme: string;
  coverColor: string;
  estimatedPrice: number;
  pagesSummary: string;
  status: "Draft" | "Submitted for Print";
  updatedAt: string;
}

export interface CouponRecord {
  id: string;
  code: string;
  discountPercent: number;
  minOrder: number;
  description: string;
  active: boolean;
}

export interface CampaignRecord {
  id: string;
  title: string;
  tagline: string;
  published: boolean;
  verificationStatus: "Verified" | "Admin Verification Required";
  startDate: string;
  endDate: string;
  highlight: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  membershipTier?: "Silver" | "Gold" | "Signature";
  loyaltyPoints?: number;
  referralCode?: string;
  defaultAddress?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StaffRoleRecord {
  uid: string;
  email: string;
  name: string;
  role: StaffRoleType;
  assignedLocation: string;
  active: boolean;
}

export interface NotificationRecord {
  id?: string;
  ownerUid: string;
  title: string;
  body: string;
  channel: "in_app" | "email" | "whatsapp_opt_in";
  read: boolean;
  createdAt: string;
}

export type SlideshowCategoryId =
  | "wedding"
  | "friends"
  | "family"
  | "birthday"
  | "teachers"
  | "campus"
  | "events"
  | "travel"
  | "anniversary"
  | "custom";

export interface SlideshowSlideItem {
  id: string;
  src: string;
  caption: string;
  quote: string;
  sticker: string;
  durationSec: number;
  isUserUpload?: boolean;
}

export interface SlideshowProjectRecord {
  id?: string;
  ownerUid: string;
  title: string;
  categoryId: SlideshowCategoryId;
  templateId: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
  namesHeadline: string;
  dateLabel: string;
  outroMessage: string;
  transitionStyle: string;
  introAnimation: string;
  outroAnimation: string;
  motionEffect: string;
  frameStyle: string;
  themeEffect: string;
  textStyle: string;
  musicTrackId: string;
  musicVolume: number;
  watermarkEnabled: boolean;
  watermarkPosition: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  watermarkText: string;
  slides: SlideshowSlideItem[];
  coverThumbnail?: string;
  createdAt: string;
  updatedAt: string;
}

