"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  cartStorageKey,
  readStoredCartItems,
  readStorefrontItems,
} from "@/lib/menu";

type Language = "en" | "sm" | "to" | "fj";

type Translation = {
  nav: string[];
  sellerCta: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  orderCta: string;
  nearbyLabel: string;
  nearbyValue: string;
  imageLabel: string;
  imageText: string;
  stats: string[];
  featuredLabel: string;
  featuredTitle: string;
  featuredText: string;
  mealTags: string[];
  mealDescriptions: string[];
  addToOrder: string;
  orderSummaryLabel: string;
  emptyOrderText: string;
  selectedText: (count: number) => string;
  removeOrderItem: string;
  sellerLabel: string;
  sellerTitle: string;
  sellerText: string;
  sellerBenefits: string[];
};

const languages: { code: Language; label: string; shortLabel: string }[] = [
  { code: "en", label: "English", shortLabel: "EN" },
  { code: "sm", label: "Samoan", shortLabel: "SM" },
  { code: "to", label: "Tongan", shortLabel: "TO" },
  { code: "fj", label: "Fijian", shortLabel: "FJ" },
];

const copy: Record<Language, Translation> = {
  en: {
    nav: ["Meals", "Sellers", "Community"],
    sellerCta: "Become a Seller",
    eyebrow: "Polynesian food, made by the people who know it best",
    title: "Order island food from local Polynesian cooks.",
    subtitle:
      "Discover taro, luau plates, grilled seafood, koko treats, and family recipes from trusted sellers across your community.",
    searchLabel: "Search for Polynesian food",
    searchPlaceholder: "Search sapasui, taro, poke, palusami...",
    orderCta: "Order Food",
    nearbyLabel: "Tonight nearby",
    nearbyValue: "86 meals",
    imageLabel: "Community table",
    imageText: "Fresh plates from aunties, chefs, pop-ups, and home kitchens.",
    stats: ["home cooks", "island cuisines", "community rating"],
    featuredLabel: "Featured meals",
    featuredTitle: "Plates with a story.",
    featuredText:
      "Every listing is shaped by island hospitality: generous portions, clear pickup windows, and sellers who cook for the neighborhood.",
    mealTags: ["Family favorite", "Fresh catch", "Sweet finish"],
    mealDescriptions: [
      "Slow-roasted pork, taro, luau greens, coconut rice, and pineapple relish.",
      "Banana-leaf grilled fish with citrus herbs, cassava chips, and mango slaw.",
      "Cacao coconut pudding, roasted banana, toasted coconut, and passionfruit.",
    ],
    addToOrder: "Add to order",
    orderSummaryLabel: "Your order",
    emptyOrderText: "Add a meal to start your order.",
    selectedText: (count) => `${count} item${count === 1 ? "" : "s"} selected`,
    removeOrderItem: "Remove",
    sellerLabel: "Seller signup",
    sellerTitle: "Turn your kitchen into a local island storefront.",
    sellerText:
      "Set your menu, choose pickup or delivery windows, and reach people looking for real Polynesian food made close to home.",
    sellerBenefits: [
      "Keep family recipes visible in the community.",
      "Sell weekly specials without managing a full restaurant.",
      "Build trust with ratings, photos, and repeat customers.",
    ],
  },
  sm: {
    nav: ["Meaai", "Tagata faatau", "Nuu"],
    sellerCta: "Avea ma Tagata Faatau",
    eyebrow: "Meaai Polenisia, saunia e i latou e iloa lelei",
    title: "Oka meaai a motu mai kuka Polenisia i lou nuu.",
    subtitle:
      "Saili taro, luau plates, i'a tunu, koko treats, ma fua a aiga mai tagata faatau faatuatuaina.",
    searchLabel: "Saili meaai Polenisia",
    searchPlaceholder: "Saili sapasui, taro, poke, palusami...",
    orderCta: "Oka Meaai",
    nearbyLabel: "Mo le po nei lata ane",
    nearbyValue: "86 meaai",
    imageLabel: "Laulau a le nuu",
    imageText: "Meaai fou mai aunties, chefs, pop-ups, ma umukuka a aiga.",
    stats: ["kuka i aiga", "meaai a motu", "fua a le nuu"],
    featuredLabel: "Meaai filifilia",
    featuredTitle: "Ipu e iai se tala.",
    featuredText:
      "O lisi uma e maua ai le agaga talimalo: vaega tele, taimi piki manino, ma tagata faatau e kuka mo le pitonuu.",
    mealTags: ["Fiafia i ai aiga", "I'a fou", "Mea suamalie"],
    mealDescriptions: [
      "Puaa tunu lemu, taro, lau luau, araisa popo, ma pineapple relish.",
      "I'a tunu i lau fa'i ma herbs citrus, cassava chips, ma mango slaw.",
      "Koko popo pudding, fa'i tunu, popo tao, ma passionfruit.",
    ],
    addToOrder: "Faaopoopo i le oka",
    orderSummaryLabel: "Lau oka",
    emptyOrderText: "Faaopoopo se meaai e amata ai lau oka.",
    selectedText: (count) => `${count} mea ua filifilia`,
    removeOrderItem: "Aveese",
    sellerLabel: "Saini mo tagata faatau",
    sellerTitle: "Liliu lou umukuka e avea ma faleoloa o meaai a motu.",
    sellerText:
      "Seti lau menu, filifili taimi piki pe tiliva, ma oo atu i tagata o loo sailia meaai Polenisia moni.",
    sellerBenefits: [
      "Ia vaaia pea fua a aiga i totonu o le nuu.",
      "Faatau specials i vaiaso taitasi e aunoa ma se faleaiga tele.",
      "Fausia le faatuatuaga i ratings, ata, ma customers e toe foi mai.",
    ],
  },
  to: {
    nav: ["Meakai", "Kau fakatau", "Komuniti"],
    sellerCta: "Hoko ko e Fakatau",
    eyebrow: "Meakai Polenisia mei he kakai oku nau ilo lelei",
    title: "Ota meakai motu mei he kau kuka Polenisia i ho komiuniti.",
    subtitle:
      "Kumi taro, luau plates, ika tunu, koko treats, mo e ngaahi recipe fakafamili mei he kau fakatau falalaanga.",
    searchLabel: "Kumi meakai Polenisia",
    searchPlaceholder: "Kumi sapasui, taro, poke, palusami...",
    orderCta: "Ota Meakai",
    nearbyLabel: "Ofi mai he po ni",
    nearbyValue: "86 meakai",
    imageLabel: "Tepile komiuniti",
    imageText: "Ngaahi peleti foou mei aunties, chefs, pop-ups, mo e kitchen fakafamili.",
    stats: ["kau kuka api", "meakai motu", "rating komiuniti"],
    featuredLabel: "Meakai fili",
    featuredTitle: "Ngaahi peleti mo honau talanoa.",
    featuredText:
      "Oku fakafotunga e lisi kotoa e talitali lelei: ngaahi portion lahi, taimi pickup mahino, mo e kau fakatau oku nau kuka ma e kaungaapi.",
    mealTags: ["Manakoa i he famili", "Ika foou", "Mea melie"],
    mealDescriptions: [
      "Puaka tunu malie, taro, lau luau, laise niu, mo e pineapple relish.",
      "Ika tunu i he lau siaine mo herbs citrus, cassava chips, mo e mango slaw.",
      "Koko niu pudding, siaine tunu, niu tunu, mo e passionfruit.",
    ],
    addToOrder: "Tanaki ki he ota",
    orderSummaryLabel: "Ho ota",
    emptyOrderText: "Tanaki ha meakai ke kamata ho ota.",
    selectedText: (count) => `${count} me'a kuo fili`,
    removeOrderItem: "To'o",
    sellerLabel: "Saini kau fakatau",
    sellerTitle: "Liliu ho kitchen ko ha storefront meakai motu.",
    sellerText:
      "Fokotuutu'u ho menu, fili pickup pe delivery windows, pea a'u ki he kakai oku nau kumi meakai Polenisia mooni.",
    sellerBenefits: [
      "Tauhi ke ha mai e ngaahi recipe fakafamili i he komiuniti.",
      "Fakatau specials fakauike tae fie ma'u ha restaurant kakato.",
      "Langa e falala aki ratings, ngaahi ta, mo e customers toe foki mai.",
    ],
  },
  fj: {
    nav: ["Kakana", "Dau volitaki", "Community"],
    sellerCta: "Yaco mo Dau Volitaki",
    eyebrow: "Kakana ni Pasifika, caka mai vei ira era kila vinaka",
    title: "Ota kakana ni yanuyanu mai vei ira na dau vakasaqa e Pasifika.",
    subtitle:
      "Raica na taro, luau plates, ika tavu, koko treats, kei na recipes vakavuvale mai vei ira na dau volitaki nuitaki.",
    searchLabel: "Vakasaqara na kakana ni Pasifika",
    searchPlaceholder: "Vakasaqara sapasui, taro, poke, palusami...",
    orderCta: "Ota Kakana",
    nearbyLabel: "Voleka ena bogi qo",
    nearbyValue: "86 kakana",
    imageLabel: "Teveli ni community",
    imageText: "Peleti vou mai vei aunties, chefs, pop-ups, kei na kitchens vakavuvale.",
    stats: ["dau vakasaqa e vale", "kakana ni yanuyanu", "rating ni community"],
    featuredLabel: "Kakana digitaki",
    featuredTitle: "Peleti e tiko kina na italanoa.",
    featuredText:
      "Na listing kece e kauta mai na yalo ni veikauwaitaki: iwase levu, gauna ni pickup matata, kei na dau volitaki era vakasaqa vei ira na wekada.",
    mealTags: ["Domoni vakavuvale", "Ika vou", "Kakana kamikamica"],
    mealDescriptions: [
      "Pork tavu malua, taro, luau greens, raisi niu, kei na pineapple relish.",
      "Ika tavu ena drau ni jaina kei na citrus herbs, cassava chips, kei na mango slaw.",
      "Koko niu pudding, banana tavu, niu tavu, kei na passionfruit.",
    ],
    addToOrder: "Vakuria ki na ota",
    orderSummaryLabel: "Nomu ota",
    emptyOrderText: "Vakuria e dua na kakana me tekivu kina nomu ota.",
    selectedText: (count) => `${count} ka sa digitaki`,
    removeOrderItem: "Kauta tani",
    sellerLabel: "Saini me dau volitaki",
    sellerTitle: "Vukica nomu kitchen me storefront ni kakana ni yanuyanu.",
    sellerText:
      "Tuva nomu menu, digitaka na gauna ni pickup se delivery, ka yacovi ira era vaqara kakana dina ni Pasifika voleka.",
    sellerBenefits: [
      "Me laurai tiko ga na recipes vakavuvale ena community.",
      "Volitaka na specials ni veimacawa ka sega ni gadrevi e dua na restaurant levu.",
      "Tara na veivakabauti ena ratings, iyaloyalo, kei na customers era lesu tale mai.",
    ],
  },
};

