export const cartStorageKey = "polyeats-cart-items";
export const sellerStorageKey = "polyeats-seller-details";
export const activeSellerStorageKey = "polyeats-active-seller";
export const sellerProductsStorageKey = "polyeats-seller-products";
export const orderNotificationStorageKey = "polyeats-last-order-notification";
export const ordersStorageKey = "polyeats-orders";
export const ordersUpdatedEvent = "polyeats-orders-updated";

export type SubscriptionPlanId = "10-day" | "30-day";

export type SellerDetails = {
  id: string;
  name: string;
  contactName: string;
  mobile: string;
  email?: string;
  pickupArea: string;
  pickupEnabled?: boolean;
  deliveryEnabled?: boolean;
  deliveryDistanceInfo?: string;
  pricingInfo?: string;
  planId?: SubscriptionPlanId;
  planName?: string;
  planPrice?: number;
  planDays?: number;
  joinedAt?: string;
  hasPaidSubscription?: boolean;
  isActive?: boolean;
  password?: string;
};

export type OrderNotificationStatus = {
  orderId: string;
  createdAt: string;
  ok: boolean;
  message: string;
  results: {
    seller: string;
    channel?: "sms" | "email";
    status: "sent" | "skipped" | "failed";
    message: string;
  }[];
};

export type OrderStatus = "New" | "Preparing" | "Ready" | "Completed";

export type CustomerOrder = {
  id: string;
  createdAt: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  status: OrderStatus;
  subtotal: number;
  serviceFee: number;
  total: number;
  items: {
    mealId: string;
    mealName: string;
    sellerId: string;
    sellerName: string;
    quantity: number;
    price: number;
  }[];
};

export type SellerProduct = {
  id: string;
  sellerId: string;
  name: string;
  description: string;
  price: number;
  photoUrl: string;
  category?: string;
  prepTime?: string;
  available?: boolean;
  subProducts?: {
    id: string;
    name: string;
    description: string;
    price?: number;
    available?: boolean;
  }[];
};

export type StorefrontItem = {
  id: string;
  name: string;
  sellerId: string;
  seller: string;
  price: number;
  description: string;
  photoUrl: string;
  color: string;
  source: "featured" | "seller-product";
  parentProductName?: string;
  fulfillmentSummary?: string;
  pricingInfo?: string;
};

export const subscriptionPlans = [
  {
    id: "10-day",
    name: "Starter access",
    price: 100,
    days: 10,
    description: "10 days to list products and receive marketplace orders.",
  },
  {
    id: "30-day",
    name: "Growth access",
    price: 250,
    days: 30,
    description: "30 days for regular sellers building repeat orders.",
  },
] satisfies {
  id: SubscriptionPlanId;
  name: string;
  price: number;
  days: number;
  description: string;
}[];

export function readStoredCartItems() {
  if (typeof window === "undefined") {
    return [];
  }

  const savedItems = window.localStorage.getItem(cartStorageKey);

  if (!savedItems) {
    return [];
  }

  try {
    const parsedItems = JSON.parse(savedItems);

    return Array.isArray(parsedItems) ? (parsedItems as string[]) : [];
  } catch {
    return [];
  }
}

export const featuredMeals = [
  {
    id: "island-feast-plate",
    name: "Island Feast Plate",
    sellerId: "alofa-kitchen",
    seller: "Alofa Kitchen",
    price: 18,
    color: "bg-[#ffe2d2]",
    description:
      "Slow-roasted pork, taro, luau greens, coconut rice, and pineapple relish.",
  },
  {
    id: "grilled-reef-fish",
    name: "Grilled Reef Fish",
    sellerId: "moana-table",
    seller: "Moana Table",
    price: 22,
    color: "bg-[#d8f0e6]",
    description:
      "Banana-leaf grilled fish with citrus herbs, cassava chips, and mango slaw.",
  },
  {
    id: "koko-samoa-bowl",
    name: "Koko Samoa Bowl",
    sellerId: "sina-sweets",
    seller: "Sina Sweets",
    price: 11,
    color: "bg-[#ffe7ad]",
    description:
      "Cacao coconut pudding, roasted banana, toasted coconut, and passionfruit.",
  },
];

export type Meal = (typeof featuredMeals)[number];

export const defaultSellerDetails: SellerDetails[] = [
  {
    id: "alofa-kitchen",
    name: "Alofa Kitchen",
    contactName: "Alofa",
    mobile: "",
    pickupArea: "South Auckland",
    pickupEnabled: true,
    deliveryEnabled: false,
  },
  {
    id: "moana-table",
    name: "Moana Table",
    contactName: "Moana",
    mobile: "",
    pickupArea: "Western Sydney",
    pickupEnabled: true,
    deliveryEnabled: false,
  },
  {
    id: "sina-sweets",
    name: "Sina Sweets",
    contactName: "Sina",
    mobile: "",
    pickupArea: "Brisbane South",
    pickupEnabled: true,
    deliveryEnabled: false,
  },
];

