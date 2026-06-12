"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  readStoredOrders,
  readStoredOrderNotificationStatus,
  readStoredSellerDetails,
  sellerStorageKey,
  subscribeToStoredOrders,
  writeStoredOrders,
  type CustomerOrder,
  type OrderNotificationStatus,
  type OrderStatus,
  type SellerDetails,
} from "@/lib/menu";

export default function AdminPage() {
  const [sellers, setSellers] = useState<SellerDetails[]>(
    readStoredSellerDetails,
  );
  const [orders, setOrders] = useState<CustomerOrder[]>(readStoredOrders);
  const [lastNotification, setLastNotification] =
    useState<OrderNotificationStatus | null>(readStoredOrderNotificationStatus);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(sellerStorageKey, JSON.stringify(sellers));
  }, [sellers]);

  useEffect(() => subscribeToStoredOrders(setOrders), []);

  function updateSeller(
    sellerId: string,
    field: keyof Omit<SellerDetails, "id" | "name">,
    value: string,
  ) {
    setIsSaved(false);
    setSellers((currentSellers) =>
      currentSellers.map((seller) =>
        seller.id === sellerId ? { ...seller, [field]: value } : seller,
      ),
    );
  }

  function saveSellerDetails() {
    window.localStorage.setItem(sellerStorageKey, JSON.stringify(sellers));
    setIsSaved(true);
  }

  function refreshNotificationStatus() {
    setLastNotification(readStoredOrderNotificationStatus());
  }

  function refreshOrders() {
    setOrders(readStoredOrders());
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

  function toggleSellerPaid(sellerId: string) {
    setIsSaved(false);
    setSellers((currentSellers) =>
      currentSellers.map((seller) =>
        seller.id === sellerId
          ? { ...seller, hasPaidSubscription: !seller.hasPaidSubscription }
          : seller,
      ),
    );
  }

  function toggleSellerActive(sellerId: string) {
    setIsSaved(false);
    setSellers((currentSellers) =>
      currentSellers.map((seller) =>
        seller.id === sellerId
          ? { ...seller, isActive: !seller.isActive }
          : seller,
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
            <span className="text-xl font-black">Polyeats Admin</span>
          </Link>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/checkout"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#2f2318]/15 bg-white px-5 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
            >
              Checkout
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#0f6b63] px-5 text-sm font-black text-white transition hover:bg-[#0b5b55]"
            >
              Storefront
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-black uppercase text-[#c44f22]">
                Orders
              </p>
              <h1 className="mt-2 text-4xl font-black sm:text-5xl">
                Incoming orders dashboard.
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-[#6d5b47]">
                This is the free notification system. New checkout orders show
                here, and sellers can update the status without SMS.
              </p>
            </div>
            <button
              type="button"
              onClick={refreshOrders}
              className="min-h-12 rounded-full border border-[#2f2318]/15 bg-white px-6 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
            >
              Refresh orders
            </button>
          </div>

          {orders.length > 0 ? (
            <div className="mt-6 grid gap-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-sm font-black uppercase text-[#c44f22]">
                        {order.id} · {order.createdAt}
                      </p>
                      <h2 className="mt-2 text-2xl font-black">
                        {order.customerName}
                      </h2>
                      <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                        {order.customerMobile || "No customer mobile added"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white px-4 py-3">
                      <p className="text-xs font-black uppercase text-[#6d5b47]">
                        Status
                      </p>
                      <p className="mt-1 text-xl font-black text-[#0f6b63]">
                        {order.status}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-2">
                    {order.items.map((item) => (
                      <div
                        key={`${order.id}-${item.mealId}`}
                        className="rounded-lg bg-white p-4"
                      >
                        <p className="font-black">{item.mealName}</p>
                        <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                          {item.sellerName} · Qty {item.quantity} · $
                          {item.price * item.quantity}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-2xl font-black">Total ${order.total}</p>
                    <div className="flex flex-wrap gap-2">
                      {(["New", "Preparing", "Ready", "Completed"] as const).map(
                        (status) => (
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
                        ),
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-[#fff8ed] p-4 text-sm font-bold text-[#6d5b47]">
              No orders yet. Place a checkout order and refresh this dashboard.
            </p>
          )}
        </div>

        <div className="mt-12 max-w-3xl">
          <p className="text-sm font-black uppercase text-[#c44f22]">
            Seller management
          </p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">
            Add private seller notification details.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#6d5b47]">
            Mobile numbers entered here are admin-only. Customers will only see
            the seller name and public meal details. Seller emails are also
            private and used for order notifications.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {sellers.map((seller) => (
            <article
              key={seller.id}
              className="rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10"
            >
              <p className="text-sm font-black uppercase text-[#0f6b63]">
                Seller
              </p>
              <h2 className="mt-2 text-2xl font-black">{seller.name}</h2>
              <div className="mt-4 grid gap-2 rounded-lg bg-[#fff8ed] p-3">
                <p className="text-sm font-black text-[#6d5b47]">
                  Plan: {seller.planName ?? "No plan selected"}
                </p>
                <p className="text-sm font-black text-[#6d5b47]">
                  Paid: {seller.hasPaidSubscription ? "Yes" : "No"}
                </p>
                <p className="text-sm font-black text-[#6d5b47]">
                  Active: {seller.isActive ? "Live" : "Inactive"}
                </p>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => toggleSellerPaid(seller.id)}
                  className={`min-h-11 rounded-full px-4 text-sm font-black transition ${
                    seller.hasPaidSubscription
                      ? "bg-[#0f6b63] text-white"
                      : "bg-[#fff8ed] text-[#2f2318] hover:text-[#0f6b63]"
                  }`}
                >
                  {seller.hasPaidSubscription ? "Paid" : "Mark paid"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSellerActive(seller.id)}
                  className={`min-h-11 rounded-full px-4 text-sm font-black transition ${
                    seller.isActive
                      ? "bg-[#0f6b63] text-white"
                      : "bg-[#fff8ed] text-[#2f2318] hover:text-[#0f6b63]"
                  }`}
                >
                  {seller.isActive ? "Live" : "Activate"}
                </button>
              </div>

              <label
                htmlFor={`${seller.id}-contact`}
                className="mt-5 block text-sm font-black text-[#6d5b47]"
              >
                Contact person
              </label>
              <input
                id={`${seller.id}-contact`}
                value={seller.contactName}
                onChange={(event) =>
                  updateSeller(seller.id, "contactName", event.target.value)
                }
                className="mt-2 min-h-12 w-full rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
              />

              <label
                htmlFor={`${seller.id}-mobile`}
                className="mt-4 block text-sm font-black text-[#6d5b47]"
              >
                Private mobile number
              </label>
              <input
                id={`${seller.id}-mobile`}
                type="tel"
                value={seller.mobile}
                placeholder="+61 400 000 000"
                onChange={(event) =>
                  updateSeller(seller.id, "mobile", event.target.value)
                }
                className="mt-2 min-h-12 w-full rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
              />

              <label
                htmlFor={`${seller.id}-email`}
                className="mt-4 block text-sm font-black text-[#6d5b47]"
              >
                Private email address
              </label>
              <input
                id={`${seller.id}-email`}
                type="email"
                value={seller.email ?? ""}
                placeholder="seller@example.com"
                onChange={(event) =>
                  updateSeller(seller.id, "email", event.target.value)
                }
                className="mt-2 min-h-12 w-full rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
              />

              <label
                htmlFor={`${seller.id}-pickup`}
                className="mt-4 block text-sm font-black text-[#6d5b47]"
              >
                Pickup area
              </label>
              <input
                id={`${seller.id}-pickup`}
                value={seller.pickupArea}
                onChange={(event) =>
                  updateSeller(seller.id, "pickupArea", event.target.value)
                }
                className="mt-2 min-h-12 w-full rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
              />
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-black">Notification setup</p>
            <p className="mt-1 text-sm font-bold text-[#6d5b47]">
              Checkout can use private seller emails now, and mobile numbers
              later when SMS is turned back on.
            </p>
          </div>
          <button
            type="button"
            onClick={saveSellerDetails}
            className="min-h-12 rounded-full bg-[#ef6f3e] px-6 text-sm font-black text-white shadow-lg shadow-[#ef6f3e]/25 transition hover:bg-[#d95d2e]"
          >
            Save seller details
          </button>
        </div>

        {isSaved ? (
          <p className="mt-4 rounded-lg bg-[#d8f0e6] p-4 text-sm font-black text-[#0f6b63]">
            Seller details saved. Customer pages will keep mobile numbers
            hidden.
          </p>
        ) : null}

        <div className="mt-8 rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-black">Notification status</p>
              <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                Shows email or SMS notification results from the latest
                checkout order.
              </p>
            </div>
            <button
              type="button"
              onClick={refreshNotificationStatus}
              className="min-h-12 rounded-full border border-[#2f2318]/15 bg-white px-6 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
            >
              Refresh status
            </button>
          </div>

          {lastNotification ? (
            <div className="mt-5 rounded-lg bg-[#fff8ed] p-4">
              <p className="text-sm font-black uppercase text-[#c44f22]">
                Order {lastNotification.orderId} · {lastNotification.createdAt}
              </p>
              <p className="mt-2 text-base font-bold text-[#2f2318]">
                {lastNotification.message}
              </p>
              <p className="mt-1 text-sm font-black text-[#0f6b63]">
                Status: {lastNotification.ok ? "sent" : "not sent"}
              </p>

              {lastNotification.results.length > 0 ? (
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {lastNotification.results.map((result) => (
                    <div
                      key={`${result.seller}-${result.status}`}
                      className="rounded-lg bg-white p-4"
                    >
                      <p className="text-sm font-black">{result.seller}</p>
                      <p className="mt-1 text-xs font-black uppercase text-[#c44f22]">
                        {result.channel ?? "notification"} · {result.status}
                      </p>
                      <p className="mt-2 text-sm font-bold text-[#6d5b47]">
                        {result.message}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="mt-5 rounded-lg bg-[#fff8ed] p-4 text-sm font-bold text-[#6d5b47]">
              No order notification has been recorded yet.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