const communityValues = ["40+", "12", "4.9"];

export default function Home() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const [orderItems, setOrderItems] = useState<string[]>(readStoredCartItems);
  const [storefrontItems, setStorefrontItems] =
    useState(readStorefrontItems);
  const t = copy[language];
  const liveItemIds = new Set(storefrontItems.map((item) => item.id));
  const visibleOrderEntries = orderItems
    .map((itemId, index) => ({ itemId, index }))
    .filter((item) => liveItemIds.has(item.itemId));
  const visibleOrderItems = visibleOrderEntries.map((item) => item.itemId);
  const orderTotal = visibleOrderItems.reduce((total, itemName) => {
    const meal = storefrontItems.find((item) => item.id === itemName);

    if (!meal) {
      return total;
    }

    return total + meal.price;
  }, 0);

  useEffect(() => {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(orderItems));
  }, [orderItems]);

  useEffect(() => {
    function refreshStorefrontItems() {
      setStorefrontItems(readStorefrontItems());
    }

    window.addEventListener("focus", refreshStorefrontItems);

    return () => window.removeEventListener("focus", refreshStorefrontItems);
  }, []);

  function addMealToOrder(mealId: string) {
    const updatedItems = [...orderItems, mealId];

    window.localStorage.setItem(cartStorageKey, JSON.stringify(updatedItems));
    setOrderItems(updatedItems);
    router.push("/checkout");
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#fff8ed] text-[#2f2318]">
      <section className="relative isolate">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,#ffcf7b_0,#fff8ed_30%,transparent_56%),linear-gradient(135deg,#fff8ed_0%,#fef0d0_48%,#d8f0e6_100%)]" />
        <header className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-5 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a
              href="#"
              className="flex items-center gap-3"
              aria-label="Polyeats home"
            >
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-[#0f6b63] text-lg font-black text-white shadow-lg shadow-teal-900/15">
                P
              </span>
              <span className="text-xl font-black text-[#2f2318]">
                Polyeats
              </span>
            </a>

            <nav className="hidden items-center gap-7 text-sm font-semibold text-[#6d5b47] md:flex">
              {t.nav.map((item, index) => (
                <a
                  key={item}
                  href={["#meals", "#sellers", "#community"][index]}
                  className="transition hover:text-[#0f6b63]"
                >
                  {item}
                </a>
              ))}
            </nav>

            <div className="hidden flex-wrap items-center gap-3 lg:flex">
              <Link
                href="/seller/sign-in"
                className="rounded-full border border-[#2f2318]/15 bg-white/70 px-5 py-2.5 text-sm font-bold text-[#2f2318] shadow-sm backdrop-blur transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
              >
                Seller sign in
              </Link>
              <Link
                href="/seller/signup"
                className="rounded-full bg-[#ef6f3e] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#d95d2e]"
              >
                {t.sellerCta}
              </Link>
              <Link
                href="/track"
                className="rounded-full bg-[#2f2318] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0f6b63]"
              >
                Track order
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:hidden">
            <Link
              href="/seller/sign-in"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#2f2318]/15 bg-white/80 px-5 text-sm font-black text-[#2f2318] shadow-sm transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
            >
              Seller sign in
            </Link>
            <Link
              href="/seller/signup"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#ef6f3e] px-5 text-sm font-black text-white shadow-sm transition hover:bg-[#d95d2e]"
            >
              {t.sellerCta}
            </Link>
            <Link
              href="/track"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#2f2318] px-5 text-sm font-black text-white shadow-sm transition hover:bg-[#0f6b63]"
            >
              Track order
            </Link>
          </div>

          <div className="flex w-full flex-col gap-2 rounded-lg border border-[#2f2318]/10 bg-white/70 p-3 shadow-sm backdrop-blur sm:w-fit sm:flex-row sm:items-center">
            <p className="text-xs font-black uppercase text-[#a25522]">
              Language
            </p>
            <div className="flex flex-wrap gap-2" aria-label="Choose language">
              {languages.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={language === item.code}
                  onClick={() => setLanguage(item.code)}
                  className={`min-h-10 rounded-full px-4 text-xs font-black transition ${
                    language === item.code
                      ? "bg-[#0f6b63] text-white shadow-sm"
                      : "bg-[#fff8ed] text-[#6d5b47] hover:bg-white hover:text-[#0f6b63]"
                  }`}
                  title={item.label}
                >
                  <span className="sm:hidden">
                    {item.shortLabel}
                  </span>
                  <span className="hidden sm:inline">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 sm:pb-20 lg:grid-cols-[0.92fr_1.08fr] lg:px-10 lg:pb-24 lg:pt-14">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex rounded-full border border-[#f2a84b]/30 bg-white/60 px-4 py-2 text-sm font-bold text-[#a25522] shadow-sm backdrop-blur">
              {t.eyebrow}
            </p>
            <h1 className="text-5xl font-black leading-[0.96] text-[#2f2318] sm:text-6xl lg:text-7xl">
              {t.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#6d5b47]">
              {t.subtitle}
            </p>

            <form
              onSubmit={(event) => event.preventDefault()}
              className="mt-8 flex w-full max-w-xl flex-col gap-3 rounded-full border border-white/80 bg-white/85 p-3 shadow-2xl shadow-[#b56a2d]/15 backdrop-blur sm:flex-row max-sm:rounded-lg"
            >
              <label className="sr-only" htmlFor="food-search">
                {t.searchLabel}
              </label>
              <input
                id="food-search"
                type="search"
                placeholder={t.searchPlaceholder}
                className="min-h-14 flex-1 rounded-full border border-transparent bg-[#fff8ed] px-5 text-base font-medium text-[#2f2318] outline-none transition placeholder:text-[#9c8971] focus:border-[#0f6b63]/30 focus:bg-white"
              />
              <button
                type="submit"
                className="min-h-14 rounded-full bg-[#ef6f3e] px-7 text-base font-black text-white shadow-lg shadow-[#ef6f3e]/30 transition hover:bg-[#d95d2e]"
              >
                {t.orderCta}
              </button>
            </form>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#meals"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#0f6b63] px-6 text-sm font-black text-white shadow-lg shadow-[#0f6b63]/20 transition hover:bg-[#0b5b55]"
              >
                {t.orderCta}
              </a>
              <Link
                href="/seller/signup"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#2f2318]/15 bg-white/80 px-6 text-sm font-black text-[#2f2318] shadow-sm transition hover:border-[#ef6f3e]/40 hover:text-[#c44f22]"
              >
                {t.sellerCta}
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-6 top-8 z-10 hidden rounded-lg bg-white/88 p-4 shadow-2xl shadow-[#765337]/20 backdrop-blur sm:block">
              <p className="text-sm font-black text-[#0f6b63]">{t.nearbyLabel}</p>
              <p className="mt-1 text-2xl font-black text-[#2f2318]">
                {t.nearbyValue}
              </p>
            </div>
            <div className="relative overflow-hidden rounded-lg border-8 border-white shadow-2xl shadow-[#6e4a24]/25">
              <Image
                src="/polyeats-hero.png"
                alt="A tropical Polynesian feast with grilled fish, taro, coconut dishes, and fruit by the ocean"
                width={1536}
                height={864}
                priority
                className="aspect-[4/3] w-full object-cover sm:aspect-[16/11] lg:aspect-[5/4]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2f2318]/85 to-transparent p-5 pt-20 text-white sm:p-7">
                <p className="text-sm font-bold uppercase text-[#ffd28a]">
                  {t.imageLabel}
                </p>
                <p className="mt-2 max-w-md text-2xl font-black">
                  {t.imageText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="community" className="bg-[#103f3c] px-5 py-8 text-white sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-3">
          {communityValues.map((value, index) => (
            <div key={value} className="py-4 text-center">
              <p className="text-4xl font-black text-[#ffd28a]">{value}</p>
              <p className="mt-1 text-sm font-bold uppercase text-white/70">
                {t.stats[index]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="meals" className="px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase text-[#c44f22]">
                {t.featuredLabel}
              </p>
              <h2 className="mt-3 text-4xl font-black text-[#2f2318] sm:text-5xl">
                {t.featuredTitle}
              </h2>
            </div>
            <p className="max-w-lg text-base leading-7 text-[#6d5b47]">
              {t.featuredText}
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {storefrontItems.map((meal, index) => {
              const featuredIndex = storefrontItems
                .slice(0, index + 1)
                .filter((item) => item.source === "featured").length - 1;

              return (
                <article
                  key={meal.id}
                  className="overflow-hidden rounded-lg border border-[#2f2318]/10 bg-white shadow-xl shadow-[#a86d35]/10"
                >
                  {meal.photoUrl ? (
                    <div className="relative h-44">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={meal.photoUrl}
                        alt={meal.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-5 top-5 rounded-full bg-white/88 px-3 py-1 text-xs font-black uppercase text-[#2f2318] shadow-sm">
                        Live seller
                      </span>
                    </div>
                  ) : (
                    <div className={`${meal.color} h-28 p-5`}>
                      <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-black uppercase text-[#2f2318]">
                        {meal.source === "featured"
                          ? t.mealTags[featuredIndex] ?? "Featured"
                          : "Live seller"}
                      </span>
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-2xl font-black text-[#2f2318]">
                          {meal.name}
                        </h3>
                        {meal.parentProductName ? (
                          <p className="mt-1 text-xs font-black uppercase text-[#c44f22]">
                            {meal.parentProductName}
                          </p>
                        ) : null}
                        <p className="mt-1 text-sm font-bold text-[#0f6b63]">
                          {meal.seller}
                        </p>
                      </div>
                      <p className="rounded-full bg-[#fff3d5] px-3 py-1 text-sm font-black text-[#a25522]">
                        ${meal.price}
                      </p>
                    </div>
                    <p className="mt-4 min-h-24 text-base leading-7 text-[#6d5b47]">
                      {meal.source === "featured"
                        ? t.mealDescriptions[featuredIndex] ?? meal.description
                        : meal.description}
                    </p>
                    {meal.fulfillmentSummary || meal.pricingInfo ? (
                      <div className="mt-4 rounded-lg bg-[#fff8ed] p-3">
                        {meal.fulfillmentSummary ? (
                          <p className="text-xs font-black uppercase text-[#0f6b63]">
                            {meal.fulfillmentSummary}
                          </p>
                        ) : null}
                        {meal.pricingInfo ? (
                          <p className="mt-2 text-sm font-bold leading-6 text-[#6d5b47]">
                            {meal.pricingInfo}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => addMealToOrder(meal.id)}
                      className="mt-6 min-h-12 w-full rounded-full bg-[#2f2318] px-5 text-sm font-black text-white transition hover:bg-[#0f6b63]"
                    >
                      {t.addToOrder}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="mt-8 rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-black uppercase text-[#c44f22]">
                  {t.orderSummaryLabel}
                </p>
                <p className="mt-1 text-base font-bold text-[#6d5b47]">
                  {visibleOrderItems.length === 0
                    ? t.emptyOrderText
                    : t.selectedText(visibleOrderItems.length)}
                </p>
              </div>
              <p className="text-3xl font-black text-[#2f2318]">
                ${orderTotal}
              </p>
            </div>

            {visibleOrderItems.length > 0 ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visibleOrderEntries.map(({ itemId, index }) => {
                  const meal = storefrontItems.find((item) => item.id === itemId);

                  if (!meal) {
                    return null;
                  }

                  return (
                    <div
                      key={`${itemId}-${index}`}
                      className="flex items-center justify-between rounded-lg bg-[#fff8ed] px-4 py-3"
                    >
                      <span className="text-sm font-bold text-[#2f2318]">
                        {meal.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setOrderItems((items) =>
                            items.filter((_, itemIndex) => itemIndex !== index),
                          )
                        }
                        className="rounded-full px-3 py-1 text-xs font-black text-[#c44f22] transition hover:bg-white"
                      >
                        {t.removeOrderItem}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : null}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Link
                href="/checkout"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#0f6b63] px-6 text-sm font-black text-white shadow-lg shadow-[#0f6b63]/20 transition hover:bg-[#0b5b55]"
              >
                Go to checkout
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section id="sellers" className="bg-[#ef6f3e] px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[0.95fr_1.05fr]">
          <div className="p-8 text-white sm:p-10 lg:p-14">
            <p className="text-sm font-black uppercase text-[#ffe4a8]">
              {t.sellerLabel}
            </p>
            <h2 className="mt-4 text-4xl font-black sm:text-5xl">
              {t.sellerTitle}
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/85">
              {t.sellerText}
            </p>
            <Link
              href="/seller/signup"
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-black text-[#c44f22] shadow-lg shadow-[#6d1f0b]/15 transition hover:bg-[#fff3d5]"
            >
              {t.sellerCta}
            </Link>
          </div>
          <div className="grid gap-4 bg-[#123f3b] p-8 text-white sm:p-10 lg:p-14">
            {t.sellerBenefits.map((item) => (
              <div
                key={item}
                className="rounded-lg border border-white/10 bg-white/10 p-5"
              >
                <p className="text-lg font-bold leading-7">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