export function readStoredSellerDetails() {
  if (typeof window === "undefined") {
    return defaultSellerDetails;
  }

  const savedSellers = window.localStorage.getItem(sellerStorageKey);

  if (!savedSellers) {
    return defaultSellerDetails;
  }

  try {
    const parsedSellers = JSON.parse(savedSellers);

    if (!Array.isArray(parsedSellers)) {
      return defaultSellerDetails;
    }

    const mergedDefaultSellers = defaultSellerDetails.map((seller) => {
      const savedSeller = parsedSellers.find(
        (item) => item && item.id === seller.id,
      );

      return savedSeller ? { ...seller, ...savedSeller } : seller;
    }) as SellerDetails[];
    const customSellers = parsedSellers.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        !defaultSellerDetails.some((seller) => seller.id === item.id),
    ) as SellerDetails[];

    return [...mergedDefaultSellers, ...customSellers];
  } catch {
    return defaultSellerDetails;
  }
}

export function readStoredOrderNotificationStatus() {
  if (typeof window === "undefined") {
    return null;
  }

  const savedStatus = window.localStorage.getItem(orderNotificationStorageKey);

  if (!savedStatus) {
    return null;
  }

  try {
    return JSON.parse(savedStatus) as OrderNotificationStatus;
  } catch {
    return null;
  }
}

export function readStoredOrders() {
  if (typeof window === "undefined") {
    return [];
  }

  const savedOrders = window.localStorage.getItem(ordersStorageKey);

  if (!savedOrders) {
    return [];
  }

  try {
    const parsedOrders = JSON.parse(savedOrders);

    return Array.isArray(parsedOrders) ? (parsedOrders as CustomerOrder[]) : [];
  } catch {
    return [];
  }
}

export function writeStoredOrders(orders: CustomerOrder[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(ordersStorageKey, JSON.stringify(orders));
  window.dispatchEvent(new Event(ordersUpdatedEvent));
}

export function subscribeToStoredOrders(
  onOrdersUpdated: (orders: CustomerOrder[]) => void,
) {
  if (typeof window === "undefined") {
    return () => {};
  }

  function refreshOrders() {
    onOrdersUpdated(readStoredOrders());
  }

  function refreshOrdersFromStorage(event: StorageEvent) {
    if (event.key === ordersStorageKey) {
      refreshOrders();
    }
  }

  window.addEventListener(ordersUpdatedEvent, refreshOrders);
  window.addEventListener("storage", refreshOrdersFromStorage);

  return () => {
    window.removeEventListener(ordersUpdatedEvent, refreshOrders);
    window.removeEventListener("storage", refreshOrdersFromStorage);
  };
}

export function readStoredSellerProducts() {
  if (typeof window === "undefined") {
    return [];
  }

  const savedProducts = window.localStorage.getItem(sellerProductsStorageKey);

  if (!savedProducts) {
    return [];
  }

  try {
    const parsedProducts = JSON.parse(savedProducts);

    return Array.isArray(parsedProducts)
      ? (parsedProducts as SellerProduct[])
      : [];
  } catch {
    return [];
  }
}

export function readStorefrontItems(): StorefrontItem[] {
  const sellers = readStoredSellerDetails();
  const products = readStoredSellerProducts();
  const liveSellerProducts: StorefrontItem[] = products.flatMap((product) => {
    const seller = sellers.find((item) => item.id === product.sellerId);

    if (
      !seller?.isActive ||
      !seller.hasPaidSubscription ||
      product.available === false
    ) {
      return [];
    }

    const fulfillmentModes = [
      seller.pickupEnabled === false ? "" : `Pickup: ${seller.pickupArea}`,
      seller.deliveryEnabled ? "Delivery available" : "",
    ].filter(Boolean);
    const productVariants =
      product.subProducts?.filter((item) => item.available !== false) ?? [];

    if (productVariants.length === 0) {
      return [
        {
          id: product.id,
          name: product.name,
          sellerId: product.sellerId,
          seller: seller.name,
          price: product.price,
          description: product.description,
          photoUrl: product.photoUrl,
          color: "bg-[#d8f0e6]",
          source: "seller-product" as const,
          fulfillmentSummary: fulfillmentModes.join(" · "),
          pricingInfo: seller.pricingInfo,
        },
      ];
    }

    return productVariants.map((variant) => ({
      id: `${product.id}--${variant.id}`,
      name: variant.name,
      sellerId: product.sellerId,
      seller: seller.name,
      price: variant.price ?? product.price,
      description: variant.description || product.description,
      photoUrl: product.photoUrl,
      color: "bg-[#d8f0e6]",
      source: "seller-product" as const,
      parentProductName: product.name,
      fulfillmentSummary: fulfillmentModes.join(" · "),
      pricingInfo: seller.pricingInfo,
    }));
  });

  const featuredItems = featuredMeals.map((meal) => ({
    ...meal,
    photoUrl: "",
    source: "featured" as const,
  }));

  return [...liveSellerProducts, ...featuredItems];
}
