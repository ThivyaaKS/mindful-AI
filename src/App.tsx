import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { AppProvider, useApp } from "./context/AppContext";
import {
  AdminDashboardPage,
  AdminLoginPage,
  CeoDashboardPage,
  StaffDashboardPage,
} from "./pages/AdminAndStaffDashboards";
import { AlbumDesignerPage } from "./pages/AlbumDesignerPage";
import {
  CartPage,
  CheckoutPage,
  CustomerAuthPage,
  CustomerDashboardPage,
} from "./pages/CartCheckoutAndCustomerPages";
import {
  EventsAndBookingPage,
  OrderTrackingAndPickupPage,
  QrGalleryPage,
  StallsLocatorPage,
} from "./pages/EventsStallsGalleryPages";
import {
  CampusCampaignPage,
  InstitutionalPage,
  KioskInterfacePage,
  MemoryBoxPage,
} from "./pages/ExperiencesAndKioskPages";
import { GiftToFriendPage } from "./pages/GiftToFriendPage";
import { HomePage } from "./pages/HomePage";
import {
  AboutAndStoryPage,
  ContactPage,
  FaqPage,
  PrivacyPolicyPage,
  TermsPage,
} from "./pages/InfoPages";
import { PhotoStudioPage } from "./pages/PhotoStudioPage";
import { SlideshowCreatorPage } from "./pages/SlideshowCreatorPage";
import {
  AlbumsPage,
  CollectionsPage,
  PricingCataloguePage,
  ProductDetailPage,
  ShopPage,
} from "./pages/ShopAndCatalogPages";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || "Unexpected studio error." };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("MindFulAI Memories ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed.error) {
          friendly = `Database access error (${parsed.operationType || "operation"} on ${parsed.path || "resource"}): ${parsed.error}`;
        }
      } catch {
        // plain string message
      }

      return (
        <div className="min-h-screen bg-[#1C1B1C] text-[#EDE8E0] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#242224] rounded-xl border border-[#C8A96A]/40 shadow-2xl p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-[#C8A96A] mx-auto mb-3" />
            <h1 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
              Studio Notice
            </h1>
            <p className="mt-3 text-sm text-[#B7AFA4] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: "" });
                window.location.hash = "#/home";
              }}
              className="mt-6 px-6 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Return to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const icon =
          toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#C8A96A] shrink-0" />
          ) : toast.type === "error" ? (
            <AlertTriangle className="w-4 h-4 text-red-300 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#C8A96A] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-lg shadow-2xl border text-xs leading-relaxed ${
              toast.type === "error"
                ? "bg-[#3A1616] border-red-400/50 text-white"
                : "bg-[#242224] border-[#C8A96A]/60 text-[#EDE8E0]"
            }`}
          >
            <div className="mt-0.5">{icon}</div>
            <div className="flex-1 font-medium">{toast.text}</div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#EDE8E0]/70 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function AppShell() {
  const { currentPage } = useApp();

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage />;
      case "about":
      case "story":
        return <AboutAndStoryPage />;
      case "studio":
      case "editor":
        return <PhotoStudioPage />;
      case "slideshow":
        return <SlideshowCreatorPage />;
      case "gift-friend":
        return <GiftToFriendPage />;
      case "album-designer":
        return <AlbumDesignerPage />;
      case "shop":
        return <ShopPage />;
      case "product-detail":
        return <ProductDetailPage />;
      case "albums":
        return <AlbumsPage />;
      case "pricing":
        return <PricingCataloguePage />;
      case "collections":
        return <CollectionsPage />;
      case "memory-box":
        return <MemoryBoxPage />;
      case "campus-campaign":
      case "campaigns":
        return <CampusCampaignPage />;
      case "institutional":
        return <InstitutionalPage />;
      case "events":
      case "book-booth":
        return <EventsAndBookingPage />;
      case "stalls":
        return <StallsLocatorPage />;
      case "qr-gallery":
        return <QrGalleryPage />;
      case "cart":
        return <CartPage />;
      case "checkout":
        return <CheckoutPage />;
      case "login":
        return <CustomerAuthPage mode="login" />;
      case "register":
        return <CustomerAuthPage mode="register" />;
      case "dashboard":
        return <CustomerDashboardPage />;
      case "tracking":
        return <OrderTrackingAndPickupPage mode="tracking" />;
      case "studio-pickup":
        return <OrderTrackingAndPickupPage mode="studio" />;
      case "stall-pickup":
        return <OrderTrackingAndPickupPage mode="stall" />;
      case "contact":
        return <ContactPage />;
      case "faq":
        return <FaqPage />;
      case "privacy":
        return <PrivacyPolicyPage />;
      case "terms":
        return <TermsPage />;
      case "admin-login":
        return <AdminLoginPage />;
      case "admin":
        return <AdminDashboardPage />;
      case "ceo":
        return <CeoDashboardPage />;
      case "staff":
        return <StaffDashboardPage />;
      case "kiosk":
        return <KioskInterfacePage />;
      default:
        return <HomePage />;
    }
  };

  const hideGlobalFooter =
    currentPage === "kiosk" ||
    currentPage === "admin" ||
    currentPage === "staff" ||
    currentPage === "ceo";

  return (
    <div className="min-h-screen flex flex-col bg-[#1C1B1C] text-[#EDE8E0]">
      {currentPage !== "kiosk" && <Header />}
      <main key={currentPage} className="flex-1 page-enter">
        {renderPage()}
      </main>
      {!hideGlobalFooter && <Footer />}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </AppErrorBoundary>
  );
}
