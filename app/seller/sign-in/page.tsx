"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  activeSellerStorageKey,
  readStoredSellerDetails,
  sellerStorageKey,
  type SellerDetails,
} from "@/lib/menu";

export default function SellerSignInPage() {
  const router = useRouter();
  const [sellers, setSellers] = useState<SellerDetails[]>(
    readStoredSellerDetails,
  );
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [showResetPasswordText, setShowResetPasswordText] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  useEffect(() => {
    window.localStorage.setItem(sellerStorageKey, JSON.stringify(sellers));
  }, [sellers]);

  function signInSeller() {
    const normalizedIdentifier = loginIdentifier.trim().toLowerCase();
    const matchedSeller = sellers.find((seller) => {
      const sellerNameMatch = seller.name.toLowerCase() === normalizedIdentifier;
      const mobileMatch =
        seller.mobile.trim().length > 0 &&
        seller.mobile.trim().toLowerCase() === normalizedIdentifier;

      return (
        (sellerNameMatch || mobileMatch) &&
        seller.password === loginPassword.trim()
      );
    });

    if (!matchedSeller) {
      setLoginMessage("Sign in failed. Check the business name, mobile, and password.");
      return;
    }

    window.localStorage.setItem(activeSellerStorageKey, matchedSeller.id);
    router.push("/seller");
  }

  function resetSellerPassword() {
    if (!resetIdentifier.trim() || !newPassword.trim()) {
      setResetMessage("Add your business name or mobile, then enter a new password.");
      return;
    }

    const normalizedIdentifier = resetIdentifier.trim().toLowerCase();
    const matchedSeller = sellers.find((seller) => {
      const sellerNameMatch = seller.name.toLowerCase() === normalizedIdentifier;
      const mobileMatch =
        seller.mobile.trim().length > 0 &&
        seller.mobile.trim().toLowerCase() === normalizedIdentifier;

      return sellerNameMatch || mobileMatch;
    });

    if (!matchedSeller) {
      setResetMessage("We could not find that seller account.");
      return;
    }

    setSellers((currentSellers) =>
      currentSellers.map((seller) =>
        seller.id === matchedSeller.id
          ? { ...seller, password: newPassword.trim() }
          : seller,
      ),
    );
    setResetIdentifier("");
    setNewPassword("");
    setShowPasswordReset(false);
    setLoginIdentifier(matchedSeller.name);
    setLoginPassword("");
    setResetMessage("");
    setLoginMessage("Password reset. Sign in with your new password.");
  }

  return (
    <main className="min-h-screen bg-[#fff8ed] text-[#2f2318]">
      <header className="border-b border-[#2f2318]/10 bg-white/80 px-5 py-5 shadow-sm backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-[#0f6b63] text-lg font-black text-white">
              P
            </span>
            <span className="text-xl font-black">Seller Sign In</span>
          </Link>
          <Link
            href="/seller/signup"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#ef6f3e] px-5 text-sm font-black text-white transition hover:bg-[#d95d2e]"
          >
            Create account
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-xl px-5 py-10 sm:px-8 lg:py-14">
        <article className="rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
          <p className="text-sm font-black uppercase text-[#c44f22]">
            Seller sign in
          </p>
          <h1 className="mt-3 text-4xl font-black">
            Access your seller portal.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#6d5b47]">
            Use your business name or mobile number with your seller password.
          </p>

          <div className="mt-6 grid gap-4">
            <input
              value={loginIdentifier}
              onChange={(event) => setLoginIdentifier(event.target.value)}
              placeholder="Business name or mobile"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <input
              type={showLoginPassword ? "text" : "password"}
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              placeholder="Password"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowLoginPassword((isVisible) => !isVisible)}
            className="mt-3 min-h-10 w-full rounded-full bg-[#fff8ed] px-5 text-sm font-black text-[#0f6b63] transition hover:bg-[#d8f0e6]"
          >
            {showLoginPassword ? "Hide password" : "Show password"}
          </button>

          <button
            type="button"
            onClick={signInSeller}
            className="mt-5 min-h-12 w-full rounded-full bg-[#0f6b63] px-6 text-sm font-black text-white shadow-lg shadow-[#0f6b63]/20 transition hover:bg-[#0b5b55]"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setShowPasswordReset((isVisible) => !isVisible);
              setResetMessage("");
            }}
            className="mt-3 min-h-10 w-full rounded-full border border-[#2f2318]/15 bg-white px-5 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
          >
            Forgot password?
          </button>
          {loginMessage ? (
            <p className="mt-4 rounded-lg bg-[#fff8ed] p-3 text-sm font-bold text-[#6d5b47]">
              {loginMessage}
            </p>
          ) : null}
          {showPasswordReset ? (
            <div className="mt-4 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] p-4">
              <p className="text-sm font-black text-[#2f2318]">
                Reset seller password
              </p>
              <div className="mt-4 grid gap-3">
                <input
                  value={resetIdentifier}
                  onChange={(event) => setResetIdentifier(event.target.value)}
                  placeholder="Business name or mobile"
                  className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-white px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                />
                <input
                  type={showResetPasswordText ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="New password"
                  className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-white px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setShowResetPasswordText((isVisible) => !isVisible)
                }
                className="mt-3 min-h-10 w-full rounded-full bg-white px-5 text-sm font-black text-[#0f6b63] transition hover:bg-[#d8f0e6]"
              >
                {showResetPasswordText ? "Hide new password" : "Show new password"}
              </button>
              <button
                type="button"
                onClick={resetSellerPassword}
                className="mt-4 min-h-11 w-full rounded-full bg-[#ef6f3e] px-5 text-sm font-black text-white transition hover:bg-[#d95d2e]"
              >
                Reset password
              </button>
              {resetMessage ? (
                <p className="mt-3 text-sm font-bold text-[#c44f22]">
                  {resetMessage}
                </p>
              ) : null}
            </div>
          ) : null}
        </article>
      </section>
    </main>
  );
}
