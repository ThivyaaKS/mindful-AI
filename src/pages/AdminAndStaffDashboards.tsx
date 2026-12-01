import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  Crown,
  DollarSign,
  Image as ImageIcon,
  Layers,
  Lock,
  MapPin,
  Package,
  QrCode,
  Search,
  ShieldCheck,
  Tag,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { CopperOrnament, SafeImage } from "../components/BrandLogo";
import { CollectionShowcaseVisual } from "../components/ProductMockups";
import { useApp } from "../context/AppContext";
import { ORDER_STATUS_STEPS, RELATIONSHIP_COLLECTIONS } from "../data/catalogue";
import { OrderRecord, OrderStatus, StaffRoleType } from "../types";

export function AdminLoginPage() {
  const { user, isCEO, isAdmin, isStaff, signInWithGoogle, navigateTo } = useApp();

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-[78vh] flex items-center justify-center p-6">
      <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/35 p-8 sm:p-10 max-w-lg w-full shadow-2xl space-y-5">
        <div className="text-center">
          <CopperOrnament label="Protected Executive & Studio Access" />
          <h1 className="font-serif-display text-3xl font-semibold text-[#EDE8E0] mt-2">
            CEO, Admin &amp; Studio Staff Portal
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#B7AFA4]">
            Role-based access control is enforced via verified Firebase Google Authentication and
            Cloud Firestore Security Rules.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-[#151415] border border-[#C8A96A]/25 text-[11px] text-[#B7AFA4] space-y-1">
          <div className="text-[#C8A96A] font-semibold uppercase tracking-wider text-[10px] mb-1">
            Authorized Executive Accounts (Google Sign-In)
          </div>
          <div>· CEO Executive Access: <span className="text-[#EDE8E0]">ceo.mfai@gmail.com</span></div>
          <div>· Operations Admin: <span className="text-[#EDE8E0]">pavithranj.mfai@gmail.com</span></div>
          <div>· Owner / Super Admin: <span className="text-[#EDE8E0]">ksthivyaa@gmail.com</span></div>
        </div>

        {!user ? (
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
          >
            Sign in with Google
          </button>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/30 text-xs">
              <div>
                Signed in as: <strong className="text-[#EDE8E0]">{user.email}</strong>
              </div>
              <div className="mt-1">
                Verified Role:{" "}
                <strong className="text-[#C8A96A]">
                  {isCEO
                    ? "CEO / Executive Authority"
                    : isAdmin
                    ? "Admin Command Authority"
                    : isStaff
                    ? "Authorized Studio Staff"
                    : "Customer"}
                </strong>
              </div>
            </div>

            {isCEO && (
              <button
                type="button"
                onClick={() => navigateTo("ceo")}
                className="w-full py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Crown className="w-4 h-4" />
                <span>Enter CEO Executive Console</span>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => navigateTo("admin")}
                className="w-full py-3 rounded-md bg-[#151415] border border-[#C8A96A]/60 text-[#EDE8E0] text-sm font-semibold hover:bg-[#2B282B] transition-colors"
              >
                Enter Admin Command Console
              </button>
            )}

            {isStaff && (
              <button
                type="button"
                onClick={() => navigateTo("staff")}
                className="w-full py-3 rounded-md bg-[#2B282B] border border-[#C8A96A]/35 text-[#C8A96A] text-sm font-semibold hover:border-[#C8A96A] transition-colors"
              >
                Enter Staff Production Portal
              </button>
            )}

            {!isStaff && !isAdmin && !isCEO && (
              <div className="p-4 rounded-lg bg-amber-950/50 border border-[#C8A96A]/40 text-xs text-[#D9BE87]">
                Your account does not currently hold an active Staff, Admin, or CEO role assignment.
                Sign in with an authorized account or contact the Owner to assign your staff UID.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const {
    user,
    isCEO,
    isAdmin,
    products,
    combos,
    orders,
    bookings,
    stalls,
    coupons,
    campaigns,
    galleries,
    staffRoster,
    customers,
    allPhotoDesigns,
    allAlbumDesigns,
    allSlideshowProjects,
    upsertCatalogOverride,
    updateOrderStatus,
    updateBookingStatus,
    saveStall,
    saveCoupon,
    saveCampaign,
    saveGallery,
    saveStaffMember,
    navigateTo,
    pushToast,
  } = useApp();

  const [section, setSection] = useState<
    | "overview"
    | "catalogue"
    | "collections"
    | "orders"
    | "customers"
    | "uploads"
    | "events"
    | "stalls"
    | "galleries"
    | "staff"
    | "marketing"
  >("overview");

  const [chartScale, setChartScale] = useState<"daily" | "monthly" | "yearly">("monthly");
  const [editingPriceMap, setEditingPriceMap] = useState<Record<string, string>>({});
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [customerSearch, setCustomerSearch] = useState("");

  // New stall state
  const [newStallName, setNewStallName] = useState("");
  const [newStallCity, setNewStallCity] = useState("");
  const [newStallArea, setNewStallArea] = useState("");
  const [newStallAddress, setNewStallAddress] = useState("");

  // New coupon state
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPct, setNewCouponPct] = useState(10);
  const [newCouponMin, setNewCouponMin] = useState(500);

  // New gallery state
  const [newGalName, setNewGalName] = useState("");
  const [newGalCode, setNewGalCode] = useState("");
  const [newGalPass, setNewGalPass] = useState("MEMORIES26");

  // New staff state
  const [staffUid, setStaffUid] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffRoleVal, setStaffRoleVal] = useState<StaffRoleType>("studio_manager");

  const revenueTotal = useMemo(
    () => orders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = orderStatusFilter === "All" || o.status === orderStatusFilter;
      const queryOk =
        !q ||
        o.orderRef.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.displayName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  if (!user || !isAdmin) {
    return (
      <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-[75vh] flex items-center justify-center p-6">
        <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/35 p-8 max-w-md text-center space-y-4 shadow-xl">
          <Lock className="w-8 h-8 text-[#C8A96A] mx-auto" />
          <h1 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
            Admin Authorization Required
          </h1>
          <p className="text-xs text-[#B7AFA4]">
            This command console is restricted to verified Admins, CEOs, and Super Admins.
          </p>
          <button
            type="button"
            onClick={() => navigateTo("admin-login")}
            className="px-6 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
          >
            Go to Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  const chartData =
    chartScale === "daily"
      ? [
          { label: "Mon", val: 4200 },
          { label: "Tue", val: 6800 },
          { label: "Wed", val: 5400 },
          { label: "Thu", val: 9200 },
          { label: "Fri", val: 12400 },
          { label: "Sat", val: 15800 },
          { label: "Sun", val: Math.max(8500, revenueTotal) },
        ]
      : chartScale === "monthly"
      ? [
          { label: "Oct", val: 48000 },
          { label: "Nov", val: 62000 },
          { label: "Dec", val: 84000 },
          { label: "Jan", val: 71000 },
          { label: "Feb", val: 118000 },
          { label: "Mar", val: Math.max(92000, revenueTotal) },
        ]
      : [
          { label: "2023", val: 420000 },
          { label: "2024", val: 690000 },
          { label: "2025", val: 940000 },
          { label: "2026", val: Math.max(1150000, revenueTotal) },
        ];
  const maxVal = Math.max(...chartData.map((d) => d.val), 1);

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen flex flex-col lg:flex-row">
      {/* Dark Luxury Sidebar */}
      <aside className="lg:w-64 bg-[#151415] text-[#EDE8E0] p-5 flex flex-col shrink-0 border-r border-[#C8A96A]/25">
        <div className="pb-4 border-b border-[#C8A96A]/25">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#C8A96A]">
            Admin Command Console
          </div>
          <div className="font-serif-display text-xl font-semibold text-white mt-0.5">
            MindFulAI Memories
          </div>
        </div>

        <nav className="mt-5 space-y-1 flex-1">
          {[
            { id: "overview", label: "Overview & Analytics", icon: BarChart3 },
            { id: "catalogue", label: "Products & Pricing", icon: DollarSign },
            { id: "collections", label: "Collections & Combos", icon: Layers },
            { id: "orders", label: "Orders & Status Control", icon: Package },
            { id: "customers", label: `Customers (${customers.length})`, icon: UserCheck },
            { id: "uploads", label: `Customer Uploads (${allPhotoDesigns.length + allAlbumDesigns.length + allSlideshowProjects.length})`, icon: ImageIcon },
            { id: "events", label: "Events & Booths", icon: Calendar },
            { id: "stalls", label: "Stall Locations", icon: MapPin },
            { id: "galleries", label: "Event QR Galleries", icon: QrCode },
            { id: "staff", label: "Staff & RBAC Roles", icon: Users },
            { id: "marketing", label: "Campaigns & Coupons", icon: Tag },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id as typeof section)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-xs font-medium transition-colors text-left ${
                section === item.id
                  ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                  : "text-[#EDE8E0]/85 hover:bg-[#242224]"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-4 border-t border-[#C8A96A]/20 space-y-2">
          {isCEO && (
            <button
              type="button"
              onClick={() => navigateTo("ceo")}
              className="w-full py-2 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>CEO Executive View</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateTo("staff")}
            className="w-full py-2 rounded bg-[#242224] border border-[#C8A96A]/35 text-[#C8A96A] text-xs font-medium hover:bg-[#2B282B] transition-colors"
          >
            Open Staff Workflow
          </button>
        </div>
      </aside>

      {/* Main Dark Canvas */}
      <main className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif-display text-3xl font-semibold text-[#EDE8E0]">
              {section === "overview" && "Business Overview & Analytics"}
              {section === "catalogue" && "Products & Pricing Management"}
              {section === "collections" && "Relationship Collections & Combos"}
              {section === "orders" && "Order & Production Control"}
              {section === "customers" && "Customer Accounts & Directory"}
              {section === "uploads" && "Uploaded Customer Photos & Album Drafts"}
              {section === "events" && "Event Booths & Schedules"}
              {section === "stalls" && "Physical Stall Management"}
              {section === "galleries" && "Event QR Gallery Administration"}
              {section === "staff" && "Staff & Role-Based Permissions"}
              {section === "marketing" && "Campaigns, Poster Verification & Coupons"}
            </h1>
            <p className="text-xs text-[#B7AFA4] mt-0.5">
              Authenticated {isCEO ? "CEO / Super Admin" : "Admin"}: {user.email}
            </p>
          </div>
        </div>

        {/* OVERVIEW SECTION */}
        {section === "overview" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 tabular-nums">
              {[
                { label: "Total Revenue", value: `₹${revenueTotal.toLocaleString("en-IN")}` },
                { label: "Total Orders", value: String(orders.length) },
                {
                  label: "Pending Pickups / Active",
                  value: String(
                    orders.filter((o) => !["Delivered", "Collected", "Cancelled"].includes(o.status))
                      .length
                  ),
                },
                { label: "Registered Customers", value: String(customers.length) },
                { label: "Catalogue Products", value: String(products.length) },
                { label: "Collections & Combos", value: `${RELATIONSHIP_COLLECTIONS.length} / ${combos.length}` },
                { label: "Uploaded Designs & Slideshows", value: String(allPhotoDesigns.length + allAlbumDesigns.length + allSlideshowProjects.length) },
                { label: "Event Bookings", value: String(bookings.length) },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-5 shadow-lg"
                >
                  <div className="text-xs text-[#B7AFA4]">{kpi.label}</div>
                  <div className="mt-1.5 font-serif-display text-2xl font-bold text-[#C8A96A]">
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Luxury Revenue Chart */}
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                    Sales &amp; Studio Revenue Trend
                  </h2>
                  <p className="text-xs text-[#B7AFA4]">
                    Daily, monthly, and yearly performance overview
                  </p>
                </div>
                <div className="inline-flex rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] p-1">
                  {(["daily", "monthly", "yearly"] as const).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setChartScale(sc)}
                      className={`px-3 py-1.5 rounded text-xs capitalize font-medium ${
                        chartScale === sc
                          ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                          : "text-[#EDE8E0]"
                      }`}
                    >
                      {sc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4">
                {chartData.map((bar) => {
                  const pct = Math.max(12, Math.round((bar.val / maxVal) * 100));
                  return (
                    <div key={bar.label} className="flex flex-col items-center h-full justify-end">
                      <span className="text-[10px] text-[#B7AFA4] tabular-nums mb-1">
                        ₹{(bar.val / 1000).toFixed(0)}k
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-md bg-gradient-to-t from-[#8A6D3B] to-[#C8A96A] transition-all"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-xs font-medium text-[#EDE8E0] mt-2">{bar.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* PRODUCTS & PRICING MANAGEMENT */}
        {section === "catalogue" && (
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
              Products &amp; Supplied Catalogue Items
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-[#151415] text-[#C8A96A] border-b border-[#C8A96A]/25">
                    <th className="py-3 px-3">Product</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Current Price (INR)</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C8A96A]/15 tabular-nums">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-3 font-semibold text-[#EDE8E0]">{p.name}</td>
                      <td className="py-3 px-3 text-[#B7AFA4]">{p.category}</td>
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          placeholder={p.price !== null ? String(p.price) : "Set price"}
                          value={editingPriceMap[p.id] ?? (p.price !== null ? String(p.price) : "")}
                          onChange={(e) =>
                            setEditingPriceMap((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          className="w-28 px-2 py-1 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0]"
                        />
                      </td>
                      <td className="py-3 px-3 text-[#B7AFA4]">
                        {p.active ? "Active" : "Inactive"}
                        {p.adminVerificationRequired && " · Verification Req."}
                      </td>
                      <td className="py-3 px-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() =>
                            upsertCatalogOverride({
                              id: p.id,
                              name: p.name,
                              category: p.category,
                              price: editingPriceMap[p.id]
                                ? Number(editingPriceMap[p.id])
                                : p.price,
                              active: p.active,
                              adminVerificationRequired: false,
                            })
                          }
                          className="px-3 py-1 rounded bg-[#C8A96A] text-[#1C1B1C] font-semibold hover:bg-[#D9BE87] transition-colors"
                        >
                          Save Price
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            upsertCatalogOverride({
                              id: p.id,
                              name: p.name,
                              category: p.category,
                              price: p.price,
                              active: !p.active,
                            })
                          }
                          className="px-3 py-1 rounded border border-[#C8A96A]/50 text-[#EDE8E0] hover:bg-[#2B282B]"
                        >
                          {p.active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* COLLECTIONS & COMBOS MANAGEMENT */}
        {section === "collections" && (
          <div className="space-y-6">
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                Signature Relationship Collections ({RELATIONSHIP_COLLECTIONS.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {RELATIONSHIP_COLLECTIONS.map((col) => (
                  <div
                    key={col.slug}
                    className="rounded-lg border border-[#C8A96A]/20 bg-[#2B282B] p-4 flex gap-3 items-center"
                  >
                    <div className="w-20 h-16 rounded overflow-hidden shrink-0 border border-[#C8A96A]/25">
                      <CollectionShowcaseVisual
                        photoSrc={col.image}
                        title={col.title}
                        groupCount={col.groupCount}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif-display text-sm font-semibold text-[#EDE8E0] truncate">
                        {col.title}
                      </div>
                      <div className="text-[11px] text-[#C8A96A] truncate">{col.subtitle}</div>
                      <div className="text-[10px] text-[#B7AFA4] mt-1">
                        Slug: {col.slug}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                Relationship Combo Pricing &amp; Verification ({combos.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#151415] text-[#C8A96A] border-b border-[#C8A96A]/25">
                      <th className="py-3 px-3">Combo</th>
                      <th className="py-3 px-3">Collection</th>
                      <th className="py-3 px-3">Supplied Price</th>
                      <th className="py-3 px-3">Verification</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8A96A]/15 tabular-nums">
                    {combos.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 px-3 font-semibold text-[#EDE8E0]">{c.name}</td>
                        <td className="py-3 px-3 text-[#B7AFA4]">{c.collectionName}</td>
                        <td className="py-3 px-3">
                          <input
                            type="number"
                            placeholder={c.price !== null ? String(c.price) : "Quote"}
                            value={editingPriceMap[c.id] ?? (c.price !== null ? String(c.price) : "")}
                            onChange={(e) =>
                              setEditingPriceMap((prev) => ({ ...prev, [c.id]: e.target.value }))
                            }
                            className="w-24 px-2 py-1 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0]"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <span className={c.adminVerificationRequired ? "text-[#D9BE87] font-semibold" : "text-[#C8A96A]"}>
                            {c.adminVerificationRequired ? "Needs Review" : "Verified"}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              upsertCatalogOverride({
                                id: c.id,
                                name: c.name,
                                category: c.collectionName,
                                price: editingPriceMap[c.id]
                                  ? Number(editingPriceMap[c.id])
                                  : c.price,
                                active: c.active,
                                adminVerificationRequired: false,
                              })
                            }
                            className="px-3 py-1 rounded bg-[#C8A96A] text-[#1C1B1C] font-semibold hover:bg-[#D9BE87] transition-colors"
                          >
                            Approve &amp; Save
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS MANAGEMENT */}
        {section === "orders" && (
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Live Orders &amp; Production Queue ({filteredOrders.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#C8A96A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Ref, customer, phone..."
                    className="pl-8 pr-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                >
                  <option value="All">All Statuses</option>
                  {[...ORDER_STATUS_STEPS, "Cancelled"].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <p className="text-xs text-[#B7AFA4]">No orders match the current filter.</p>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#EDE8E0] tabular-nums">
                        {ord.orderRef} · Pickup {ord.pickupCode} ·{" "}
                        <span className="text-[#C8A96A]">₹{ord.total.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="text-[#EDE8E0] mt-0.5">
                        {ord.customerName} ({ord.customerPhone}) — {ord.itemsSummary}
                      </div>
                      <div className="text-[#B7AFA4] mt-0.5">
                        {ord.fulfillmentLocation} · Payment: {ord.paymentStatus}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          ord.id && updateOrderStatus(ord.id, e.target.value as OrderStatus)
                        }
                        className="px-3 py-2 rounded border border-[#C8A96A]/35 bg-[#1C1B1C] text-xs font-medium text-[#EDE8E0]"
                      >
                        {[...ORDER_STATUS_STEPS, "Cancelled" as OrderStatus].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CUSTOMERS DIRECTORY */}
        {section === "customers" && (
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Registered Customers ({filteredCustomers.length})
              </h2>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#C8A96A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customer name or email..."
                  className="pl-8 pr-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
              </div>
            </div>

            {filteredCustomers.length === 0 ? (
              <p className="text-xs text-[#B7AFA4]">No registered customers found yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#151415] text-[#C8A96A] border-b border-[#C8A96A]/25">
                      <th className="py-3 px-3">Customer</th>
                      <th className="py-3 px-3">Email</th>
                      <th className="py-3 px-3">Phone</th>
                      <th className="py-3 px-3">Tier &amp; Loyalty</th>
                      <th className="py-3 px-3">Referral Code</th>
                      <th className="py-3 px-3 text-right">Orders</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8A96A]/15 tabular-nums">
                    {filteredCustomers.map((cust) => {
                      const orderCount = orders.filter((o) => o.customerUid === cust.uid).length;
                      return (
                        <tr key={cust.uid}>
                          <td className="py-3 px-3 font-semibold text-[#EDE8E0]">
                            {cust.displayName}
                          </td>
                          <td className="py-3 px-3 text-[#B7AFA4]">{cust.email}</td>
                          <td className="py-3 px-3 text-[#EDE8E0]">{cust.phone || "—"}</td>
                          <td className="py-3 px-3">
                            <span className="text-[#C8A96A] font-medium">
                              {cust.membershipTier || "Silver"}
                            </span>{" "}
                            · {cust.loyaltyPoints ?? 0} pts
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-[#B7AFA4]">
                            {cust.referralCode || "—"}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-[#C8A96A]">
                            {orderCount}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* UPLOADED CUSTOMER PHOTOS & ALBUM DRAFTS */}
        {section === "uploads" && (
          <div className="space-y-6">
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                Customer Uploaded Photo Designs ({allPhotoDesigns.length})
              </h2>
              {allPhotoDesigns.length === 0 ? (
                <p className="text-xs text-[#B7AFA4]">
                  No customer photo studio uploads saved yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allPhotoDesigns.map((d) => (
                    <div
                      key={d.id || `${d.ownerUid}-${d.updatedAt}`}
                      className="rounded-lg border border-[#C8A96A]/25 bg-[#2B282B] overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[4/3] bg-[#151415] overflow-hidden">
                        <SafeImage
                          src={d.previewDataUrl}
                          alt={d.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3.5 text-xs space-y-1">
                        <div className="font-semibold text-[#EDE8E0]">{d.title}</div>
                        <div className="text-[#C8A96A]">
                          {d.template} · {d.frame} · {d.filter}
                        </div>
                        {d.caption && (
                          <div className="text-[#B7AFA4] italic">&ldquo;{d.caption}&rdquo;</div>
                        )}
                        <div className="text-[10px] text-[#B7AFA4] pt-1">
                          Owner UID: {d.ownerUid.slice(0, 12)}…
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                Customer Album Designer Submissions ({allAlbumDesigns.length})
              </h2>
              {allAlbumDesigns.length === 0 ? (
                <p className="text-xs text-[#B7AFA4]">No album designer projects saved yet.</p>
              ) : (
                <div className="space-y-3">
                  {allAlbumDesigns.map((alb) => (
                    <div
                      key={alb.id || `${alb.ownerUid}-${alb.updatedAt}`}
                      className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex flex-wrap items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#EDE8E0]">{alb.title}</div>
                        <div className="text-[#B7AFA4] mt-0.5">
                          {alb.albumType} · {alb.photoCount} Photos · {alb.theme} · Cover:{" "}
                          {alb.coverColor}
                        </div>
                        <div className="text-[11px] text-[#B7AFA4] mt-0.5">
                          {alb.pagesSummary}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="font-bold text-[#C8A96A]">
                          ₹{alb.estimatedPrice.toLocaleString("en-IN")}
                        </div>
                        <span className="inline-block mt-1 px-2.5 py-0.5 rounded bg-[#151415] border border-[#C8A96A]/35 text-[#C8A96A] text-[10px] font-semibold">
                          {alb.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                Customer Slideshow Projects ({allSlideshowProjects.length})
              </h2>
              {allSlideshowProjects.length === 0 ? (
                <p className="text-xs text-[#B7AFA4]">No slideshow projects saved yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allSlideshowProjects.map((sp) => (
                    <div
                      key={sp.id || `${sp.ownerUid}-${sp.updatedAt}`}
                      className="rounded-lg border border-[#C8A96A]/25 bg-[#2B282B] overflow-hidden flex flex-col"
                    >
                      {sp.coverThumbnail && (
                        <div className="aspect-[16/9] bg-[#151415] overflow-hidden">
                          <SafeImage
                            src={sp.coverThumbnail}
                            alt={sp.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-3.5 text-xs space-y-1">
                        <div className="font-semibold text-[#EDE8E0]">{sp.title}</div>
                        <div className="text-[#C8A96A]">
                          {sp.categoryId} · {sp.aspectRatio} · {sp.slides.length} slides
                        </div>
                        <div className="text-[10px] text-[#B7AFA4] pt-1">
                          Owner UID: {sp.ownerUid.slice(0, 12)}…
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* EVENTS MANAGEMENT */}
        {section === "events" && (
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              Event Photo Booth Bookings
            </h2>
            {bookings.length === 0 ? (
              <p className="text-xs text-[#B7AFA4]">No event booth requests submitted yet.</p>
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex flex-wrap items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#EDE8E0]">
                      {b.bookingRef} · {b.eventCategory} ({b.packageTier})
                    </div>
                    <div className="text-[#B7AFA4]">
                      {b.name} ({b.phone}) · {b.eventDate} · {b.location}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {(["Approved", "Assigned", "Completed", "Rejected"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => b.id && updateBookingStatus(b.id, st)}
                        className={`px-3 py-1.5 rounded font-medium transition-colors ${
                          b.status === st
                            ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                            : "bg-[#1C1B1C] border border-[#C8A96A]/30 text-[#EDE8E0] hover:border-[#C8A96A]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* STALLS MANAGEMENT */}
        {section === "stalls" && (
          <div className="space-y-6">
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Add Operational Photography Stall
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Stall Name"
                  value={newStallName}
                  onChange={(e) => setNewStallName(e.target.value)}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newStallCity}
                  onChange={(e) => setNewStallCity(e.target.value)}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
                <input
                  type="text"
                  placeholder="Area"
                  value={newStallArea}
                  onChange={(e) => setNewStallArea(e.target.value)}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
                <input
                  type="text"
                  placeholder="Full Address"
                  value={newStallAddress}
                  onChange={(e) => setNewStallAddress(e.target.value)}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!newStallName || !newStallCity) return;
                  await saveStall({
                    id: `stall-${Date.now()}`,
                    name: newStallName,
                    venueType: "Colleges",
                    city: newStallCity,
                    area: newStallArea || newStallCity,
                    address: newStallAddress || newStallArea,
                    hours: "10:00 AM – 7:00 PM",
                    phone: "+91 90000 00000",
                    pickupAvailable: true,
                    isSample: false,
                    active: true,
                    services: "Frames, Albums, Polaroids, Pickup",
                    image: stalls[0]?.image || "",
                    mapCoords: { x: 45, y: 45 },
                  });
                  setNewStallName("");
                  setNewStallCity("");
                  setNewStallArea("");
                  setNewStallAddress("");
                }}
                className="px-5 py-2.5 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Save Live Stall
              </button>
            </div>

            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-3">
              {stalls.map((st) => (
                <div
                  key={st.id}
                  className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex justify-between items-center text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#EDE8E0]">
                      {st.name} ({st.city})
                    </div>
                    <div className="text-[#B7AFA4]">{st.address}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveStall({ ...st, active: !st.active })}
                    className="px-3 py-1.5 rounded border border-[#C8A96A]/50 text-[#EDE8E0] hover:bg-[#1C1B1C]"
                  >
                    {st.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QR GALLERIES */}
        {section === "galleries" && (
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-5">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              Create Private Event QR Gallery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Event Name"
                value={newGalName}
                onChange={(e) => setNewGalName(e.target.value)}
                className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              />
              <input
                type="text"
                placeholder="Event Code (e.g. MM-GALA-26)"
                value={newGalCode}
                onChange={(e) => setNewGalCode(e.target.value)}
                className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              />
              <input
                type="text"
                placeholder="Private Passcode"
                value={newGalPass}
                onChange={(e) => setNewGalPass(e.target.value)}
                className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!newGalName || !newGalCode) return;
                await saveGallery({
                  id: `gal-${Date.now()}`,
                  eventName: newGalName,
                  eventCode: newGalCode.toUpperCase(),
                  eventDate: new Date().toISOString().slice(0, 10),
                  venue: "Main Campus Pavilion",
                  isPrivate: true,
                  passcode: newGalPass,
                  downloadAllowed: true,
                  expiresAt: "2026-12-31",
                  photoCount: galleries[0]?.samplePhotos.length || 3,
                  active: true,
                  samplePhotos: galleries[0]?.samplePhotos || [],
                });
                setNewGalName("");
                setNewGalCode("");
              }}
              className="px-5 py-2.5 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Generate QR Event Gallery
            </button>
          </div>
        )}

        {/* STAFF RBAC */}
        {section === "staff" && (
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-5">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              Assign Backend Staff Role (RBAC Tiers)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Firebase User UID"
                value={staffUid}
                onChange={(e) => setStaffUid(e.target.value)}
                className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              />
              <input
                type="email"
                placeholder="Staff Email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              />
              <input
                type="text"
                placeholder="Staff Name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              />
              <select
                value={staffRoleVal}
                onChange={(e) => setStaffRoleVal(e.target.value as StaffRoleType)}
                className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              >
                <option value="ceo">CEO</option>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="studio_manager">Studio Manager</option>
                <option value="photography_staff">Photography Staff</option>
                <option value="event_manager">Event Manager</option>
                <option value="stall_manager">Stall Manager</option>
                <option value="order_processing_staff">Order Processing Staff</option>
              </select>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!staffUid || !staffEmail || !staffName) {
                  pushToast("error", "Enter UID, Email, and Name.");
                  return;
                }
                await saveStaffMember({
                  uid: staffUid.trim(),
                  email: staffEmail.trim(),
                  name: staffName.trim(),
                  role: staffRoleVal,
                  assignedLocation: "Main Studio",
                  active: true,
                });
                setStaffUid("");
                setStaffEmail("");
                setStaffName("");
              }}
              className="px-5 py-2.5 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Assign Role
            </button>

            <div className="divide-y divide-[#C8A96A]/15 text-xs pt-2">
              {staffRoster.map((sr) => (
                <div key={sr.uid} className="py-3 flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-[#EDE8E0]">{sr.name}</span>{" "}
                    <span className="text-[#B7AFA4]">({sr.email})</span>
                  </div>
                  <span className="font-semibold text-[#C8A96A]">{sr.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MARKETING & POSTER CLAIMS VERIFICATION */}
        {section === "marketing" && (
          <div className="space-y-6">
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Poster Claims &amp; Campaign Verification
              </h2>
              <div className="divide-y divide-[#C8A96A]/15 text-xs">
                {campaigns.map((camp) => (
                  <div key={camp.id} className="py-3.5 flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <div className="font-semibold text-[#EDE8E0]">{camp.title}</div>
                      <div className="text-[#B7AFA4]">{camp.highlight}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        saveCampaign({
                          ...camp,
                          published: !camp.published,
                          verificationStatus: !camp.published ? "Verified" : "Admin Verification Required",
                        })
                      }
                      className={`px-3.5 py-1.5 rounded font-semibold transition-colors ${
                        camp.published
                          ? "bg-[#151415] border border-[#C8A96A] text-[#C8A96A]"
                          : "bg-[#C8A96A] text-[#1C1B1C]"
                      }`}
                    >
                      {camp.published ? "Published (Verified)" : "Verify & Publish Claim"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Create Discount Coupon
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Coupon Code (e.g. DIWALI20)"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs uppercase"
                />
                <input
                  type="number"
                  placeholder="Discount %"
                  value={newCouponPct}
                  onChange={(e) => setNewCouponPct(Number(e.target.value))}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
                <input
                  type="number"
                  placeholder="Min Order (₹)"
                  value={newCouponMin}
                  onChange={(e) => setNewCouponMin(Number(e.target.value))}
                  className="px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!newCouponCode) return;
                  await saveCoupon({
                    id: `coup-${Date.now()}`,
                    code: newCouponCode.toUpperCase(),
                    discountPercent: newCouponPct,
                    minOrder: newCouponMin,
                    description: `${newCouponPct}% off orders above ₹${newCouponMin}`,
                    active: true,
                  });
                  setNewCouponCode("");
                }}
                className="px-5 py-2.5 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Save Coupon Rule
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export function CeoDashboardPage() {
  const {
    user,
    isCEO,
    orders,
    bookings,
    products,
    combos,
    customers,
    staffRoster,
    allPhotoDesigns,
    allAlbumDesigns,
    allSlideshowProjects,
    updateOrderStatus,
    navigateTo,
  } = useApp();

  const [chartScale, setChartScale] = useState<"daily" | "monthly" | "yearly">("monthly");

  const validOrders = useMemo(() => orders.filter((o) => o.status !== "Cancelled"), [orders]);
  const totalRevenue = useMemo(() => validOrders.reduce((s, o) => s + o.total, 0), [validOrders]);
  const avgOrderValue = useMemo(
    () => (validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0),
    [validOrders, totalRevenue]
  );
  const activeProductionCount = useMemo(
    () => orders.filter((o) => !["Delivered", "Collected", "Cancelled"].includes(o.status)).length,
    [orders]
  );
  const creativeStudioCount = allPhotoDesigns.length + allAlbumDesigns.length + allSlideshowProjects.length;

  const fulfillmentSplit = useMemo(() => {
    const map: Record<string, { label: string; count: number; revenue: number }> = {
      home_delivery: { label: "Home & Courier Delivery", count: 0, revenue: 0 },
      free_delivery: { label: "Complimentary Free Delivery", count: 0, revenue: 0 },
      studio_pickup: { label: "Studio Counter Pickup", count: 0, revenue: 0 },
      stall_pickup: { label: "Campus / Mall Stall Pickup", count: 0, revenue: 0 },
      kiosk_pickup: { label: "Self-Service Touch Kiosk", count: 0, revenue: 0 },
    };
    validOrders.forEach((o) => {
      const key = o.fulfillmentType in map ? o.fulfillmentType : "home_delivery";
      map[key].count += 1;
      map[key].revenue += o.total;
    });
    return Object.values(map);
  }, [validOrders]);

  const bookingPipeline = useMemo(() => {
    const counts = { Requested: 0, Approved: 0, Assigned: 0, Completed: 0, Rejected: 0 };
    bookings.forEach((b) => {
      if (b.status in counts) counts[b.status as keyof typeof counts] += 1;
    });
    return counts;
  }, [bookings]);

  if (!user || !isCEO) {
    return (
      <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-[78vh] flex items-center justify-center p-6">
        <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/45 p-8 max-w-md text-center space-y-4 shadow-2xl">
          <Crown className="w-10 h-10 text-[#C8A96A] mx-auto" />
          <h1 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
            CEO Executive Access Required
          </h1>
          <p className="text-xs text-[#B7AFA4] leading-relaxed">
            This strategic command center is restricted to verified CEO and Owner accounts.
          </p>
          <button
            type="button"
            onClick={() => navigateTo("admin-login")}
            className="px-6 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
          >
            Sign In via Executive Portal
          </button>
        </div>
      </div>
    );
  }

  const chartData =
    chartScale === "daily"
      ? [
          { label: "Mon", val: 5800 },
          { label: "Tue", val: 7900 },
          { label: "Wed", val: 6400 },
          { label: "Thu", val: 11200 },
          { label: "Fri", val: 14800 },
          { label: "Sat", val: 19400 },
          { label: "Sun", val: Math.max(11500, totalRevenue) },
        ]
      : chartScale === "monthly"
      ? [
          { label: "Oct", val: 54000 },
          { label: "Nov", val: 72000 },
          { label: "Dec", val: 96000 },
          { label: "Jan", val: 84000 },
          { label: "Feb", val: 128000 },
          { label: "Mar", val: Math.max(105000, totalRevenue) },
        ]
      : [
          { label: "2023", val: 480000 },
          { label: "2024", val: 740000 },
          { label: "2025", val: 1020000 },
          { label: "2026", val: Math.max(1290000, totalRevenue) },
        ];
  const maxVal = Math.max(...chartData.map((d) => d.val), 1);

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-10">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Executive Header */}
        <div className="bg-[#151415] rounded-2xl border border-[#C8A96A]/45 p-6 sm:p-8 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C8A96A] font-semibold">
              <Crown className="w-4 h-4" />
              <span>MindFulAI Memories · CEO Executive Command</span>
            </div>
            <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-white">
              Executive Growth, Revenue &amp; Studio Oversight
            </h1>
            <p className="mt-1 text-xs text-[#B7AFA4]">
              Verified CEO Session: <span className="text-[#EDE8E0]">{user.email}</span> · Live
              Firestore synchronization active
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigateTo("admin")}
              className="px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Open Admin Command Console</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo("staff")}
              className="px-5 py-2.5 rounded-md border border-[#C8A96A]/55 text-[#EDE8E0] text-xs font-medium hover:bg-[#242224] transition-colors"
            >
              Staff Production Desk
            </button>
          </div>
        </div>

        {/* Executive KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 tabular-nums">
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/30 p-6 shadow-lg">
            <div className="flex items-center justify-between text-xs text-[#B7AFA4]">
              <span>Gross Studio Revenue</span>
              <DollarSign className="w-4 h-4 text-[#C8A96A]" />
            </div>
            <div className="mt-2 font-serif-display text-3xl font-bold text-[#C8A96A]">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11px] text-[#B7AFA4]">
              Across {validOrders.length} verified order(s)
            </div>
          </div>

          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/30 p-6 shadow-lg">
            <div className="flex items-center justify-between text-xs text-[#B7AFA4]">
              <span>Average Order Value</span>
              <TrendingUp className="w-4 h-4 text-[#C8A96A]" />
            </div>
            <div className="mt-2 font-serif-display text-3xl font-bold text-[#EDE8E0]">
              ₹{avgOrderValue.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11px] text-[#B7AFA4]">
              {products.length} products · {combos.length} relationship combos
            </div>
          </div>

          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/30 p-6 shadow-lg">
            <div className="flex items-center justify-between text-xs text-[#B7AFA4]">
              <span>Active Production Pipeline</span>
              <Package className="w-4 h-4 text-[#C8A96A]" />
            </div>
            <div className="mt-2 font-serif-display text-3xl font-bold text-[#EDE8E0]">
              {activeProductionCount}
            </div>
            <div className="mt-1 text-[11px] text-[#B7AFA4]">
              {bookings.length} event booth booking(s) tracked
            </div>
          </div>

          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/30 p-6 shadow-lg">
            <div className="flex items-center justify-between text-xs text-[#B7AFA4]">
              <span>Customer &amp; Studio Engagement</span>
              <Users className="w-4 h-4 text-[#C8A96A]" />
            </div>
            <div className="mt-2 font-serif-display text-3xl font-bold text-[#EDE8E0]">
              {customers.length} <span className="text-base font-normal text-[#B7AFA4]">accounts</span>
            </div>
            <div className="mt-1 text-[11px] text-[#C8A96A]">
              {creativeStudioCount} saved designs, albums &amp; slideshows
            </div>
          </div>
        </div>

        {/* Chart + Channel Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  Executive Revenue Trajectory
                </h2>
                <p className="text-xs text-[#B7AFA4]">
                  Switch cadence to review short-term and annual growth
                </p>
              </div>
              <div className="inline-flex rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] p-1">
                {(["daily", "monthly", "yearly"] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setChartScale(sc)}
                    className={`px-3 py-1.5 rounded text-xs capitalize font-medium ${
                      chartScale === sc
                        ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                        : "text-[#EDE8E0]"
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4">
              {chartData.map((bar) => {
                const pct = Math.max(14, Math.round((bar.val / maxVal) * 100));
                return (
                  <div key={bar.label} className="flex flex-col items-center h-full justify-end">
                    <span className="text-[10px] text-[#B7AFA4] tabular-nums mb-1">
                      ₹{(bar.val / 1000).toFixed(0)}k
                    </span>
                    <div
                      className="w-full max-w-[46px] rounded-t-md bg-gradient-to-t from-[#6F5528] via-[#C8A96A] to-[#E5CD96] transition-all"
                      style={{ height: `${pct}%` }}
                    />
                    <span className="text-xs font-medium text-[#EDE8E0] mt-2">{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg flex flex-col justify-between space-y-5">
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Fulfillment &amp; Channel Split
              </h2>
              <p className="text-xs text-[#B7AFA4]">Live distribution across delivery &amp; studios</p>
              <div className="mt-4 space-y-3">
                {fulfillmentSplit.map((ch) => (
                  <div
                    key={ch.label}
                    className="p-3 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex items-center justify-between text-xs tabular-nums"
                  >
                    <div>
                      <div className="font-semibold text-[#EDE8E0]">{ch.label}</div>
                      <div className="text-[#B7AFA4] text-[11px]">{ch.count} order(s)</div>
                    </div>
                    <div className="font-bold text-[#C8A96A]">
                      ₹{ch.revenue.toLocaleString("en-IN")}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#C8A96A]/20">
              <div className="text-xs font-semibold text-[#C8A96A] mb-2">
                Event Booth Pipeline &amp; Creative Breakdown
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-[#B7AFA4] tabular-nums">
                <div>Requested Booths: <strong className="text-[#EDE8E0]">{bookingPipeline.Requested}</strong></div>
                <div>Approved / Assigned: <strong className="text-[#EDE8E0]">{bookingPipeline.Approved + bookingPipeline.Assigned}</strong></div>
                <div>Photo Designs: <strong className="text-[#EDE8E0]">{allPhotoDesigns.length}</strong></div>
                <div>Slideshows &amp; Albums: <strong className="text-[#EDE8E0]">{allSlideshowProjects.length + allAlbumDesigns.length}</strong></div>
              </div>
            </div>
          </div>
        </div>

        {/* High-Value Orders & Staff Roster Oversight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Recent Orders Oversight
              </h2>
              <button
                type="button"
                onClick={() => navigateTo("admin")}
                className="text-xs font-semibold text-[#C8A96A] hover:underline"
              >
                Manage All in Admin Console →
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-xs text-[#B7AFA4]">No customer orders recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {orders.slice(0, 8).map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#EDE8E0] tabular-nums">
                        {ord.orderRef} · {ord.customerName} ·{" "}
                        <span className="text-[#C8A96A]">₹{ord.total.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="text-[#B7AFA4] truncate max-w-md">{ord.itemsSummary}</div>
                    </div>
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        ord.id && updateOrderStatus(ord.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-1.5 rounded border border-[#C8A96A]/35 bg-[#1C1B1C] text-xs font-medium text-[#EDE8E0]"
                    >
                      {[...ORDER_STATUS_STEPS, "Cancelled" as OrderStatus].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              Leadership &amp; Staff Roster
            </h2>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded bg-[#151415] border border-[#C8A96A]/35">
                <div className="font-semibold text-[#C8A96A]">Executive Governance</div>
                <div className="text-[#EDE8E0] mt-1">CEO: ceo.mfai@gmail.com</div>
                <div className="text-[#EDE8E0]">Admin: pavithranj.mfai@gmail.com</div>
                <div className="text-[#B7AFA4]">Owner: ksthivyaa@gmail.com</div>
              </div>
              {staffRoster.map((sr) => (
                <div
                  key={sr.uid}
                  className="p-3 rounded bg-[#2B282B] border border-[#C8A96A]/20 flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#EDE8E0] truncate">{sr.name}</div>
                    <div className="text-[11px] text-[#B7AFA4] truncate">{sr.email}</div>
                  </div>
                  <span className="text-[10px] font-semibold uppercase text-[#C8A96A] ml-2">
                    {sr.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StaffDashboardPage() {
  const { user, isStaff, orders, updateOrderStatus, navigateTo, pushToast } = useApp();
  const [pickupPhone, setPickupPhone] = useState("");
  const [pickupCodeInput, setPickupCodeInput] = useState("");
  const [matchedOrder, setMatchedOrder] = useState<OrderRecord | null>(null);

  if (!user || !isStaff) {
    return <AdminLoginPage />;
  }

  const handleCounterSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = pickupPhone.replace(/\D/g, "");
    const found = orders.find(
      (o) =>
        o.pickupCode.toUpperCase() === pickupCodeInput.trim().toUpperCase() &&
        o.customerPhone.replace(/\D/g, "").endsWith(cleanPhone.slice(-8))
    );
    if (!found) {
      setMatchedOrder(null);
      pushToast("error", "No matching pickup order found for that phone & pickup code.");
      return;
    }
    setMatchedOrder(found);
  };

  const confirmHandover = async () => {
    if (!matchedOrder?.id) return;
    await updateOrderStatus(matchedOrder.id, "Collected", {
      collectedByStaff: user.displayName || user.email || "Studio Staff",
      collectedAt: new Date().toISOString(),
    });
    setMatchedOrder({ ...matchedOrder, status: "Collected" });
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-[#151415] text-[#EDE8E0] rounded-xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 border border-[#C8A96A]/40 shadow-xl">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#C8A96A]">
              Staff Production Workflow
            </span>
            <h1 className="font-serif-display text-3xl font-semibold text-white mt-1">
              Consultation → Order → Edit &amp; Design → Production → Delivery
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigateTo("kiosk")}
            className="px-4 py-2 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
          >
            Open Touch Kiosk
          </button>
        </div>

        {/* Counter Pickup Verification Desk */}
        <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
          <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
            Collection Counter Verification
          </h2>
          <form onSubmit={handleCounterSearch} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="tel"
              required
              value={pickupPhone}
              onChange={(e) => setPickupPhone(e.target.value)}
              placeholder="Customer Mobile Number"
              className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
            />
            <input
              type="text"
              required
              value={pickupCodeInput}
              onChange={(e) => setPickupCodeInput(e.target.value)}
              placeholder="Pickup Code (e.g. PK-4092)"
              className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
            />
            <button
              type="submit"
              className="py-2.5 px-4 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Verify Collection Eligibility
            </button>
          </form>

          {matchedOrder && (
            <div className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-semibold text-[#EDE8E0]">
                  {matchedOrder.orderRef} · {matchedOrder.customerName} ({matchedOrder.status})
                </div>
                <div className="text-[#B7AFA4]">{matchedOrder.itemsSummary}</div>
              </div>
              {matchedOrder.status !== "Collected" ? (
                <button
                  type="button"
                  onClick={confirmHandover}
                  className="px-4 py-2 rounded bg-[#C8A96A] text-[#1C1B1C] font-semibold hover:bg-[#D9BE87] transition-colors"
                >
                  Confirm Handover &amp; Mark Collected
                </button>
              ) : (
                <span className="font-semibold text-[#C8A96A]">✓ Collected &amp; Logged</span>
              )}
            </div>
          )}
        </div>

        {/* Production Jobs Board */}
        <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
          <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
            Active Print &amp; Quality Check Queue
          </h2>
          <div className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-xs text-[#B7AFA4]">No active production orders.</p>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#EDE8E0] tabular-nums">
                      {ord.orderRef} · {ord.customerName}
                    </div>
                    <div className="text-[#B7AFA4]">{ord.itemsSummary}</div>
                  </div>
                  <select
                    value={ord.status}
                    onChange={(e) =>
                      ord.id && updateOrderStatus(ord.id, e.target.value as OrderStatus)
                    }
                    className="px-3 py-2 rounded border border-[#C8A96A]/35 bg-[#1C1B1C] text-xs font-medium text-[#EDE8E0]"
                  >
                    {ORDER_STATUS_STEPS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
