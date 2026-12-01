import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { User, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  INITIAL_CAMPAIGNS,
  INITIAL_COMBOS,
  INITIAL_COUPONS,
  INITIAL_EVENT_GALLERIES,
  INITIAL_PRODUCTS,
  INITIAL_STALLS,
} from "../data/catalogue";
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from "../firebase";
import {
  AlbumDesignRecord,
  BookingRecord,
  CampaignRecord,
  CartItem,
  ComboPackage,
  CouponRecord,
  EventGalleryRecord,
  NotificationRecord,
  OrderRecord,
  OrderStatus,
  PhotoDesignRecord,
  ProductItem,
  RoutePage,
  SlideshowCategoryId,
  SlideshowProjectRecord,
  StaffRoleRecord,
  StallRecord,
  UserProfileRecord,
} from "../types";
import { compressImageForSlideshow } from "../utils/slideshowCanvasRenderer";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  text: string;
}

interface ServerCapabilities {
  geminiConfigured: boolean;
  razorpayConfigured: boolean;
  razorpayMode: string;
}

export interface PendingSlideshowSeed {
  categoryId: SlideshowCategoryId;
  slides: { src: string; caption?: string }[];
  namesHeadline?: string;
}

interface AppContextValue {
  currentPage: RoutePage;
  selectedCollectionSlug: string | null;
  selectedProductId: string | null;
  selectedOrderRefForTracking: string | null;
  selectedSlideshowCategory: SlideshowCategoryId;
  editingSlideshowProjectId: string | null;
  pendingSlideshowSeed: PendingSlideshowSeed | null;
  setPendingSlideshowSeed: (seed: PendingSlideshowSeed | null) => void;
  navigateTo: (
    page: RoutePage,
    opts?: {
      collectionSlug?: string;
      productId?: string;
      orderRef?: string;
      slideshowCategory?: SlideshowCategoryId;
      slideshowProjectId?: string | null;
    }
  ) => void;

  // Auth & Role
  user: User | null;
  authReady: boolean;
  userProfile: UserProfileRecord | null;
  staffRole: StaffRoleRecord | null;
  isSuperAdmin: boolean;
  isCEO: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (patch: Partial<UserProfileRecord>) => Promise<void>;

  // Catalog & Operations Data
  products: ProductItem[];
  combos: ComboPackage[];
  stalls: StallRecord[];
  coupons: CouponRecord[];
  campaigns: CampaignRecord[];
  galleries: EventGalleryRecord[];
  orders: OrderRecord[];
  bookings: BookingRecord[];
  photoDesigns: PhotoDesignRecord[];
  albumDesigns: AlbumDesignRecord[];
  slideshowProjects: SlideshowProjectRecord[];
  allPhotoDesigns: PhotoDesignRecord[];
  allAlbumDesigns: AlbumDesignRecord[];
  allSlideshowProjects: SlideshowProjectRecord[];
  customers: UserProfileRecord[];
  notifications: NotificationRecord[];
  staffRoster: StaffRoleRecord[];

