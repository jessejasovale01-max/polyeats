"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  activeSellerStorageKey,
  readStoredSellerDetails,
  sellerStorageKey,
  subscriptionPlans,
  type SellerDetails,
  type SubscriptionPlanId,
} from "@/lib/menu";

export default function SellerSignupPage() {
  const router = useRouter();
  const [sellers, setSellers] = useState<SellerDetails[]>(
    readStoredSellerDetails,
  );
  const [sellerName, setSellerName] = useState("");
  const [contactName, setContactName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [pickupArea, setPickupArea] = useState("");
  const [pickupEnabled, setPickupEnabled] = useState(true);
  const [deliveryEnabled, setDeliveryEnabled] = useState(false);
  const [deliveryDistanceInfo, setDeliveryDistanceInfo] = useState("");
  const [pricingInfo, setPricingInfo] = useState("");
  const [password, setPassword] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [planId, setPlanId] = useState<SubscriptionPlanId>("10-day");
  const [formMessage, setFormMessage] = useState("");
  const selectedPlan = subscriptionPlans.find((plan) => plan.id === planId);

  useEffect(() => {
    window.localStorage.setItem(sellerStorageKey, JSON.stringify(sellers));
  }, [sellers]);

  function createSellerAccount() {
    if (
      !sellerName.trim() ||
      !contactName.trim() ||
      !pickupArea.trim() ||
      !password.trim()
    ) {
      setFormMessage(
        "Add business name, contact person, pickup area, and password.",
      );
      return;
    }

    const id = `${sellerName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;
    const seller: SellerDetails = {
      id,
      name: sellerName.trim(),
      contactName: contactName.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      pickupArea: pickupArea.trim(),
      pickupEnabled,
      deliveryEnabled,
      deliveryDistanceInfo: deliveryDistanceInfo.trim(),
      pricingInfo: pricingInfo.trim(),
      planId,
      planName: selectedPlan?.name,
      planPrice: selectedPlan?.price,
      planDays: selectedPlan?.days,
      joinedAt: new Date().toLocaleDateString(),
      hasPaidSubscription: false,
      isActive: false,
      password: password.trim(),
    };

    const updatedSellers = [seller, ...sellers];

    window.localStorage.setItem(sellerStorageKey, JSON.stringify(updatedSellers));
    window.localStorage.setItem(activeSellerStorageKey, seller.id);
    setSellers(updatedSellers);
    router.push("/seller/products");
  }

  return (
    <main className="min-h-screen bg-[#fff8ed] text-[#2f2318]">
      <header className="border-b border-[#2f2318]/10 bg-white/80 px-5 py-5 shadow-sm backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-[#0f6b63] text-lg font-black text-white">
              P
            </span>
            <span className="text-xl font-black">Create Seller Account</span>
          </Link>
          <Link
            href="/seller/sign-in"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#0f6b63] px-5 text-sm font-black text-white transition hover:bg-[#0b5b55]"
          >
            Sign in
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-5xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_0.85fr] lg:py-14">
        <article className="rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
          <p className="text-sm font-black uppercase text-[#c44f22]">
            Create your business account
          </p>
          <h1 className="mt-3 text-4xl font-black">
            Start selling on Polyeats.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#6d5b47]">
            Add your business details, choose a subscription, then add your
            first products and photos.
          </p>

          <div className="mt-6 grid gap-4">
            <input
              value={sellerName}
              onChange={(event) => setSellerName(event.target.value)}
              placeholder="Business name"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <input
              value={contactName}
              onChange={(event) => setContactName(event.target.value)}
              placeholder="Contact person"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <input
              type="tel"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
              placeholder="Mobile number"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email for order notifications"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <input
              value={pickupArea}
              onChange={(event) => setPickupArea(event.target.value)}
              placeholder="Pickup area"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <div className="grid gap-3 rounded-lg bg-[#fff8ed] p-4 sm:grid-cols-2">
              <label className="flex min-h-12 items-center justify-between gap-4 rounded-lg bg-white px-4">
                <span className="text-sm font-black text-[#2f2318]">
                  Pickup
                </span>
                <input
                  type="checkbox"
                  checked={pickupEnabled}
                  onChange={(event) => setPickupEnabled(event.target.checked)}
                  className="h-5 w-5 accent-[#0f6b63]"
                />
              </label>
              <label className="flex min-h-12 items-center justify-between gap-4 rounded-lg bg-white px-4">
                <span className="text-sm font-black text-[#2f2318]">
                  Delivery
                </span>
                <input
                  type="checkbox"
                  checked={deliveryEnabled}
                  onChange={(event) => setDeliveryEnabled(event.target.checked)}
                  className="h-5 w-5 accent-[#0f6b63]"
                />
              </label>
            </div>
            <textarea
              value={deliveryDistanceInfo}
              onChange={(event) =>
                setDeliveryDistanceInfo(event.target.value)
              }
              placeholder="Delivery distance info, e.g. within 8 km, western suburbs only"
              className="min-h-24 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 py-3 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <textarea
              value={pricingInfo}
              onChange={(event) => setPricingInfo(event.target.value)}
              placeholder="Extra pricing info, e.g. delivery from $8, family trays quoted by size"
              className="min-h-24 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 py-3 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <input
              type={showSignupPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create seller password"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowSignupPassword((isVisible) => !isVisible)}
            className="mt-3 min-h-10 w-full rounded-full bg-[#fff8ed] px-5 text-sm font-black text-[#0f6b63] transition hover:bg-[#d8f0e6]"
          >
            {showSignupPassword ? "Hide password" : "Show password"}
          </button>
          <button
            type="button"
            onClick={createSellerAccount}
            className="mt-5 min-h-12 w-full rounded-full bg-[#ef6f3e] px-6 text-sm font-black text-white shadow-lg shadow-[#ef6f3e]/25 transition hover:bg-[#d95d2e]"
          >
            Create account
          </button>
          {formMessage ? (
            <p className="mt-4 rounded-lg bg-[#fff8ed] p-3 text-sm font-bold text-[#6d5b47]">
              {formMessage}
            </p>
          ) : null}
        </article>

        <aside className="h-fit rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10 lg:sticky lg:top-6">
          <p className="text-sm font-black uppercase text-[#c44f22]">
            Subscription
          </p>
          <h2 className="mt-2 text-3xl font-black">
            Choose marketplace access.
          </h2>
          <p className="mt-3 text-base leading-7 text-[#6d5b47]">
            Admin can mark your account as paid and active after payment is
            confirmed.
          </p>

          <div className="mt-6 grid gap-4">
            {subscriptionPlans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => setPlanId(plan.id)}
                className={`rounded-lg border p-5 text-left transition ${
                  planId === plan.id
                    ? "border-[#0f6b63] bg-[#d8f0e6]"
                    : "border-[#2f2318]/10 bg-[#fff8ed] hover:border-[#0f6b63]/40"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xl font-black">{plan.name}</p>
                    <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                      {plan.days} days access
                    </p>
                  </div>
                  <p className="text-3xl font-black">${plan.price}</p>
                </div>
                <p className="mt-4 text-sm font-bold leading-6 text-[#6d5b47]">
                  {plan.description}
                </p>
              </button>
            ))}
          </div>
        </aside>
      </section>
    </main>
  );
}
