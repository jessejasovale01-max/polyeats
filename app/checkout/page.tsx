"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  cartStorageKey,
  orderNotificationStorageKey,
  readStoredCartItems,
  readStoredOrders,
  readStoredSellerDetails,
  readStorefrontItems,
  subscribeToStoredOrders,
  type CustomerOrder,
  type OrderNotificationStatus,
  writeStoredOrders,
} from "@/lib/menu";

type OrderConfirmation = {
  orderId: string;
  notifiedAt: string;
};

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<string[]>(readStoredCartItems);
  const [storefrontItems, setStorefrontItems] =
    useState(readStorefrontItems);
  const [orderConfirmation, setOrderConfirmation] =
    useState<OrderConfirmation | null>(null);
  const [latestOrder, setLatestOrder] = useState<CustomerOrder | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [showDetailsError, setShowDetailsError] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    function refreshStorefrontItems() {
      setStorefrontItems(readStorefrontItems());
    }

    window.addEventListener("focus", refreshStorefrontItems);

    return () => window.removeEventListener("focus", refreshStorefrontItems);
  }, []);

  const liveCartItems = useMemo(() => {
    const liveItemIds = new Set(storefrontItems.map((item) => item.id));

    return cartItems.filter((itemId) => liveItemIds.has(itemId));
  }, [cartItems, storefrontItems]);

  const cartMeals = useMemo(
    () =>
      storefrontItems
        .map((meal) => ({
          ...meal,
          quantity: liveCartItems.filter((itemId) => itemId === meal.id).length,
        }))
        .filter((meal) => meal.quantity > 0),
    [liveCartItems, storefrontItems],
  );

  const subtotal = cartMeals.reduce(
    (total, meal) => total + meal.price * meal.quantity,
    0,
  );
  const serviceFee = subtotal > 0 ? 3 : 0;
  const total = subtotal + serviceFee;
  const hasOrderableItems = cartMeals.length > 0;
  const hasCustomerDetails =
    customerName.trim().length > 0 && customerMobile.trim().length > 0;

  function addMeal(mealId: string) {
    setOrderConfirmation(null);
    setCartItems((items) => [...items, mealId]);
  }

  function removeMeal(mealId: string) {
    setOrderConfirmation(null);
    setCartItems((items) => {
      const index = items.indexOf(mealId);

      if (index === -1) {
        return items;
      }

      return items.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  async function placeOrder() {
    if (!hasOrderableItems || !hasCustomerDetails) {
      setShowDetailsError(true);
      return;
    }

    setIsPlacingOrder(true);
    const orderId = `POLY-${Date.now().toString().slice(-6)}`;
    const notifiedAt = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    const latestSellerDetails = readStoredSellerDetails();
    const orderItems = cartMeals.map((meal) => ({
      mealId: meal.id,
      mealName: meal.name,
      sellerId: meal.sellerId,
      sellerName: meal.seller,
      quantity: meal.quantity,
      price: meal.price,
    }));
    const order: CustomerOrder = {
      id: orderId,
      createdAt: notifiedAt,
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      customerEmail: customerEmail.trim(),
      status: "New",
      subtotal,
      serviceFee,
      total,
      items: orderItems,
    };
    const storedOrders = readStoredOrders();

    writeStoredOrders([order, ...storedOrders]);
    setLatestOrder(order);

    const groupedNotifications = cartMeals.map((meal) => {
      const seller = latestSellerDetails.find((item) => item.id === meal.sellerId);

      return {
        seller: meal.seller,
        contactName: seller?.contactName ?? meal.seller,
        mobile: seller?.mobile ?? "",
        email: seller?.email ?? "",
        lines: [
          {
            mealName: meal.name,
            quantity: meal.quantity,
          },
        ],
      };
    });

    let notificationStatus: OrderNotificationStatus = {
      orderId,
      createdAt: notifiedAt,
      ok: false,
      message: "The notification request did not run.",
      results: [],
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          total,
          customerName: customerName.trim(),
          customerMobile: customerMobile.trim(),
          customerEmail: customerEmail.trim(),
          sellerNotifications: groupedNotifications,
        }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        message?: string;
        results?: OrderNotificationStatus["results"];
      };

      notificationStatus = {
        orderId,
        createdAt: notifiedAt,
        ok: result.ok,
        message: result.message ?? "Notification request completed.",
        results: result.results ?? [],
      };
    } catch {
      notificationStatus = {
        orderId,
        createdAt: notifiedAt,
        ok: false,
        message:
          "The order was created, but the notification request could not connect.",
        results: [],
      };
    }

    window.localStorage.setItem(
      orderNotificationStorageKey,
      JSON.stringify(notificationStatus),
    );
    setOrderConfirmation({
      orderId,
      notifiedAt,
    });
    setCartItems([]);
    setIsPlacingOrder(false);
  }

  function refreshLatestOrderStatus() {
    if (!latestOrder) {
      return;
    }

    const updatedOrder = readStoredOrders().find(
      (order) => order.id === latestOrder.id,
    );

    if (updatedOrder) {
      setLatestOrder(updatedOrder);
    }
  }

  useEffect(() => {
    if (!latestOrder) {
      return () => {};
    }

    return subscribeToStoredOrders((orders) => {
      const updatedOrder = orders.find((order) => order.id === latestOrder.id);

      if (updatedOrder) {
        setLatestOrder(updatedOrder);
      }
    });
  }, [latestOrder]);

  return (
    <main className="min-h-screen bg-[#fff8ed] text-[#2f2318]">
      <header className="border-b border-[#2f2318]/10 bg-white/80 px-5 py-5 shadow-sm backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-[#0f6b63] text-lg font-black text-white">
              P
            </span>
            <span className="text-xl font-black">Polyeats</span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#2f2318]/15 bg-white px-5 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
          >
            Back to meals
          </Link>
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#2f2318] px-5 text-sm font-black text-white transition hover:bg-[#0f6b63]"
          >
            Admin
          </Link>
          <Link
            href="/track"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#ef6f3e] px-5 text-sm font-black text-white transition hover:bg-[#d95d2e]"
          >
            Track order
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_0.82fr] lg:py-14">
        <div>
          <p className="text-sm font-black uppercase text-[#c44f22]">
            Checkout
          </p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">
            Build your island order.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#6d5b47]">
            Add more meals, review quantities, and send the order through when
            everything looks right.
          </p>

          <div className="mt-8 grid gap-4 rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-lg shadow-[#a86d35]/10 sm:grid-cols-2">
            <div>
              <label
                htmlFor="customer-name"
                className="text-sm font-black text-[#6d5b47]"
              >
                Customer name
              </label>
              <input
                id="customer-name"
                value={customerName}
                onChange={(event) => {
                  setCustomerName(event.target.value);
                  setShowDetailsError(false);
                }}
                placeholder="Your name"
                className={`mt-2 min-h-12 w-full rounded-lg border bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white ${
                  showDetailsError && customerName.trim().length === 0
                    ? "border-[#c44f22]"
                    : "border-[#2f2318]/10"
                }`}
              />
              {showDetailsError && customerName.trim().length === 0 ? (
                <p className="mt-2 text-sm font-bold text-[#c44f22]">
                  Add your name before placing an order.
                </p>
              ) : null}
            </div>
            <div>
              <label
                htmlFor="customer-mobile"
                className="text-sm font-black text-[#6d5b47]"
              >
                Customer mobile
              </label>
              <input
                id="customer-mobile"
                type="tel"
                value={customerMobile}
                onChange={(event) => {
                  setCustomerMobile(event.target.value);
                  setShowDetailsError(false);
                }}
                placeholder="+61 400 000 000"
                className={`mt-2 min-h-12 w-full rounded-lg border bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white ${
                  showDetailsError && customerMobile.trim().length === 0
                    ? "border-[#c44f22]"
                    : "border-[#2f2318]/10"
                }`}
              />
              {showDetailsError && customerMobile.trim().length === 0 ? (
                <p className="mt-2 text-sm font-bold text-[#c44f22]">
                  Add your mobile number before placing an order.
                </p>
              ) : null}
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="customer-email"
                className="text-sm font-black text-[#6d5b47]"
              >
                Customer email optional
              </label>
              <input
                id="customer-email"
                type="email"
                value={customerEmail}
                onChange={(event) => setCustomerEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-2 min-h-12 w-full rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
              />
              <p className="mt-2 text-sm font-bold leading-6 text-[#6d5b47]">
                Optional: add your email if you want to receive tracking
                notifications by email.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4">
            {storefrontItems.map((meal) => (
              <article
                key={meal.id}
                className="grid gap-4 rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-lg shadow-[#a86d35]/10 sm:grid-cols-[8rem_1fr_auto] sm:items-center"
              >
                {meal.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={meal.photoUrl}
                    alt={meal.name}
                    className="h-28 w-full rounded-lg object-cover sm:w-32"
                  />
                ) : (
                  <div className={`${meal.color} h-28 rounded-lg`} />
                )}
                <div>
                  <h2 className="text-2xl font-black">{meal.name}</h2>
                  <p className="mt-1 text-sm font-bold text-[#0f6b63]">
                    {meal.seller}
                  </p>
                  <p className="mt-3 text-base leading-7 text-[#6d5b47]">
                    {meal.description}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="text-2xl font-black">${meal.price}</p>
                  <button
                    type="button"
                    onClick={() => addMeal(meal.id)}
                    className="min-h-11 rounded-full bg-[#ef6f3e] px-5 text-sm font-black text-white shadow-lg shadow-[#ef6f3e]/25 transition hover:bg-[#d95d2e]"
                  >
                    Add to cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-lg border border-[#2f2318]/10 bg-white p-6 shadow-xl shadow-[#a86d35]/10 lg:sticky lg:top-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase text-[#c44f22]">
                Cart
              </p>
              <h2 className="mt-2 text-3xl font-black">Your order</h2>
            </div>
            <p className="rounded-full bg-[#fff3d5] px-4 py-2 text-sm font-black text-[#a25522]">
              {liveCartItems.length} item{liveCartItems.length === 1 ? "" : "s"}
            </p>
          </div>

          {cartMeals.length > 0 ? (
            <div className="mt-6 grid gap-3">
              {cartMeals.map((meal) => (
                <div
                  key={meal.id}
                  className="rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-black">{meal.name}</p>
                      <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                        Qty {meal.quantity}
                      </p>
                    </div>
                    <p className="font-black">${meal.price * meal.quantity}</p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => addMeal(meal.id)}
                      className="min-h-10 flex-1 rounded-full bg-white px-4 text-sm font-black text-[#0f6b63] transition hover:bg-[#d8f0e6]"
                    >
                      Add one
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMeal(meal.id)}
                      className="min-h-10 flex-1 rounded-full bg-white px-4 text-sm font-black text-[#c44f22] transition hover:bg-[#ffe2d2]"
                    >
                      Remove one
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-[#fff8ed] p-4 text-base font-bold text-[#6d5b47]">
              Your cart is empty. Add a meal from the list to start checkout.
            </p>
          )}

          <div className="mt-6 border-t border-[#2f2318]/10 pt-5">
            <div className="flex justify-between text-sm font-bold text-[#6d5b47]">
              <span>Subtotal</span>
              <span>${subtotal}</span>
            </div>
            <div className="mt-3 flex justify-between text-sm font-bold text-[#6d5b47]">
              <span>Service fee</span>
              <span>${serviceFee}</span>
            </div>
            <div className="mt-4 flex justify-between text-2xl font-black">
              <span>Total</span>
              <span>${total}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!hasOrderableItems || isPlacingOrder}
            onClick={placeOrder}
            className="mt-6 min-h-12 w-full rounded-full bg-[#0f6b63] px-6 text-sm font-black text-white shadow-lg shadow-[#0f6b63]/20 transition hover:bg-[#0b5b55] disabled:cursor-not-allowed disabled:bg-[#9c8971]"
          >
            {isPlacingOrder ? "Placing order..." : "Place order"}
          </button>
          {hasOrderableItems && !hasCustomerDetails ? (
            <p className="mt-3 text-sm font-bold text-[#c44f22]">
              Customer name and mobile are required before checkout.
            </p>
          ) : null}

          {orderConfirmation ? (
            <div className="mt-4 rounded-lg bg-[#d8f0e6] p-4 text-[#0f6b63]">
              <p className="text-sm font-black uppercase">Order confirmed</p>
              <p className="mt-2 text-sm font-bold leading-6">
                Your order has been confirmed and we will notify you when it is
                ready.
              </p>
              <p className="mt-3 text-xs font-black uppercase text-[#0f6b63]/75">
                Order {orderConfirmation.orderId} ·{" "}
                {orderConfirmation.notifiedAt}
              </p>
              {latestOrder ? (
                <div className="mt-4 rounded-lg bg-white/70 p-4">
                  <p className="text-sm font-black text-[#2f2318]">
                    Current status: {latestOrder.status}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={refreshLatestOrderStatus}
                      className="min-h-10 rounded-full bg-white px-4 text-sm font-black text-[#0f6b63] transition hover:bg-[#fff8ed]"
                    >
                      Refresh status
                    </button>
                    <Link
                      href={`/track?order=${latestOrder.id}`}
                      className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#0f6b63] px-4 text-sm font-black text-white transition hover:bg-[#0b5b55]"
                    >
                      Track order
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </aside>
      </section>
    </main>
  );
}