  // Cart & Wishlist
  cart: CartItem[];
  wishlist: string[];
  appliedCoupon: CouponRecord | null;
  addToCart: (item: Omit<CartItem, "cartItemId">) => void;
  updateCartQty: (cartItemId: string, qty: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (itemId: string) => void;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Actions
  createOrder: (order: Omit<OrderRecord, "id">) => Promise<OrderRecord>;
  updateOrderStatus: (orderId: string, status: OrderStatus, extra?: Partial<OrderRecord>) => Promise<void>;
  createBooking: (booking: Omit<BookingRecord, "id">) => Promise<BookingRecord>;
  updateBookingStatus: (bookingId: string, status: BookingRecord["status"], assignedStaffUid?: string) => Promise<void>;
  savePhotoDesign: (design: Omit<PhotoDesignRecord, "id" | "ownerUid" | "updatedAt">) => Promise<void>;
  saveAlbumDesign: (design: Omit<AlbumDesignRecord, "id" | "ownerUid" | "updatedAt">) => Promise<void>;
  saveSlideshowProject: (
    project: Omit<SlideshowProjectRecord, "ownerUid" | "createdAt" | "updatedAt"> & {
      createdAt?: string;
    }
  ) => Promise<string | null>;
  deleteSlideshowProject: (projectId: string) => Promise<void>;
  upsertCatalogOverride: (item: { id: string; name: string; category: string; price?: number | null; active: boolean; priceOnRequest?: boolean; adminVerificationRequired?: boolean; description?: string }) => Promise<void>;
  saveStall: (stall: StallRecord) => Promise<void>;
  saveCoupon: (coupon: CouponRecord) => Promise<void>;
  saveCampaign: (campaign: CampaignRecord) => Promise<void>;
  saveGallery: (gallery: EventGalleryRecord) => Promise<void>;
  saveStaffMember: (member: StaffRoleRecord) => Promise<void>;
  submitContactMessage: (msg: { type: "contact" | "institutional" | "newsletter" | "deletion_request"; name?: string; email: string; phone?: string; organization?: string; message?: string }) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;

  // UI & Capabilities
  capabilities: ServerCapabilities;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage["type"], text: string) => void;
  dismissToast: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const OWNER_EMAIL = "ksthivyaa@gmail.com";
export const ADMIN_EMAIL = "pavithranj.mfai@gmail.com";
export const CEO_EMAIL = "ceo.mfai@gmail.com";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<RoutePage>("home");
  const [selectedCollectionSlug, setSelectedCollectionSlug] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedOrderRefForTracking, setSelectedOrderRefForTracking] = useState<string | null>(null);
  const [selectedSlideshowCategory, setSelectedSlideshowCategory] =
    useState<SlideshowCategoryId>("wedding");
  const [editingSlideshowProjectId, setEditingSlideshowProjectId] = useState<string | null>(null);
  const [pendingSlideshowSeed, setPendingSlideshowSeed] = useState<PendingSlideshowSeed | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRoleRecord | null>(null);

  const [catalogOverrides, setCatalogOverrides] = useState<Record<string, Partial<ProductItem & ComboPackage>>>({});
  const [stalls, setStalls] = useState<StallRecord[]>(INITIAL_STALLS);
  const [coupons, setCoupons] = useState<CouponRecord[]>(INITIAL_COUPONS);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>(INITIAL_CAMPAIGNS);
  const [galleries, setGalleries] = useState<EventGalleryRecord[]>(INITIAL_EVENT_GALLERIES);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [photoDesigns, setPhotoDesigns] = useState<PhotoDesignRecord[]>([]);
  const [albumDesigns, setAlbumDesigns] = useState<AlbumDesignRecord[]>([]);
  const [slideshowProjects, setSlideshowProjects] = useState<SlideshowProjectRecord[]>([]);
  const [allPhotoDesigns, setAllPhotoDesigns] = useState<PhotoDesignRecord[]>([]);
  const [allAlbumDesigns, setAllAlbumDesigns] = useState<AlbumDesignRecord[]>([]);
  const [allSlideshowProjects, setAllSlideshowProjects] = useState<SlideshowProjectRecord[]>([]);
  const [customers, setCustomers] = useState<UserProfileRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [staffRoster, setStaffRoster] = useState<StaffRoleRecord[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("mm_cart_v1");
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("mm_wishlist_v1");
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [capabilities, setCapabilities] = useState<ServerCapabilities>({
    geminiConfigured: false,
    razorpayConfigured: false,
    razorpayMode: "test_sandbox",
  });

  const pushToast = (type: ToastMessage["type"], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Persist cart & wishlist locally for seamless browsing before checkout
  useEffect(() => {
    try {
      localStorage.setItem("mm_cart_v1", JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("mm_wishlist_v1", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  // URL hash routing sync
  useEffect(() => {
    const handleHash = () => {
      const raw = window.location.hash.replace(/^#\/?/, "");
      if (!raw) return;
      const [pagePart, paramPart] = raw.split("/");
      const validPages: RoutePage[] = [
        "home", "about", "story", "studio", "editor", "album-designer", "shop", "product-detail",
        "albums", "collections", "campus-campaign", "institutional", "events", "book-booth",
        "stalls", "qr-gallery", "cart", "checkout", "login", "register", "dashboard",
        "tracking", "studio-pickup", "stall-pickup", "contact", "faq", "privacy", "terms",
        "admin-login", "admin", "ceo", "staff", "kiosk", "pricing", "memory-box", "campaigns", "slideshow",
        "gift-friend",
      ];
      const validCats: SlideshowCategoryId[] = [
        "wedding", "friends", "family", "birthday", "teachers",
        "campus", "events", "travel", "anniversary", "custom",
      ];
      if (validPages.includes(pagePart as RoutePage)) {
        setCurrentPage(pagePart as RoutePage);
        if (pagePart === "collections" && paramPart) setSelectedCollectionSlug(paramPart);
        if (pagePart === "product-detail" && paramPart) setSelectedProductId(paramPart);
        if (pagePart === "slideshow" && paramPart && validCats.includes(paramPart as SlideshowCategoryId)) {
          setSelectedSlideshowCategory(paramPart as SlideshowCategoryId);
        }
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const navigateTo = (
    page: RoutePage,
    opts?: {
      collectionSlug?: string;
      productId?: string;
      orderRef?: string;
      slideshowCategory?: SlideshowCategoryId;
      slideshowProjectId?: string | null;
    }
  ) => {
    setCurrentPage(page);
    if (opts?.collectionSlug !== undefined) setSelectedCollectionSlug(opts.collectionSlug);
    else if (page !== "collections") setSelectedCollectionSlug(null);

    if (opts?.productId !== undefined) setSelectedProductId(opts.productId);
    if (opts?.orderRef !== undefined) setSelectedOrderRefForTracking(opts.orderRef);
    if (opts?.slideshowCategory !== undefined) {
      setSelectedSlideshowCategory(opts.slideshowCategory);
    }
    if (opts?.slideshowProjectId !== undefined) {
      setEditingSlideshowProjectId(opts.slideshowProjectId);
    } else if (page !== "slideshow") {
      setEditingSlideshowProjectId(null);
    }

    const hashTarget = opts?.collectionSlug
      ? `#/${page}/${opts.collectionSlug}`
      : opts?.productId
      ? `#/${page}/${opts.productId}`
      : page === "slideshow" && opts?.slideshowCategory
      ? `#/slideshow/${opts.slideshowCategory}`
      : `#/${page}`;
    if (window.location.hash !== hashTarget) {
      window.location.hash = hashTarget;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Boot: Check Firestore connection & server capabilities
  useEffect(() => {
    void testFirestoreConnection();
    fetch("/api/config/status")
      .then((r) => r.json())
      .then((data) => setCapabilities(data))
      .catch(() => {});
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userRef = doc(db, "users", firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const newProfile: UserProfileRecord = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Valued Guest",
              email: firebaseUser.email || "",
              phone: "",
              membershipTier: "Silver",
              loyaltyPoints: 150,
              referralCode: `MM-${firebaseUser.uid.slice(0, 6).toUpperCase()}`,
              defaultAddress: "",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            await setDoc(userRef, newProfile);
            setUserProfile(newProfile);
          } else {
            setUserProfile(snap.data() as UserProfileRecord);
          }

          // Check staff role doc
          const roleRef = doc(db, "staffRoles", firebaseUser.uid);
          const roleSnap = await getDoc(roleRef);
          if (roleSnap.exists() && roleSnap.data().active) {
            setStaffRole(roleSnap.data() as StaffRoleRecord);
          } else {
            setStaffRole(null);
          }
        } catch (err) {
          console.error("Profile sync error:", err);
        }
      } else {
        setUserProfile(null);
        setStaffRole(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const userEmail = user?.email?.toLowerCase() || "";
  const isVerifiedUser = Boolean(user && user.emailVerified);

  const isCEO = Boolean(
    isVerifiedUser &&
      (userEmail === CEO_EMAIL ||
        userEmail === OWNER_EMAIL ||
        (staffRole?.active && staffRole.role === "ceo"))
  );
  const isSuperAdmin = Boolean(
    isVerifiedUser && (userEmail === OWNER_EMAIL || userEmail === CEO_EMAIL)
  );
  const isAdmin = Boolean(
    isSuperAdmin ||
      (isVerifiedUser && userEmail === ADMIN_EMAIL) ||
      (staffRole?.active &&
        (staffRole.role === "super_admin" || staffRole.role === "admin" || staffRole.role === "ceo"))
  );
  const isStaff = Boolean(isAdmin || staffRole?.active);

  // Public Firestore listeners (Catalog overrides, Stalls, Coupons, Campaigns, Public Galleries)
  useEffect(() => {
    const unsubCatalog = onSnapshot(
      collection(db, "catalogItems"),
      (snap) => {
        const next: Record<string, Partial<ProductItem & ComboPackage>> = {};
        snap.docs.forEach((d) => {
          next[d.id] = d.data() as Partial<ProductItem & ComboPackage>;
        });
        setCatalogOverrides(next);
      },
      (err) => {
        console.warn("catalogItems listener:", err.message);
      }
    );

    const unsubStalls = onSnapshot(
      collection(db, "stalls"),
      (snap) => {
        if (!snap.empty) {
          const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() } as StallRecord));
          const merged = [...INITIAL_STALLS];
          remote.forEach((r) => {
            const idx = merged.findIndex((m) => m.id === r.id);
            if (idx >= 0) merged[idx] = { ...merged[idx], ...r };
            else merged.push(r);
          });
          setStalls(merged);
        }
      },
      () => {}
    );

    const unsubCoupons = onSnapshot(
      query(collection(db, "coupons"), where("active", "==", true)),
      (snap) => {
        if (!snap.empty) {
          const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CouponRecord));
          const merged = [...INITIAL_COUPONS];
          remote.forEach((r) => {
            const idx = merged.findIndex((m) => m.id === r.id);
            if (idx >= 0) merged[idx] = r;
            else merged.push(r);
          });
          setCoupons(merged);
        }
      },
      () => {}
    );

    const unsubCampaigns = onSnapshot(
      query(collection(db, "campaigns"), where("published", "==", true)),
      (snap) => {
        if (!snap.empty) {
          const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CampaignRecord));
          const merged = [...INITIAL_CAMPAIGNS];
          remote.forEach((r) => {
            const idx = merged.findIndex((m) => m.id === r.id);
            if (idx >= 0) merged[idx] = r;
            else merged.push(r);
          });
          setCampaigns(merged);
        }
      },
      () => {}
    );

    return () => {
      unsubCatalog();
      unsubStalls();
      unsubCoupons();
      unsubCampaigns();
    };
  }, []);

  // Authenticated user-scoped listeners
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      setBookings([]);
      setPhotoDesigns([]);
      setAlbumDesigns([]);
      setSlideshowProjects([]);
      setAllPhotoDesigns([]);
      setAllAlbumDesigns([]);
      setAllSlideshowProjects([]);
      setCustomers([]);
      setNotifications([]);
      setStaffRoster([]);
      return;
    }

    const ordersQuery = isAdmin
      ? collection(db, "orders")
      : query(collection(db, "orders"), where("customerUid", "==", user.uid));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as OrderRecord));
        list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setOrders(list);
      },
      (err) => {
        console.warn("orders listener:", err.message);
      }
    );

    const bookingsQuery = isAdmin
      ? collection(db, "bookings")
      : query(collection(db, "bookings"), where("customerUid", "==", user.uid));

    const unsubBookings = onSnapshot(
      bookingsQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as BookingRecord));
        list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setBookings(list);
      },
      () => {}
    );

    const unsubPhotoDesigns = onSnapshot(
      query(collection(db, "photoDesigns"), where("ownerUid", "==", user.uid)),
      (snap) => {
        setPhotoDesigns(snap.docs.map((d) => ({ id: d.id, ...d.data() } as PhotoDesignRecord)));
      },
      () => {}
    );

    const unsubAlbumDesigns = onSnapshot(
      query(collection(db, "albumDesigns"), where("ownerUid", "==", user.uid)),
      (snap) => {
        setAlbumDesigns(snap.docs.map((d) => ({ id: d.id, ...d.data() } as AlbumDesignRecord)));
      },
      () => {}
    );

    const unsubSlideshows = onSnapshot(
      query(collection(db, "slideshowProjects"), where("ownerUid", "==", user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as SlideshowProjectRecord));
        list.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
        setSlideshowProjects(list);
      },
      () => {}
    );

    const unsubNotifs = onSnapshot(
      query(collection(db, "notifications"), where("ownerUid", "==", user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as NotificationRecord));
        list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setNotifications(list);
      },
      () => {}
    );

    let unsubStaff = () => {};
    let unsubCustomers = () => {};
    let unsubAllPhotoDesigns = () => {};
    let unsubAllAlbumDesigns = () => {};
    let unsubAllSlideshows = () => {};

    if (isAdmin) {
      unsubStaff = onSnapshot(
        collection(db, "staffRoles"),
        (snap) => {
          setStaffRoster(snap.docs.map((d) => d.data() as StaffRoleRecord));
        },
        () => {}
      );
      unsubCustomers = onSnapshot(
        collection(db, "users"),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as UserProfileRecord);
          list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
          setCustomers(list);
        },
        () => {}
      );
      unsubAllPhotoDesigns = onSnapshot(
        collection(db, "photoDesigns"),
        (snap) => {
          setAllPhotoDesigns(snap.docs.map((d) => ({ id: d.id, ...d.data() } as PhotoDesignRecord)));
        },
        () => {}
      );
      unsubAllAlbumDesigns = onSnapshot(
        collection(db, "albumDesigns"),
        (snap) => {
          setAllAlbumDesigns(snap.docs.map((d) => ({ id: d.id, ...d.data() } as AlbumDesignRecord)));
        },
        () => {}
      );
      unsubAllSlideshows = onSnapshot(
        collection(db, "slideshowProjects"),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as SlideshowProjectRecord));
          list.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
          setAllSlideshowProjects(list);
        },
        () => {}
      );
    }

    return () => {
      unsubOrders();
      unsubBookings();
      unsubPhotoDesigns();
      unsubAlbumDesigns();
      unsubSlideshows();
      unsubNotifs();
      unsubStaff();
      unsubCustomers();
      unsubAllPhotoDesigns();
      unsubAllAlbumDesigns();
      unsubAllSlideshows();
    };
  }, [authReady, user, isAdmin]);

  // Merge catalog overrides with static PDF catalogue
  const products = useMemo(() => {
    return INITIAL_PRODUCTS.map((p) => {
      const ov = catalogOverrides[p.id];
      return ov ? { ...p, ...ov } : p;
    });
  }, [catalogOverrides]);

  const combos = useMemo(() => {
    return INITIAL_COMBOS.map((c) => {
      const ov = catalogOverrides[c.id];
      return ov ? { ...c, ...ov } : c;
    });
  }, [catalogOverrides]);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast("success", "Signed in with Google successfully.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign-in was cancelled or failed.";
      pushToast("error", message);
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
    pushToast("info", "Signed out of MindFulAI Memories.");
    navigateTo("home");
  };

  const updateUserProfile = async (patch: Partial<UserProfileRecord>) => {
    if (!user) throw new Error("Sign in required.");
    const ref = doc(db, "users", user.uid);
    const updated: UserProfileRecord = {
      uid: user.uid,
      displayName: patch.displayName || userProfile?.displayName || user.displayName || "Guest",
      email: user.email || userProfile?.email || "",
      phone: patch.phone ?? userProfile?.phone ?? "",
      membershipTier: userProfile?.membershipTier || "Silver",
      loyaltyPoints: patch.loyaltyPoints ?? userProfile?.loyaltyPoints ?? 0,
      referralCode: userProfile?.referralCode || `MM-${user.uid.slice(0, 6).toUpperCase()}`,
      defaultAddress: patch.defaultAddress ?? userProfile?.defaultAddress ?? "",
      createdAt: userProfile?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(ref, updated);
      setUserProfile(updated);
      pushToast("success", "Profile updated.");
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const addToCart = (item: Omit<CartItem, "cartItemId">) => {
    const cartItemId = `${item.itemId}-${item.selectedSize || "std"}-${item.selectedVariation || "def"}-${item.upgradeSelected || "none"}-${Date.now()}`;
    setCart((prev) => [...prev, { ...item, cartItemId }]);
    pushToast("success", `Added "${item.name}" to your bag.`);
  };

  const updateCartQty = (cartItemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) => prev.map((c) => (c.cartItemId === cartItemId ? { ...c, quantity: qty } : c)));
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((c) => c.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const toggleWishlist = (itemId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(itemId);
      pushToast("info", exists ? "Removed from Wishlist." : "Saved to your Wishlist.");
      return exists ? prev.filter((x) => x !== itemId) : [...prev, itemId];
    });
  };

  const applyCouponCode = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!found) {
      return { ok: false, message: "Invalid or expired coupon code." };
    }
    const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice + (item.upgradePrice || 0)) * item.quantity, 0);
    if (subtotal < found.minOrder) {
      return { ok: false, message: `Minimum order of ₹${found.minOrder.toLocaleString("en-IN")} required for ${found.code}.` };
    }
    setAppliedCoupon(found);
    return { ok: true, message: `Applied ${found.code} (${found.discountPercent}% off).` };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  const createOrder = async (order: Omit<OrderRecord, "id">): Promise<OrderRecord> => {
    if (!user) throw new Error("Please sign in to place your order.");
    const id = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const payload: OrderRecord = { ...order, customerUid: user.uid };
    try {
      await setDoc(doc(db, "orders", id), payload);
      // Create notification & award loyalty points
      const notifId = `notif_${Date.now()}`;
      await setDoc(doc(db, "notifications", notifId), {
        ownerUid: user.uid,
        title: `Order ${order.orderRef} Confirmed`,
        body: `Pickup Code ${order.pickupCode} · ${order.fulfillmentLocation}. We have begun preparing your memories.`,
        channel: "in_app",
        read: false,
        createdAt: new Date().toISOString(),
      });
      if (userProfile) {
        const earned = Math.max(10, Math.round(order.total / 50));
        await updateUserProfile({ loyaltyPoints: (userProfile.loyaltyPoints || 0) + earned });
      }
      return { id, ...payload };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, extra?: Partial<OrderRecord>) => {
    try {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      const updated = { ...target, ...extra, status };
      delete updated.id;
      await setDoc(doc(db, "orders", orderId), updated);
      pushToast("success", `Order ${target.orderRef} updated to "${status}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const createBooking = async (booking: Omit<BookingRecord, "id">): Promise<BookingRecord> => {
    if (!user) throw new Error("Please sign in to confirm your booth booking.");
    const id = `book_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const payload: BookingRecord = { ...booking, customerUid: user.uid };
    try {
      await setDoc(doc(db, "bookings", id), payload);
      await setDoc(doc(db, "notifications", `notif_${Date.now()}`), {
        ownerUid: user.uid,
        title: `Event Booth Request ${booking.bookingRef}`,
        body: `${booking.eventCategory} (${booking.packageTier}) on ${booking.eventDate} received.`,
        channel: "in_app",
        read: false,
        createdAt: new Date().toISOString(),
      });
      pushToast("success", `Booking ${booking.bookingRef} submitted!`);
      return { id, ...payload };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `bookings/${id}`);
    }
  };

  const updateBookingStatus = async (
    bookingId: string,
    status: BookingRecord["status"],
    assignedStaffUid?: string
  ) => {
    try {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target) return;
      const updated = {
        ...target,
        status,
        ...(assignedStaffUid !== undefined ? { assignedStaffUid } : {}),
      };
      delete updated.id;
      await setDoc(doc(db, "bookings", bookingId), updated);
      pushToast("success", `Booking ${target.bookingRef} marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const savePhotoDesign = async (
    design: Omit<PhotoDesignRecord, "id" | "ownerUid" | "updatedAt">
  ) => {
    if (!user) {
      pushToast("error", "Please sign in with Google to save designs to your account.");
      return;
    }
    const id = `pd_${Date.now()}`;
    const payload: PhotoDesignRecord = {
      ...design,
      ownerUid: user.uid,
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, "photoDesigns", id), payload);
      pushToast("success", `Design "${design.title}" saved to your account.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `photoDesigns/${id}`);
    }
  };

  const saveAlbumDesign = async (
    design: Omit<AlbumDesignRecord, "id" | "ownerUid" | "updatedAt">
  ) => {
    if (!user) {
      pushToast("error", "Please sign in with Google to save album drafts.");
      return;
    }
    const id = `ad_${Date.now()}`;
    const payload: AlbumDesignRecord = {
      ...design,
      ownerUid: user.uid,
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, "albumDesigns", id), payload);
      pushToast("success", `Album "${design.title}" saved (${design.status}).`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `albumDesigns/${id}`);
    }
  };

  const saveSlideshowProject = async (
    project: Omit<SlideshowProjectRecord, "ownerUid" | "createdAt" | "updatedAt"> & {
      createdAt?: string;
    }
  ): Promise<string | null> => {
    if (!user) {
      pushToast("error", "Please sign in with Google to save your slideshow project.");
      return null;
    }
    const isUpdate = Boolean(project.id);
    const id = project.id || `ss_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();

    const compressedSlides = await Promise.all(
      project.slides.slice(0, 24).map(async (s) => ({
        id: s.id,
        src: await compressImageForSlideshow(s.src, 640, 0.65),
        caption: (s.caption || "").slice(0, 120),
        quote: (s.quote || "").slice(0, 220),
        sticker: (s.sticker || "none").slice(0, 40),
        durationSec: Math.max(2, Math.min(12, Number(s.durationSec) || 4)),
        isUserUpload: Boolean(s.isUserUpload),
      }))
    );

    const coverThumbRaw = compressedSlides[0]?.src || "";
    const coverThumbnail = coverThumbRaw.startsWith("data:")
      ? (await compressImageForSlideshow(coverThumbRaw, 360, 0.6)).slice(0, 175000)
      : coverThumbRaw.slice(0, 175000);

    const payload: Record<string, unknown> = {
      ownerUid: user.uid,
      title: (project.title || "Untitled Slideshow").slice(0, 120),
      categoryId: project.categoryId,
      templateId: (project.templateId || "default").slice(0, 60),
      aspectRatio: project.aspectRatio,
      namesHeadline: (project.namesHeadline || "").slice(0, 140),
      dateLabel: (project.dateLabel || "").slice(0, 80),
      outroMessage: (project.outroMessage || "").slice(0, 240),
      transitionStyle: (project.transitionStyle || "Silk Crossfade").slice(0, 60),
      introAnimation: (project.introAnimation || "Fade Rise Crest").slice(0, 60),
      outroAnimation: (project.outroAnimation || "Vignette Fade Out").slice(0, 60),
      motionEffect: (project.motionEffect || "Slow Ken Burns Zoom In").slice(0, 60),
      frameStyle: (project.frameStyle || "Velvet Gold Double Mat").slice(0, 60),
      themeEffect: (project.themeEffect || "Warm Champagne Bokeh").slice(0, 60),
      textStyle: (project.textStyle || "Playfair Romantic Serif").slice(0, 60),
      musicTrackId: (project.musicTrackId || "cust-studio-theme").slice(0, 60),
      musicVolume: Math.max(0, Math.min(1, Number(project.musicVolume ?? 0.65))),
      watermarkEnabled: Boolean(project.watermarkEnabled),
      watermarkPosition: project.watermarkPosition || "bottom-right",
      watermarkText: (project.watermarkText || "MindFulAI Memories").slice(0, 80),
      slides: compressedSlides,
      coverThumbnail,
      createdAt: project.createdAt || now,
      updatedAt: now,
    };

    try {
      await setDoc(doc(db, "slideshowProjects", id), payload);
      setEditingSlideshowProjectId(id);
      pushToast(
        "success",
        isUpdate
          ? `Slideshow "${payload.title}" updated.`
          : `Slideshow "${payload.title}" saved to your account.`
      );
      return id;
    } catch (err) {
      handleFirestoreError(err, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `slideshowProjects/${id}`);
      return null;
    }
  };

  const deleteSlideshowProject = async (projectId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "slideshowProjects", projectId));
      if (editingSlideshowProjectId === projectId) {
        setEditingSlideshowProjectId(null);
      }
      pushToast("info", "Slideshow project deleted.");
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `slideshowProjects/${projectId}`);
    }
  };

  const upsertCatalogOverride = async (item: {
    id: string;
    name: string;
    category: string;
    price?: number | null;
    active: boolean;
    priceOnRequest?: boolean;
    adminVerificationRequired?: boolean;
    description?: string;
  }) => {
    const cleanPayload: Record<string, unknown> = {
      id: item.id,
      name: item.name,
      category: item.category,
      active: item.active,
    };
    if (typeof item.price === "number" && !Number.isNaN(item.price)) cleanPayload.price = item.price;
    if (item.priceOnRequest !== undefined) cleanPayload.priceOnRequest = item.priceOnRequest;
    if (item.adminVerificationRequired !== undefined)
      cleanPayload.adminVerificationRequired = item.adminVerificationRequired;
    if (item.description) cleanPayload.description = item.description.slice(0, 800);

    try {
      await setDoc(doc(db, "catalogItems", item.id), cleanPayload);
      pushToast("success", `Catalogue item "${item.name}" updated.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `catalogItems/${item.id}`);
    }
  };

  const saveStall = async (stall: StallRecord) => {
    try {
      const payload = {
        name: stall.name,
        venueType: stall.venueType,
        city: stall.city,
        area: stall.area,
        address: stall.address,
        hours: stall.hours,
        phone: stall.phone,
        pickupAvailable: stall.pickupAvailable,
        isSample: stall.isSample,
        active: stall.active,
        services: stall.services,
      };
      await setDoc(doc(db, "stalls", stall.id), payload);
      pushToast("success", `Stall "${stall.name}" saved.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `stalls/${stall.id}`);
    }
  };

  const saveCoupon = async (coupon: CouponRecord) => {
    try {
      await setDoc(doc(db, "coupons", coupon.id), {
        code: coupon.code.toUpperCase(),
        discountPercent: coupon.discountPercent,
        minOrder: coupon.minOrder,
        description: coupon.description,
        active: coupon.active,
      });
      pushToast("success", `Coupon ${coupon.code} saved.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `coupons/${coupon.id}`);
    }
  };

  const saveCampaign = async (campaign: CampaignRecord) => {
    try {
      await setDoc(doc(db, "campaigns", campaign.id), {
        title: campaign.title,
        tagline: campaign.tagline,
        published: campaign.published,
        verificationStatus: campaign.verificationStatus,
        startDate: campaign.startDate,
        endDate: campaign.endDate,
        highlight: campaign.highlight,
      });
      pushToast("success", `Campaign "${campaign.title}" updated.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `campaigns/${campaign.id}`);
    }
  };

  const saveGallery = async (gallery: EventGalleryRecord) => {
    try {
      await setDoc(doc(db, "eventGalleries", gallery.id), {
        eventName: gallery.eventName,
        eventCode: gallery.eventCode,
        eventDate: gallery.eventDate,
        venue: gallery.venue,
        isPrivate: gallery.isPrivate,
        passcode: gallery.passcode,
        downloadAllowed: gallery.downloadAllowed,
        expiresAt: gallery.expiresAt,
        photoCount: gallery.photoCount,
        active: gallery.active,
      });
      setGalleries((prev) => {
        const idx = prev.findIndex((g) => g.id === gallery.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = gallery;
          return copy;
        }
        return [gallery, ...prev];
      });
      pushToast("success", `Event QR Gallery "${gallery.eventName}" saved.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `eventGalleries/${gallery.id}`);
    }
  };

  const saveStaffMember = async (member: StaffRoleRecord) => {
    try {
      await setDoc(doc(db, "staffRoles", member.uid), member);
      pushToast("success", `Staff role updated for ${member.name}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `staffRoles/${member.uid}`);
    }
  };

  const submitContactMessage = async (msg: {
    type: "contact" | "institutional" | "newsletter" | "deletion_request";
    name?: string;
    email: string;
    phone?: string;
    organization?: string;
    message?: string;
  }) => {
    const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, "contactMessages", id), {
        ...msg,
        createdAt: new Date().toISOString(),
      });
      pushToast("success", "Your request has been recorded. Our studio concierge will follow up.");
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `contactMessages/${id}`);
    }
  };

  const markNotificationRead = async (notifId: string) => {
    try {
      await updateDoc(doc(db, "notifications", notifId), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        selectedCollectionSlug,
        selectedProductId,
        selectedOrderRefForTracking,
        selectedSlideshowCategory,
        editingSlideshowProjectId,
        pendingSlideshowSeed,
        setPendingSlideshowSeed,
        navigateTo,
        user,
        authReady,
        userProfile,
        staffRole,
        isSuperAdmin,
        isCEO,
        isAdmin,
        isStaff,
        signInWithGoogle,
        signOutUser,
        updateUserProfile,
        products,
        combos,
        stalls,
        coupons,
        campaigns,
        galleries,
        orders,
        bookings,
        photoDesigns,
        albumDesigns,
        slideshowProjects,
        allPhotoDesigns,
        allAlbumDesigns,
        allSlideshowProjects,
        customers,
        notifications,
        staffRoster,
        cart,
        wishlist,
        appliedCoupon,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        applyCouponCode,
        removeCoupon,
        createOrder,
        updateOrderStatus,
        createBooking,
        updateBookingStatus,
        savePhotoDesign,
        saveAlbumDesign,
        saveSlideshowProject,
        deleteSlideshowProject,
        upsertCatalogOverride,
        saveStall,
        saveCoupon,
        saveCampaign,
        saveGallery,
        saveStaffMember,
        submitContactMessage,
        markNotificationRead,
        capabilities,
        toasts,
        pushToast,
        dismissToast,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
