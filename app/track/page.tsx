"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  readStoredOrders,
  subscribeToStoredOrders,
  type CustomerOrder,
  type OrderStatus,
} from "@/lib/menu";

const statusMessages: Record<OrderStatus, string> = {
  New: "We have received your order and the seller will review it shortly.",
  Preparing: "Your food is being prepared now.",
  Ready: "Your order is ready for pickup or delivery.",
  Completed: "This order has been completed.",
};

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<TrackOrderShell />}>
      <TrackOrderContent />
    </Suspense>
  );
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("order") ?? "";
  const [orderId, setOrderId] = useState(initialOrderId);
  const [hasSearched, setHasSearched] = useState(false);
  const [orders, setOrders] = useState<CustomerOrder[]>(readStoredOrders);
  const order = orders.find(
    (item) => item.id.toLowerCase() === orderId.trim().toLowerCase(),
  );

  useEffect(() => subscribeToStoredOrders(setOrders), []);

  function searchOrder() {
    setHasSearched(true);
  }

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
            href="/checkout"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#2f2318]/15 bg-white px-5 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
          >
            Checkout
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:px-8 lg:py-14">
        <p className="text-sm font-black uppercase text-[#c44f22]">
          Track order
        </p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">
          Check your order status.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#6d5b47]">
          Enter your order number to see whether your food is new, preparing,
          ready, or completed.
        </p>

        <div className="mt-8 flex flex-col gap-3 rounded-lg border border-[#2f2318]/10 bg-white p-4 shadow-xl shadow-[#a86d35]/10 sm:flex-row">
          <label className="sr-only" htmlFor="order-id">
            Order number
          </label>
          <input
            id="order-id"
            value={orderId}
            onChange={(event) => {
              setOrderId(event.target.value);
              setHasSearched(false);
            }}
            placeholder="POLY-123456"
            className="min-h-12 flex-1 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold uppercase outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
          />
          <button
            type="button"
            onClick={searchOrder}
            className="min-h-12 rounded-full bg-[#0f6b63] px-6 text-sm font-black text-white shadow-lg shadow-[#0f6b63]/20 transition hover:bg-[#0b5b55]"
          >
            Track order
          </button>
        </div>

        {order ? <OrderResult order={order} /> : null}

        {hasSearched && !order ? (
          <p className="mt-6 rounded-lg bg-white p-5 text-base font-bold text-[#6d5b47] shadow-xl shadow-[#a86d35]/10">
            We could not find that order number on this device. Check the code
            and try again.
          </p>
        ) : null}
      </section>
    </main>
  );
}

function TrackOrderShell() {
  return (
    <main className="min-h-screen bg-[#fff8ed] px-5 py-10 text-[#2f2318] sm:px-8">
      <div className="mx-auto max-w-4xl rounded-lg bg-white p-5 shadow-xl shadow-[#a86d35]/10">
        <p className="text-lg font-black">Loading order tracker...</p>
      </div>
    </main>
  );
}

function OrderResult({ order }: { order: CustomerOrder }) {
  return (
    <article className="mt-8 rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-black uppercase text-[#c44f22]">
            {order.id} · {order.createdAt}
          </p>
          <h2 className="mt-2 text-3xl font-black">{order.status}</h2>
          <p className="mt-3 text-base font-bold leading-7 text-[#6d5b47]">
            {statusMessages[order.status]}
          </p>
        </div>
        <div className="rounded-lg bg-[#d8f0e6] px-5 py-4 text-[#0f6b63]">
          <p className="text-xs font-black uppercase">Total</p>
          <p className="mt-1 text-3xl font-black">${order.total}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {order.items.map((item) => (
          <div
            key={`${order.id}-${item.mealId}`}
            className="rounded-lg bg-[#fff8ed] p-4"
          >
            <p className="font-black">{item.mealName}</p>
            <p className="mt-1 text-sm font-bold text-[#6d5b47]">
              {item.sellerName} · Qty {item.quantity}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}
