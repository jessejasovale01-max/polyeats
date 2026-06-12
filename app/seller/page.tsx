"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  activeSellerStorageKey,
  readStoredOrders,
  readStoredSellerDetails,
  readStoredSellerProducts,
  sellerStorageKey,
  subscribeToStoredOrders,
  writeStoredOrders,
  type CustomerOrder,
  type OrderStatus,
  type SellerDetails,
} from "@/lib/menu";

const orderStatuses = ["New", "Preparing", "Ready", "Completed"] as const;

export default function SellerPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>(readStoredOrders);
  const [products, setProducts] = useState(readStoredSellerProducts);
  const [sellers, setSellers] = useState<SellerDetails[]>(
    readStoredSellerDetails,
  );
  const [activeSellerId, setActiveSellerId] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return window.localStorage.getItem(activeSellerStorageKey) ?? "";
  });
  const activeSeller = sellers.find((seller) => seller.id === activeSellerId);
  const sellerProducts = products.filter(
    (product) => product.sellerId === activeSellerId,
  );
  const liveProducts = sellerProducts.filter(
    (product) => product.available !== false,
  );
  const sellerOrders = useMemo(() => {
    if (!activeSeller) {
      return [];
    }

    return orders.filter((order) =>
      order.items.some((item) => item.sellerId === activeSeller.id),
    );
  }, [activeSeller, orders]);
  const activeOrders = sellerOrders.filter(
    (order) => order.status !== "Completed",
  );
  const completedOrders = sellerOrders.filter(
    (order) => order.status === "Completed",
  );
  const sellerRevenue = sellerOrders.reduce((total, order) => {
    const orderTotal = order.items
      .filter((item) => item.sellerId === activeSeller?.id)
      .reduce((itemTotal, item) => itemTotal + item.price * item.quantity, 0);

    return total + orderTotal;
  }, 0);
  const nextOrder = activeOrders[0];

  useEffect(() => subscribeToStoredOrders(setOrders), []);

  useEffect(() => {
    window.localStorage.setItem(sellerStorageKey, JSON.stringify(sellers));
  }, [sellers]);

  function refreshWorkspace() {
    setOrders(readStoredOrders());
    setProducts(readStoredSellerProducts());
    setSellers(readStoredSellerDetails());
  }

  function signOutSeller() {
    window.localStorage.removeItem(activeSellerStorageKey);
    setActiveSellerId("");
  }

  function updateOrderStatus(orderId: string, status: OrderStatus) {
    setOrders((currentOrders) => {
      const updatedOrders = currentOrders.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      );

      writeStoredOrders(updatedOrders);

      return updatedOrders;
    });
  }

  function updateSellerDetails(
    field: keyof Pick<
      SellerDetails,
      | "pickupArea"
      | "pickupEnabled"
      | "deliveryEnabled"
      | "deliveryDistanceInfo"
      | "pricingInfo"
    >,
    value: string | boolean,
  ) {
    if (!activeSeller) {
      return;
    }

    setSellers((currentSellers) =>
      currentSellers.map((seller) =>
        seller.id === activeSeller.id ? { ...seller, [field]: value } : seller,
      ),
    );
  }

  return (
    <main className="min-h-screen bg-[#fff8ed] text-[#2f2318]">
      <header className="border-b border-[#2f2318]/10 bg-white/80 px-5 py-5 shadow-sm backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-[#0f6b63] text-lg font-black text-white">
              P
            </span>
            <span className="text-xl font-black">Polyeats Seller</span>
          </Link>
          <div className="flex flex-wrap gap-3">
            {activeSeller ? (
              <>
                <Link
                  href="/seller/products"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#ef6f3e] px-5 text-sm font-black text-white transition hover:bg-[#d95d2e]"
                >
                  Products
                </Link>
                <button
                  type="button"
                  onClick={signOutSeller}
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#2f2318] px-5 text-sm font-black text-white transition hover:bg-[#0f6b63]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/seller/sign-in"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#0f6b63] px-5 text-sm font-black text-white transition hover:bg-[#0b5b55]"
                >
                  Sign in
                </Link>
                <Link
                  href="/seller/signup"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#ef6f3e] px-5 text-sm font-black text-white transition hover:bg-[#d95d2e]"
                >
                  Create account
                </Link>
              </>
            )}
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#2f2318]/15 bg-white px-5 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
            >
              Storefront
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-black uppercase text-[#c44f22]">
                  Seller workspace
                </p>
                <h1 className="mt-2 text-4xl font-black sm:text-5xl">
                  {activeSeller
                    ? activeSeller.name
                    : "Sign in to manage your food business."}
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-[#6d5b47]">
                  Track new orders, keep menu items ready, and see whether your
                  seller profile is live on the customer storefront.
                </p>
              </div>
              <button
                type="button"
                onClick={refreshWorkspace}
                className="min-h-12 rounded-full border border-[#2f2318]/15 bg-white px-6 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
              >
                Refresh
              </button>
            </div>

            {activeSeller ? (
              <>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    ["Open orders", activeOrders.length],
                    ["Completed", completedOrders.length],
                    ["Menu items", sellerProducts.length],
                    ["Menu revenue", `$${sellerRevenue}`],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-[#fff8ed] p-4">
                      <p className="text-xs font-black uppercase text-[#6d5b47]">
                        {label}
                      </p>
                      <p className="mt-2 text-3xl font-black text-[#0f6b63]">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-3 rounded-lg bg-[#103f3c] p-4 text-white md:grid-cols-4">
                  <div>
                    <p className="text-xs font-black uppercase text-white/65">
                      Plan
                    </p>
                    <p className="mt-1 font-black">
                      {activeSeller.planName ?? "Marketplace access"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-white/65">
                      Access
                    </p>
                    <p className="mt-1 font-black">
                      {activeSeller.planDays ?? 0} days · $
                      {activeSeller.planPrice ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-white/65">
                      Store status
                    </p>
                    <p className="mt-1 font-black">
                      {activeSeller.isActive &&
                      activeSeller.hasPaidSubscription
                        ? "Live on Polyeats"
                        : "Pending activation"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-white/65">
                      Pickup area
                    </p>
                    <p className="mt-1 font-black">
                      {activeSeller.pickupArea || "Not set"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-lg bg-[#fff8ed] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm font-black uppercase text-[#c44f22]">
                        Delivery and pickup
                      </p>
                      <p className="mt-1 text-sm font-bold leading-6 text-[#6d5b47]">
                        Set how customers can receive orders and add notes about
                        distance or pricing.
                      </p>
                    </div>
                    <div className="grid min-w-52 gap-2 sm:grid-cols-2">
                      <label className="flex min-h-11 items-center justify-between gap-3 rounded-lg bg-white px-3">
                        <span className="text-sm font-black">Pickup</span>
                        <input
                          type="checkbox"
                          checked={activeSeller.pickupEnabled !== false}
                          onChange={(event) =>
                            updateSellerDetails(
                              "pickupEnabled",
                              event.target.checked,
                            )
                          }
                          className="h-5 w-5 accent-[#0f6b63]"
                        />
                      </label>
                      <label className="flex min-h-11 items-center justify-between gap-3 rounded-lg bg-white px-3">
                        <span className="text-sm font-black">Delivery</span>
                        <input
                          type="checkbox"
                          checked={Boolean(activeSeller.deliveryEnabled)}
                          onChange={(event) =>
                            updateSellerDetails(
                              "deliveryEnabled",
                              event.target.checked,
                            )
                          }
                          className="h-5 w-5 accent-[#0f6b63]"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 lg:grid-cols-3">
                    <input
                      value={activeSeller.pickupArea}
                      onChange={(event) =>
                        updateSellerDetails("pickupArea", event.target.value)
                      }
                      placeholder="Pickup area"
                      className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-white px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                    />
                    <textarea
                      value={activeSeller.deliveryDistanceInfo ?? ""}
                      onChange={(event) =>
                        updateSellerDetails(
                          "deliveryDistanceInfo",
                          event.target.value,
                        )
                      }
                      placeholder="Distance info, e.g. delivery within 8 km"
                      className="min-h-24 rounded-lg border border-[#2f2318]/10 bg-white px-4 py-3 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                    />
                    <textarea
                      value={activeSeller.pricingInfo ?? ""}
                      onChange={(event) =>
                        updateSellerDetails("pricingInfo", event.target.value)
                      }
                      placeholder="Pricing notes, e.g. delivery from $8"
                      className="min-h-24 rounded-lg border border-[#2f2318]/10 bg-white px-4 py-3 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-6 grid gap-3 rounded-lg bg-[#fff8ed] p-5 sm:grid-cols-2">
                <Link
                  href="/seller/sign-in"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#0f6b63] px-6 text-sm font-black text-white transition hover:bg-[#0b5b55]"
                >
                  Sign in
                </Link>
                <Link
                  href="/seller/signup"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#ef6f3e] px-6 text-sm font-black text-white transition hover:bg-[#d95d2e]"
                >
                  Create business account
                </Link>
              </div>
            )}
          </section>

          <aside className="rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
            <p className="text-sm font-black uppercase text-[#c44f22]">
              Today
            </p>
            {activeSeller ? (
              <>
                <h2 className="mt-2 text-3xl font-black">
                  {nextOrder ? "Next order to cook." : "No active orders."}
                </h2>
                {nextOrder ? (
                  <div className="mt-5 rounded-lg bg-[#fff8ed] p-4">
                    <p className="text-sm font-black uppercase text-[#c44f22]">
                      {nextOrder.id} · {nextOrder.createdAt}
                    </p>
                    <p className="mt-2 text-xl font-black">
                      {nextOrder.customerName}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                      {nextOrder.customerMobile || "No mobile added"}
                    </p>
                    <p className="mt-4 text-sm font-black text-[#0f6b63]">
                      {nextOrder.status}
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 rounded-lg bg-[#fff8ed] p-4 text-sm font-bold text-[#6d5b47]">
                    New checkout orders for your products will appear here.
                  </p>
                )}
                <div className="mt-5 rounded-lg bg-[#fff8ed] p-4">
                  <p className="text-sm font-black text-[#2f2318]">
                    Product readiness
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#6d5b47]">
                    {liveProducts.length} available ·{" "}
                    {sellerProducts.length - liveProducts.length} paused
                  </p>
                  <Link
                    href="/seller/products"
                    className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-[#ef6f3e] px-4 text-sm font-black text-white transition hover:bg-[#d95d2e]"
                  >
                    Manage menu
                  </Link>
                </div>
                <div className="mt-5 rounded-lg bg-[#fff8ed] p-4">
                  <p className="text-sm font-black text-[#2f2318]">
                    Fulfillment
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#6d5b47]">
                    {activeSeller.pickupEnabled === false
                      ? "Pickup off"
                      : `Pickup: ${activeSeller.pickupArea || "not set"}`}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                    {activeSeller.deliveryEnabled
                      ? activeSeller.deliveryDistanceInfo ||
                        "Delivery available"
                      : "Delivery off"}
                  </p>
                  {activeSeller.pricingInfo ? (
                    <p className="mt-3 text-sm font-bold leading-6 text-[#6d5b47]">
                      {activeSeller.pricingInfo}
                    </p>
                  ) : null}
                </div>
              </>
            ) : (
              <p className="mt-4 rounded-lg bg-[#fff8ed] p-4 text-sm font-bold text-[#6d5b47]">
                Sellers can create an account, add products with photos, and
                manage orders from this portal.
              </p>
            )}
          </aside>
        </div>

        {activeSeller ? (
          <section className="mt-8 rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-black uppercase text-[#c44f22]">
                  Orders
                </p>
                <h2 className="mt-2 text-4xl font-black">Kitchen queue</h2>
              </div>
              <p className="max-w-xl text-sm font-bold leading-6 text-[#6d5b47]">
                Move each order through the same statuses customers see on the
                tracking page.
              </p>
            </div>

            {sellerOrders.length > 0 ? (
              <div className="mt-6 grid gap-4">
                {sellerOrders.map((order) => {
                  const sellerItems = order.items.filter(
                    (item) => item.sellerId === activeSeller.id,
                  );
                  const sellerOrderTotal = sellerItems.reduce(
                    (total, item) => total + item.price * item.quantity,
                    0,
                  );

                  return (
                    <article
                      key={order.id}
                      className="rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] p-5"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <p className="text-sm font-black uppercase text-[#c44f22]">
                            {order.id} · {order.createdAt}
                          </p>
                          <h3 className="mt-2 text-2xl font-black">
                            {order.customerName}
                          </h3>
                          <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                            {order.customerMobile || "No mobile added"}
                            {order.customerEmail
                              ? ` · ${order.customerEmail}`
                              : ""}
                          </p>
                        </div>
                        <div className="grid gap-2 rounded-lg bg-white px-4 py-3 sm:min-w-44">
                          <p className="text-xs font-black uppercase text-[#6d5b47]">
                            Seller total
                          </p>
                          <p className="text-xl font-black text-[#0f6b63]">
                            ${sellerOrderTotal}
                          </p>
                          <p className="text-xs font-black uppercase text-[#6d5b47]">
                            {order.status}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 md:grid-cols-2">
                        {sellerItems.map((item) => (
                          <div
                            key={`${order.id}-${item.mealId}`}
                            className="rounded-lg bg-white p-4"
                          >
                            <p className="font-black">{item.mealName}</p>
                            <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                              Qty {item.quantity} · $
                              {item.price * item.quantity}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {orderStatuses.map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => updateOrderStatus(order.id, status)}
                            className={`min-h-10 rounded-full px-4 text-sm font-black transition ${
                              order.status === status
                                ? "bg-[#0f6b63] text-white"
                                : "bg-white text-[#2f2318] hover:text-[#0f6b63]"
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="mt-6 rounded-lg bg-[#fff8ed] p-4 text-sm font-bold text-[#6d5b47]">
                No orders for this seller yet.
              </p>
            )}
          </section>
        ) : null}
      </section>
    </main>
  );
}
