import React, { useState } from "react";
import {
  Bell,
  ChevronDown,
  Crown,
  Gift,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { RoutePage } from "../types";
import { BrandLogo } from "./BrandLogo";

export function Header() {
  const {
    currentPage,
    navigateTo,
    cart,
    wishlist,
    notifications,
    user,
    isCEO,
    isAdmin,
    isStaff,
    signInWithGoogle,
    signOutUser,
    markNotificationRead,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const primaryNav: { label: string; page: RoutePage }[] = [
    { label: "Home", page: "home" },
    { label: "Shop", page: "shop" },
    { label: "Albums", page: "albums" },
    { label: "Collections", page: "collections" },
    { label: "Photo Studio", page: "editor" },
    { label: "Slideshows", page: "slideshow" },
    { label: "Campus Week", page: "campus-campaign" },
    { label: "Events", page: "events" },
    { label: "Stalls", page: "stalls" },
  ];

  const secondaryNav: { label: string; page: RoutePage; featured?: boolean }[] = [
    { label: "Gift to a Friend", page: "gift-friend", featured: true },
    { label: "Category Slideshow Studio", page: "slideshow" },
    { label: "Pricing Catalogue", page: "pricing" },
    { label: "Album Designer", page: "album-designer" },
    { label: "Surprise Memory Box", page: "memory-box" },
    { label: "Event QR Gallery", page: "qr-gallery" },
    { label: "Institutional Partnerships", page: "institutional" },
    { label: "Track Order & Pickup", page: "tracking" },
    { label: "Our Story", page: "story" },
    { label: "Contact Us", page: "contact" },
    { label: "Self-Service Kiosk", page: "kiosk" },
  ];

  const handleNav = (page: RoutePage) => {
    navigateTo(page);
    setMobileOpen(false);
    setMoreOpen(false);
    setAccountOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigateTo("shop");
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#161516]/95 backdrop-blur-md text-[#EDE8E0] border-b border-[#C8A96A]/25 shadow-lg">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Zone 1: MindFulAI Memories Brand Crest */}
          <button
            type="button"
            onClick={() => handleNav("home")}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#C8A96A] rounded-sm shrink-0"
            aria-label="MindFulAI Memories Home"
          >
            <BrandLogo light compact />
          </button>

          {/* Zone 2: Single-line Primary Navigation */}
          <nav className="hidden xl:flex items-center gap-4 text-[13px] font-medium tracking-wide">
            {primaryNav.map((item) => {
              const active = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-200 ${
                    active
                      ? "border-[#C8A96A] text-[#C8A96A]"
                      : "border-transparent text-[#EDE8E0]/90 hover:text-[#C8A96A] hover:border-[#C8A96A]/50"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  moreOpen || currentPage === "gift-friend"
                    ? "border-[#C8A96A] text-[#C8A96A]"
                    : "border-transparent text-[#EDE8E0]/90 hover:text-[#C8A96A]"
                }`}
              >
                <span>Explore</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {moreOpen && (
                <div
                  onMouseLeave={() => setMoreOpen(false)}
                  className="absolute left-0 top-full mt-2 w-64 bg-[#242224] text-[#EDE8E0] rounded-xl shadow-2xl border border-[#C8A96A]/35 py-2 z-50"
                >
                  {secondaryNav.map((sub) => (
                    <button
                      key={sub.page}
                      type="button"
                      onClick={() => handleNav(sub.page)}
                      className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors flex items-center justify-between ${
                        sub.featured
                          ? "text-[#C8A96A] font-semibold bg-[#2B282B] hover:bg-[#C8A96A] hover:text-[#1C1B1C]"
                          : "text-[#EDE8E0]/90 hover:bg-[#2E2C2F] hover:text-[#C8A96A]"
                      }`}
                    >
                      <span>{sub.label}</span>
                      {sub.featured && <Gift className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Interactive Icons & Account */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products and collections"
              className="p-2 rounded-md text-[#EDE8E0]/85 hover:text-[#C8A96A] hover:bg-[#242224] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative p-2 rounded-md text-[#EDE8E0]/85 hover:text-[#C8A96A] hover:bg-[#242224] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#C8A96A] text-[#1C1B1C] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-[#242224] text-[#EDE8E0] rounded-xl shadow-2xl border border-[#C8A96A]/35 p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#C8A96A]/20">
                    <span className="font-serif-display text-sm font-semibold text-[#C8A96A]">
                      Studio Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#B7AFA4] hover:text-[#EDE8E0]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#C8A96A]/15 mt-1">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#B7AFA4]">
                        {user
                          ? "You are all caught up on orders and bookings."
                          : "Sign in to receive live order & pickup updates."}
                      </p>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => n.id && markNotificationRead(n.id)}
                          className={`w-full text-left py-2.5 px-2 rounded transition-colors ${
                            n.read ? "opacity-60" : "bg-[#2B282B]"
                          }`}
                        >
                          <div className="text-xs font-semibold text-[#EDE8E0]">{n.title}</div>
                          <div className="text-[11px] text-[#B7AFA4] mt-0.5">{n.body}</div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNav("dashboard")}
              aria-label="Wishlist"
              className="relative hidden sm:inline-flex p-2 rounded-md text-[#EDE8E0]/85 hover:text-[#C8A96A] hover:bg-[#242224] transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#C8A96A] text-[#1C1B1C] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNav("cart")}
              aria-label="Shopping Cart"
              className="relative p-2 rounded-md text-[#EDE8E0]/85 hover:text-[#C8A96A] hover:bg-[#242224] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#C8A96A] text-[#1C1B1C] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account & Executive Role Portal */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#C8A96A]/70 text-xs font-medium text-[#EDE8E0] hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {user ? user.displayName?.split(" ")[0] || "Account" : "Sign In"}
                </span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-[#242224] text-[#EDE8E0] rounded-xl shadow-2xl border border-[#C8A96A]/35 py-2 z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-[#C8A96A]/20">
                        <div className="text-xs font-semibold text-[#C8A96A] truncate">
                          {user.displayName}
                        </div>
                        <div className="text-[11px] text-[#B7AFA4] truncate">{user.email}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleNav("dashboard")}
                        className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#2E2C2F] hover:text-[#C8A96A]"
                      >
                        Customer Dashboard
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav("gift-friend")}
                        className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#2E2C2F] hover:text-[#C8A96A]"
                      >
                        Gift to a Friend
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav("tracking")}
                        className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#2E2C2F] hover:text-[#C8A96A]"
                      >
                        Track Orders &amp; Pickups
                      </button>
                      {isStaff && (
                        <button
                          type="button"
                          onClick={() => handleNav("staff")}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-[#D9BE87] hover:bg-[#2E2C2F]"
                        >
                          Staff Production Portal
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleNav("admin")}
                          className="w-full text-left px-4 py-2 text-xs font-semibold text-[#C8A96A] hover:bg-[#2E2C2F]"
                        >
                          Admin Command Console
                        </button>
                      )}
                      {isCEO && (
                        <button
                          type="button"
                          onClick={() => handleNav("ceo")}
                          className="w-full text-left px-4 py-2 text-xs font-semibold text-[#1C1B1C] bg-[#C8A96A] hover:bg-[#D9BE87] flex items-center justify-between my-1"
                        >
                          <span>CEO Executive Console</span>
                          <Crown className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleNav("kiosk")}
                        className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#2E2C2F] hover:text-[#C8A96A]"
                      >
                        Self-Service Photo Kiosk
                      </button>
                      <div className="border-t border-[#C8A96A]/20 mt-1 pt-1">
                        <button
                          type="button"
                          onClick={signOutUser}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-950/40"
                        >
                          Sign Out
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          void signInWithGoogle();
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#C8A96A] hover:bg-[#2E2C2F]"
                      >
                        Sign in with Google
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav("login")}
                        className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#2E2C2F]"
                      >
                        Customer Portal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav("admin-login")}
                        className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#2E2C2F]"
                      >
                        Admin / CEO / Staff Access
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav("kiosk")}
                        className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#2E2C2F]"
                      >
                        Launch Kiosk Mode
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Open menu"
              className="xl:hidden p-2 rounded-md text-[#EDE8E0] hover:bg-[#242224]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Search Dropdown Bar */}
        {searchOpen && (
          <div className="bg-[#151415] border-t border-[#C8A96A]/25 px-4 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-[#C8A96A] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search albums, 12×8 frames, Polaroids, Gift to a Friend, Campus Week..."
                className="w-full bg-transparent text-sm text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold whitespace-nowrap hover:bg-[#D9BE87]"
              >
                Search Store
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#B7AFA4] hover:text-[#EDE8E0]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden bg-[#1C1B1C]/98 text-[#EDE8E0] overflow-y-auto p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#C8A96A]/30">
            <BrandLogo light compact />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-md border border-[#C8A96A]/50 text-[#EDE8E0]"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-6">
            {[...primaryNav, ...secondaryNav].map((item) => (
              <button
                key={`${item.page}-${item.label}`}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`text-left px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  currentPage === item.page
                    ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                    : "bg-[#242224] text-[#EDE8E0] border border-[#C8A96A]/15 hover:border-[#C8A96A]/50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-[#C8A96A]/25 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleNav("dashboard")}
              className="px-4 py-2.5 rounded-md bg-[#242224] border border-[#C8A96A]/30 text-xs font-medium text-[#EDE8E0]"
            >
              Customer Dashboard
            </button>
            {isCEO && (
              <button
                type="button"
                onClick={() => handleNav("ceo")}
                className="px-4 py-2.5 rounded-md bg-[#C8A96A] text-xs font-semibold text-[#1C1B1C]"
              >
                CEO Executive Console
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNav("admin-login")}
              className="px-4 py-2.5 rounded-md border border-[#C8A96A] text-xs font-medium text-[#C8A96A]"
            >
              Admin / CEO / Staff Portal
            </button>
          </div>
        </div>
      )}
    </>
  );
}
