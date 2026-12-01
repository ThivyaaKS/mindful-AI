import React, { useState } from "react";
import QRCode from "qrcode";
import {
  Award,
  BookOpen,
  Check,
  CreditCard,
  Film,
  Heart,
  MapPin,
  Package,
  ShoppingBag,
  Trash2,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { CopperOrnament, SafeImage } from "../components/BrandLogo";
import { useApp } from "../context/AppContext";
import { getSlideshowCategory } from "../data/slideshowCategories";
import { OrderRecord } from "../types";

const FREE_DELIVERY_THRESHOLD = 1499;

export function CartPage() {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    navigateTo,
    coupons,
  } = useApp();

  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const subtotal = cart.reduce(
    (sum, item) => sum + (item.unitPrice + (item.upgradePrice || 0)) * item.quantity,
    0
  );
  const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const freeDeliveryQualified = subtotal - discount >= FREE_DELIVERY_THRESHOLD;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - (subtotal - discount));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <CopperOrnament label="Your Memory Bag" />
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0] text-center mt-2 mb-10">
          Shopping Bag
        </h1>

        {cart.length === 0 ? (
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-12 text-center max-w-xl mx-auto shadow-xl">
            <ShoppingBag className="w-10 h-10 text-[#C8A96A] mx-auto mb-3" />
            <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
              Your Memory Bag Is Empty
            </h2>
            <p className="mt-2 text-sm text-[#B7AFA4]">
              Explore our curated albums, frames, wall calendars, and relationship combos to begin.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigateTo("shop")}
                className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Browse Store
              </button>
              <button
                type="button"
                onClick={() => navigateTo("collections")}
                className="px-6 py-3 rounded-md border border-[#C8A96A]/55 text-[#EDE8E0] text-sm font-medium hover:bg-[#2B282B] transition-colors"
              >
                Explore Combos
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free Delivery Threshold Banner */}
              <div className="bg-[#151415] text-[#EDE8E0] rounded-xl p-4 text-xs flex flex-wrap items-center justify-between gap-3 border border-[#C8A96A]/35">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#C8A96A] shrink-0" />
                  <span>
                    {freeDeliveryQualified
                      ? "Your order qualifies for complimentary Free Home Delivery."
                      : `Add ₹${remainingForFree.toLocaleString("en-IN")} more to unlock Free Home Delivery (₹${FREE_DELIVERY_THRESHOLD.toLocaleString("en-IN")}+).`}
                  </span>
                </div>
                <span className="font-semibold text-[#C8A96A] whitespace-nowrap">
                  Studio / Stall Pickup: Always Free
                </span>
              </div>

              {cart.map((item) => {
                const lineUnit = item.unitPrice + (item.upgradePrice || 0);
                return (
                  <div
                    key={item.cartItemId}
                    className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-5 flex flex-col sm:flex-row gap-5 items-center shadow-lg"
                  >
                    <div className="relative w-28 h-24 rounded-lg overflow-hidden bg-[#151415] border border-[#C8A96A]/25 shrink-0">
                      <SafeImage
                        src={item.previewDataUrl || item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      {item.previewDataUrl && (
                        <span className="absolute bottom-1 left-1 right-1 text-[9px] text-center bg-[#151415]/90 text-[#C8A96A] rounded px-1 py-0.5">
                          Your Upload
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold">
                        {item.category}
                      </div>
                      <h3 className="font-serif-display text-lg font-semibold text-[#EDE8E0]">
                        {item.name}
                      </h3>
                      <div className="text-xs text-[#B7AFA4] mt-1 space-y-0.5">
                        {item.selectedSize && <div>Edition: {item.selectedSize}</div>}
                        {item.selectedVariation && <div>Finish: {item.selectedVariation}</div>}
                        {item.upgradeSelected && (
                          <div className="text-[#D9BE87] font-medium">
                            Upgrade: {item.upgradeSelected} (+₹
                            {(item.upgradePrice || 0).toLocaleString("en-IN")})
                          </div>
                        )}
                        {item.customNotes && <div>Note: {item.customNotes}</div>}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="inline-flex items-center border border-[#C8A96A]/30 rounded bg-[#2B282B]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartItemId, item.quantity - 1)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-[#EDE8E0]"
                        >
                          −
                        </button>
                        <span className="px-2.5 text-xs font-semibold tabular-nums text-[#EDE8E0]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartItemId, item.quantity + 1)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-[#EDE8E0]"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right min-w-[80px] tabular-nums">
                        <div className="font-semibold text-[#C8A96A]">
                          ₹{(lineUnit * item.quantity).toLocaleString("en-IN")}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="p-2 text-[#B7AFA4] hover:text-red-400"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-xl space-y-5">
              <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                Order Summary
              </h2>

              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="block text-xs font-semibold text-[#C8A96A]">
                  Promo / Campus Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="e.g. CAMPUS10 or FAMILY15"
                    className="flex-1 px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className={`text-xs ${couponMsg.ok ? "text-[#C8A96A]" : "text-red-400"}`}>
                    {couponMsg.text}
                  </p>
                )}
                {coupons.length > 0 && (
                  <div className="text-[11px] text-[#B7AFA4]">
                    Active codes:{" "}
                    {coupons
                      .filter((c) => c.active)
                      .map((c) => `${c.code} (${c.discountPercent}% off)`)
                      .join(" · ")}
                  </div>
                )}
              </form>

              <div className="space-y-2.5 text-sm pt-4 border-t border-[#C8A96A]/20 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#B7AFA4]">Subtotal</span>
                  <span className="font-medium text-[#EDE8E0]">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-[#C8A96A]">
                    <span>
                      Coupon ({appliedCoupon.code}){" "}
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="underline text-[11px] ml-1"
                      >
                        Remove
                      </button>
                    </span>
                    <span>−₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-[#B7AFA4]">
                  <span>Delivery / Pickup</span>
                  <span>Calculated at Checkout</span>
                </div>
                <div className="pt-3 border-t border-[#C8A96A]/20 flex justify-between text-lg font-semibold text-[#C8A96A]">
                  <span>Estimated Total</span>
                  <span>₹{(subtotal - discount).toLocaleString("en-IN")}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigateTo("checkout")}
                className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const {
    cart,
    appliedCoupon,
    user,
    userProfile,
    stalls,
    signInWithGoogle,
    createOrder,
    clearCart,
    navigateTo,
    pushToast,
    capabilities,
  } = useApp();

  const [customerName, setCustomerName] = useState(
    userProfile?.displayName || user?.displayName || ""
  );
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [fulfillmentType, setFulfillmentType] = useState<
    "home_delivery" | "studio_pickup" | "stall_pickup"
  >("home_delivery");
  const [address, setAddress] = useState(userProfile?.defaultAddress || "");
  const [selectedStall, setSelectedStall] = useState(stalls[0]?.name || "Flagship Studio");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupSlot, setPickupSlot] = useState("2:00 PM – 5:00 PM");
  const [paymentMethod, setPaymentMethod] = useState<
    "UPI" | "Debit Card" | "Credit Card" | "Net Banking" | "Wallets"
  >("UPI");
  const [simulateFailure, setSimulateFailure] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [confirmQr, setConfirmQr] = useState<string>("");

  const subtotal = cart.reduce(
    (sum, item) => sum + (item.unitPrice + (item.upgradePrice || 0)) * item.quantity,
    0
  );
  const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const freeDeliveryQualified = subtotal - discount >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    fulfillmentType === "home_delivery" ? (freeDeliveryQualified ? 0 : 79) : 0;
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);

    if (!user) {
      pushToast("info", "Please sign in with Google to verify your order and save receipts.");
      await signInWithGoogle();
      return;
    }
    if (cart.length === 0) {
      pushToast("error", "Your shopping bag is empty.");
      return;
    }

    setProcessing(true);
    try {
      const orderRef = `MM-${Math.floor(100000 + Math.random() * 900000)}`;
      const pickupCode = `PK-${Math.floor(1000 + Math.random() * 9000)}`;

      const initRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountInr: finalTotal,
          orderRef,
          method: paymentMethod,
        }),
      });
      const initData = await initRes.json();
      if (!initRes.ok) {
        setPaymentError(initData.error || "Unable to initiate payment.");
        return;
      }

      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: initData.mode,
          razorpayOrderId: initData.razorpayOrderId,
          simulateFailure,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData.verified) {
        setPaymentError(
          verifyData.error || "Payment could not be verified. Please retry with another method."
        );
        return;
      }

      const finalFulfillmentType =
        fulfillmentType === "home_delivery" && freeDeliveryQualified
          ? "free_delivery"
          : fulfillmentType;

      const fulfillmentLocation =
        fulfillmentType === "home_delivery"
          ? address
          : selectedStall;

      const created = await createOrder({
        orderRef,
        pickupCode,
        customerUid: user.uid,
        customerName: customerName.trim() || user.displayName || "Guest",
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || user.email || "",
        fulfillmentType: finalFulfillmentType,
        fulfillmentLocation,
        pickupSlot:
          fulfillmentType === "home_delivery"
            ? "Standard Courier Dispatch"
            : `${pickupDate || "Next Studio Day"} · ${pickupSlot}`,
        status: "Payment Confirmed",
        paymentStatus: verifyData.paymentStatus,
        paymentRef: verifyData.paymentRef,
        subtotal,
        discount,
        deliveryFee,
        total: finalTotal,
        couponCode: appliedCoupon?.code,
        itemsCount: cart.reduce((s, c) => s + c.quantity, 0),
        itemsSummary: cart.map((c) => `${c.quantity}× ${c.name}`).join(", "),
        createdAt: new Date().toISOString(),
      });

      const qrUrl = await QRCode.toDataURL(`${orderRef}|${pickupCode}`);
      setConfirmQr(qrUrl);
      setConfirmedOrder(created);
      clearCart();
      pushToast("success", `Order ${orderRef} confirmed!`);
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : "Order placement failed.");
    } finally {
      setProcessing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-14">
        <div className="max-w-2xl mx-auto px-4 bg-[#242224] rounded-xl border border-[#C8A96A]/50 p-8 sm:p-10 shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#C8A96A] text-[#1C1B1C] flex items-center justify-center mx-auto">
            <Check className="w-7 h-7" />
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#EDE8E0]">
            Thank You — Your Memories Are In Production
          </h1>
          <p className="text-sm text-[#B7AFA4]">
            Payment verified (
            {confirmedOrder.paymentStatus === "paid_test_mode"
              ? "Razorpay Test Mode"
              : "Razorpay Verified"}
            ) · Ref <strong className="tabular-nums text-[#C8A96A]">{confirmedOrder.paymentRef}</strong>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#151415] p-5 rounded-xl border border-[#C8A96A]/30 text-left text-xs">
            <div>
              <div className="text-[#B7AFA4]">Order Reference</div>
              <div className="text-lg font-bold text-[#EDE8E0] tabular-nums">
                {confirmedOrder.orderRef}
              </div>
              <div className="text-[#B7AFA4] mt-2">Pickup Verification Code</div>
              <div className="text-base font-bold text-[#C8A96A] tabular-nums">
                {confirmedOrder.pickupCode}
              </div>
            </div>
            <div className="flex flex-col sm:items-end justify-between">
              {confirmQr && (
                <img
                  src={confirmQr}
                  alt="Order QR"
                  className="w-24 h-24 rounded border border-[#C8A96A]/40 bg-white p-0.5"
                />
              )}
              <div className="text-[11px] text-[#EDE8E0] mt-2">
                {confirmedOrder.fulfillmentLocation}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigateTo("tracking", { orderRef: confirmedOrder.orderRef })}
              className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Track Order Live
            </button>
            <button
              type="button"
              onClick={() => navigateTo("dashboard")}
              className="px-6 py-3 rounded-md border border-[#C8A96A]/55 text-[#EDE8E0] text-sm font-medium hover:bg-[#2B282B]"
            >
              View in Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <CopperOrnament label="Secure Checkout" />
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0] text-center mt-2 mb-10">
          Delivery, Pickup &amp; Payment
        </h1>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Customer Contact */}
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                1. Customer &amp; Collection Contact
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Registered Mobile Number (Required for Pickup)"
                  className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
              </div>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Email for Order Receipts"
                className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              />
            </div>

            {/* Fulfillment */}
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                2. Choose Delivery or Physical Collection
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: "home_delivery",
                    title: freeDeliveryQualified ? "Free Home Delivery" : "Home Delivery (₹79)",
                    sub: "Doorstep courier",
                  },
                  { id: "studio_pickup", title: "Studio Pickup (Free)", sub: "Select studio & slot" },
                  { id: "stall_pickup", title: "Event Stall Pickup", sub: "Collect at campus/stall" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFulfillmentType(opt.id as typeof fulfillmentType)}
                    className={`p-3.5 rounded-lg border text-left transition-colors ${
                      fulfillmentType === opt.id
                        ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                        : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.title}</div>
                    <div className="text-[11px] opacity-80 mt-0.5">{opt.sub}</div>
                  </button>
                ))}
              </div>

              {fulfillmentType === "home_delivery" ? (
                <textarea
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Full delivery street address, landmark, city, and PIN code..."
                  className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={selectedStall}
                    onChange={(e) => setSelectedStall(e.target.value)}
                    className="sm:col-span-3 px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  >
                    {stalls.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.city})
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  />
                  <select
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                    className="sm:col-span-2 px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  >
                    <option>10:30 AM – 1:30 PM</option>
                    <option>2:00 PM – 5:00 PM</option>
                    <option>5:30 PM – 8:30 PM</option>
                  </select>
                </div>
              )}
            </div>

            {/* Razorpay Payment */}
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  3. Razorpay Payment
                </h2>
                <span className="text-[11px] font-semibold text-[#C8A96A]">
                  {capabilities.razorpayConfigured
                    ? "Razorpay Configured"
                    : "Razorpay Test Sandbox Mode"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(["UPI", "Debit Card", "Credit Card", "Net Banking", "Wallets"] as const).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2.5 px-2 rounded text-xs font-medium border transition-colors ${
                        paymentMethod === m
                          ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                          : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                      }`}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>

              <label className="flex items-center gap-2 text-xs text-[#B7AFA4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={(e) => setSimulateFailure(e.target.checked)}
                  className="accent-[#C8A96A]"
                />
                <span>Test failed-payment handling (simulates gateway decline)</span>
              </label>

              {paymentError && (
                <div className="p-3 rounded bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                  {paymentError}
                </div>
              )}
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-5 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-xl space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              Order Review ({cart.length} item{cart.length === 1 ? "" : "s"})
            </h2>
            <div className="max-h-60 overflow-y-auto divide-y divide-[#C8A96A]/15 text-xs">
              {cart.map((c) => (
                <div key={c.cartItemId} className="py-2.5 flex justify-between gap-2">
                  <span className="text-[#EDE8E0]">
                    {c.quantity}× {c.name}
                  </span>
                  <span className="font-semibold tabular-nums text-[#C8A96A]">
                    ₹{((c.unitPrice + (c.upgradePrice || 0)) * c.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-[#C8A96A]/20 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#B7AFA4]">Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#C8A96A]">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>−₹{discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#B7AFA4]">Delivery Fee</span>
                <span>{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
              </div>
              <div className="pt-2 border-t border-[#C8A96A]/20 flex justify-between text-lg font-bold text-[#C8A96A]">
                <span>Payable Total</span>
                <span>₹{finalTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing || cart.length === 0}
              className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>
                {processing
                  ? "Verifying Payment..."
                  : user
                  ? `Pay ₹${finalTotal.toLocaleString("en-IN")} (${paymentMethod})`
                  : "Sign in with Google & Pay"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CustomerAuthPage({ mode = "login" }: { mode?: "login" | "register" }) {
  const { user, signInWithGoogle, navigateTo } = useApp();

  if (user) {
    return (
      <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-[70vh] flex items-center justify-center p-6">
        <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/35 p-8 max-w-md w-full text-center space-y-4 shadow-xl">
          <h1 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
            Welcome Back, {user.displayName}
          </h1>
          <p className="text-xs text-[#B7AFA4]">{user.email}</p>
          <button
            type="button"
            onClick={() => navigateTo("dashboard")}
            className="w-full py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
          >
            Go to Customer Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-[75vh] flex items-center justify-center p-6">
      <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/35 p-8 sm:p-10 max-w-md w-full shadow-2xl text-center space-y-5">
        <CopperOrnament label="MindFulAI Memories Account" />
        <h1 className="font-serif-display text-3xl font-semibold text-[#EDE8E0]">
          {mode === "register" ? "Create Your Memory Account" : "Customer Sign In"}
        </h1>
        <p className="text-xs sm:text-sm text-[#B7AFA4] leading-relaxed">
          Sign in securely with Google Authentication to save photo, album &amp; slideshow designs,
          manage orders, track studio pickups, and earn loyalty points.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}

export function CustomerDashboardPage() {
  const {
    user,
    userProfile,
    updateUserProfile,
    orders,
    bookings,
    photoDesigns,
    albumDesigns,
    slideshowProjects,
    deleteSlideshowProject,
    wishlist,
    products,
    notifications,
    markNotificationRead,
    submitContactMessage,
    navigateTo,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    "orders" | "designs" | "bookings" | "wishlist" | "loyalty" | "profile"
  >("orders");
  const [phone, setPhone] = useState(userProfile?.phone || "");
  const [address, setAddress] = useState(userProfile?.defaultAddress || "");

  if (!user) {
    return <CustomerAuthPage mode="login" />;
  }

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({ phone, defaultAddress: address });
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Dark Luxury Profile Header */}
        <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/30 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#151415] border border-[#C8A96A] text-[#C8A96A] flex items-center justify-center font-serif-display text-2xl font-semibold">
              {(user.displayName || "M")[0]}
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold">
                {userProfile?.membershipTier || "Silver"} Member · Customer Dashboard
              </span>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#EDE8E0]">
                {user.displayName}
              </h1>
              <p className="text-xs text-[#B7AFA4]">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 tabular-nums">
            <div className="px-4 py-2.5 rounded-lg bg-[#2B282B] border border-[#C8A96A]/25">
              <div className="text-[11px] text-[#B7AFA4]">Loyalty Points</div>
              <div className="text-lg font-bold text-[#C8A96A]">
                {userProfile?.loyaltyPoints || 150} pts
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-lg bg-[#2B282B] border border-[#C8A96A]/25">
              <div className="text-[11px] text-[#B7AFA4]">Referral Code</div>
              <div className="text-sm font-bold text-[#EDE8E0]">
                {userProfile?.referralCode || "MM-MEMBER"}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: "orders", label: `My Orders & Tracking (${orders.length})`, icon: Package },
            {
              id: "designs",
              label: `Saved Designs, Albums & Slideshows (${photoDesigns.length + albumDesigns.length + slideshowProjects.length})`,
              icon: BookOpen,
            },
            { id: "bookings", label: `Event Bookings (${bookings.length})`, icon: MapPin },
            { id: "wishlist", label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
            { id: "loyalty", label: `Loyalty & Notifications (${notifications.length})`, icon: Award },
            { id: "profile", label: "Profile & Privacy", icon: UserIcon },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`px-4 py-2.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                activeTab === t.id
                  ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                  : "bg-[#242224] text-[#EDE8E0] border border-[#C8A96A]/25 hover:border-[#C8A96A]"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === "orders" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="bg-[#242224] rounded-xl p-10 text-center border border-[#C8A96A]/25">
                  <p className="text-sm text-[#B7AFA4]">No orders placed yet.</p>
                  <button
                    type="button"
                    onClick={() => navigateTo("shop")}
                    className="mt-4 px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87]"
                  >
                    Explore Products
                  </button>
                </div>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#C8A96A] tabular-nums">
                        {ord.orderRef} · Pickup Code: {ord.pickupCode}
                      </div>
                      <h3 className="font-serif-display text-lg font-semibold text-[#EDE8E0] mt-1">
                        {ord.itemsSummary}
                      </h3>
                      <div className="text-xs text-[#B7AFA4] mt-1">
                        Fulfilment: {ord.fulfillmentLocation} · {ord.pickupSlot}
                      </div>
                      <div className="text-xs text-[#EDE8E0] font-medium mt-1">
                        Payment: {ord.paymentRef} ({ord.paymentStatus})
                      </div>
                    </div>
                    <div className="flex flex-col sm:items-end gap-2 tabular-nums">
                      <span className="text-lg font-bold text-[#C8A96A]">
                        ₹{ord.total.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-semibold px-3 py-1 rounded bg-[#2B282B] border border-[#C8A96A]/30 text-[#EDE8E0]">
                        {ord.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateTo("tracking", { orderRef: ord.orderRef })}
                        className="text-xs text-[#C8A96A] underline font-medium"
                      >
                        View Visual Timeline
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "designs" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6">
                <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                  Saved Photo Designs
                </h3>
                {photoDesigns.length === 0 ? (
                  <p className="text-xs text-[#B7AFA4]">No saved photo studio designs yet.</p>
                ) : (
                  <div className="space-y-3">
                    {photoDesigns.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20"
                      >
                        {d.previewDataUrl && (
                          <img
                            src={d.previewDataUrl}
                            alt={d.title}
                            className="w-16 h-16 rounded object-cover"
                          />
                        )}
                        <div className="flex-1 text-xs">
                          <div className="font-semibold text-[#EDE8E0]">{d.title}</div>
                          <div className="text-[#B7AFA4]">
                            {d.template} · {d.frame} · {d.filter}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateTo("editor")}
                          className="text-xs text-[#C8A96A] underline"
                        >
                          Edit
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6">
                <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                  Saved Album Drafts
                </h3>
                {albumDesigns.length === 0 ? (
                  <p className="text-xs text-[#B7AFA4]">No album drafts saved yet.</p>
                ) : (
                  <div className="space-y-3">
                    {albumDesigns.map((a) => (
                      <div
                        key={a.id}
                        className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 text-xs"
                      >
                        <div className="flex justify-between font-semibold text-[#EDE8E0]">
                          <span>{a.title}</span>
                          <span className="tabular-nums text-[#C8A96A]">
                            ₹{a.estimatedPrice.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="text-[#B7AFA4] mt-1">
                          {a.albumType} · {a.photoCount} Photos · {a.theme} · Status: {a.status}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="md:col-span-2 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0] inline-flex items-center gap-2">
                    <Film className="w-5 h-5 text-[#C8A96A]" />
                    <span>Saved Slideshow Projects ({slideshowProjects.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigateTo("slideshow", { slideshowProjectId: null })}
                    className="px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                  >
                    + Create New Slideshow
                  </button>
                </div>
                {slideshowProjects.length === 0 ? (
                  <p className="text-xs text-[#B7AFA4]">
                    No saved slideshow reels yet. Launch the Slideshow Studio to craft one for any
                    occasion.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {slideshowProjects.map((sp) => {
                      const cat = getSlideshowCategory(sp.categoryId);
                      return (
                        <div
                          key={sp.id}
                          className="rounded-lg bg-[#2B282B] border border-[#C8A96A]/25 overflow-hidden flex flex-col"
                        >
                          {sp.coverThumbnail && (
                            <div className="aspect-[16/9] bg-[#151415] overflow-hidden">
                              <img
                                src={sp.coverThumbnail}
                                alt={sp.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div className="p-4 text-xs flex-1 flex flex-col">
                            <div className="text-[10px] uppercase tracking-wider font-semibold text-[#C8A96A]">
                              {cat.name} · {sp.aspectRatio}
                            </div>
                            <div className="font-serif-display text-base font-semibold text-[#EDE8E0] mt-0.5 truncate">
                              {sp.title}
                            </div>
                            <div className="text-[#B7AFA4] mt-1">
                              {sp.slides.length} slides · {sp.frameStyle}
                            </div>
                            <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  navigateTo("slideshow", {
                                    slideshowCategory: sp.categoryId,
                                    slideshowProjectId: sp.id || null,
                                  })
                                }
                                className="px-3.5 py-1.5 rounded bg-[#C8A96A] text-[#1C1B1C] font-semibold hover:bg-[#D9BE87] transition-colors"
                              >
                                Edit Slideshow
                              </button>
                              <button
                                type="button"
                                onClick={() => sp.id && deleteSlideshowProject(sp.id)}
                                className="p-1.5 rounded border border-red-400/40 text-red-300 hover:bg-red-950/60"
                                aria-label="Delete slideshow"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "bookings" && (
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 space-y-3">
              {bookings.length === 0 ? (
                <p className="text-xs text-[#B7AFA4]">No event photo booth bookings yet.</p>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/20 flex flex-wrap justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#EDE8E0]">
                        {b.bookingRef} · {b.eventCategory} ({b.packageTier})
                      </div>
                      <div className="text-[#B7AFA4] mt-0.5">
                        {b.eventDate} · {b.location}
                      </div>
                    </div>
                    <span className="font-semibold text-[#C8A96A]">{b.status}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "wishlist" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {wishlistProducts.length === 0 ? (
                <div className="col-span-3 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-8 text-center text-xs text-[#B7AFA4]">
                  Your wishlist is empty.
                </div>
              ) : (
                wishlistProducts.map((wp) => (
                  <div
                    key={wp.id}
                    className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 overflow-hidden shadow-lg"
                  >
                    <SafeImage src={wp.image} alt={wp.name} className="w-full h-40 object-cover" />
                    <div className="p-4">
                      <div className="font-serif-display text-base font-semibold text-[#EDE8E0]">
                        {wp.name}
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo("product-detail", { productId: wp.id })}
                        className="mt-3 text-xs font-semibold text-[#C8A96A] underline"
                      >
                        View Product
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "loyalty" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 space-y-3">
                <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  Loyalty Rewards &amp; Referral Program
                </h3>
                <p className="text-xs text-[#B7AFA4] leading-relaxed">
                  Share your code{" "}
                  <strong className="text-[#C8A96A]">{userProfile?.referralCode}</strong> with
                  friends and classmates to earn bonus points toward Walnut Frames &amp; Polaroid
                  packs.
                </p>
                <div className="p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/25 text-xs">
                  Current Balance:{" "}
                  <strong className="text-[#EDE8E0] tabular-nums">
                    {userProfile?.loyaltyPoints || 150} Points
                  </strong>{" "}
                  · Tier: <strong className="text-[#C8A96A]">{userProfile?.membershipTier || "Silver"}</strong>
                </div>
              </div>

              <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6">
                <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-3">
                  Notifications
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
                  {notifications.length === 0 ? (
                    <p className="text-[#B7AFA4]">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => n.id && markNotificationRead(n.id)}
                        className={`p-3 rounded border cursor-pointer ${
                          n.read
                            ? "bg-[#2B282B]/60 border-[#C8A96A]/15"
                            : "bg-[#2B282B] border-[#C8A96A]"
                        }`}
                      >
                        <div className="font-semibold text-[#EDE8E0]">{n.title}</div>
                        <div className="text-[#B7AFA4]">{n.body}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={handleSaveProfile}
                className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 space-y-4"
              >
                <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  Saved Mobile &amp; Delivery Address
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                    Registered Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                    Default Delivery Address
                  </label>
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                >
                  Save Profile
                </button>
              </form>

              <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 space-y-3">
                <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  Photo Privacy &amp; Data Deletion
                </h3>
                <p className="text-xs text-[#B7AFA4] leading-relaxed">
                  Your uploaded portraits are retained strictly for print fulfillment and saved
                  designs. You may request immediate removal of stored photographs at any time.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await submitContactMessage({
                      type: "deletion_request",
                      name: user.displayName || "Customer",
                      email: user.email || "",
                      message: `Customer photo & data deletion request for UID ${user.uid}`,
                    });
                    pushToast("success", "Photo deletion request logged for admin processing.");
                  }}
                  className="px-4 py-2.5 rounded-md border border-[#C8A96A]/60 text-[#EDE8E0] text-xs font-medium hover:bg-[#2B282B]"
                >
                  Request Stored Photo Deletion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
