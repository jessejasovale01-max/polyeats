"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  activeSellerStorageKey,
  readStoredSellerDetails,
  readStoredSellerProducts,
  sellerProductsStorageKey,
  type SellerProduct,
} from "@/lib/menu";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>(
    readStoredSellerProducts,
  );
  const [activeSellerId] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return window.localStorage.getItem(activeSellerStorageKey) ?? "";
  });
  const sellers = readStoredSellerDetails();
  const activeSeller = sellers.find((seller) => seller.id === activeSellerId);
  const sellerIsLive = Boolean(
    activeSeller?.isActive && activeSeller.hasPaidSubscription,
  );
  const sellerProducts = products.filter(
    (product) => product.sellerId === activeSellerId,
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [subProductName, setSubProductName] = useState("");
  const [subProductDescription, setSubProductDescription] = useState("");
  const [subProductPrice, setSubProductPrice] = useState("");
  const [subProducts, setSubProducts] = useState<
    NonNullable<SellerProduct["subProducts"]>
  >([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    window.localStorage.setItem(
      sellerProductsStorageKey,
      JSON.stringify(products),
    );
  }, [products]);

  function addProduct() {
    if (!activeSeller) {
      setMessage("Create a seller account before adding products.");
      return;
    }

    if (!name.trim() || !description.trim() || !price.trim()) {
      setMessage("Add product name, description, and price.");
      return;
    }

    const product: SellerProduct = {
      id: `product-${Date.now()}`,
      sellerId: activeSeller.id,
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      photoUrl: photoPreview || photoUrl.trim(),
      category: category.trim(),
      prepTime: prepTime.trim(),
      available: isAvailable,
      subProducts,
    };

    setProducts((currentProducts) => [product, ...currentProducts]);
    setName("");
    setDescription("");
    setPrice("");
    setCategory("");
    setPrepTime("");
    setPhotoUrl("");
    setPhotoPreview("");
    setIsAvailable(true);
    setSubProducts([]);
    setMessage("Product added to your seller catalogue.");
  }

  function addSubProduct() {
    if (!subProductName.trim()) {
      setMessage("Add a sub product name first.");
      return;
    }

    setSubProducts((currentSubProducts) => [
      ...currentSubProducts,
      {
        id: `sub-${Date.now()}`,
        name: subProductName.trim(),
        description: subProductDescription.trim(),
        price: subProductPrice.trim() ? Number(subProductPrice) : undefined,
        available: true,
      },
    ]);
    setSubProductName("");
    setSubProductDescription("");
    setSubProductPrice("");
    setMessage("Sub product added to this product draft.");
  }

  function uploadPhoto(file: File | undefined) {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setMessage("Choose an image file for the product photo.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhotoPreview(String(reader.result));
      setPhotoUrl("");
      setMessage("Photo ready to save with this product.");
    };
    reader.readAsDataURL(file);
  }

  function removeProduct(productId: string) {
    setProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== productId),
    );
  }

  function toggleAvailability(productId: string) {
    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === productId
          ? { ...product, available: product.available === false }
          : product,
      ),
    );
  }

  function toggleSubProductAvailability(productId: string, subProductId: string) {
    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === productId
          ? {
              ...product,
              subProducts: product.subProducts?.map((subProduct) =>
                subProduct.id === subProductId
                  ? {
                      ...subProduct,
                      available: subProduct.available === false,
                    }
                  : subProduct,
              ),
            }
          : product,
      ),
    );
  }

  function removeSubProductDraft(subProductId: string) {
    setSubProducts((currentSubProducts) =>
      currentSubProducts.filter((subProduct) => subProduct.id !== subProductId),
    );
  }

  return (
    <main className="min-h-screen bg-[#fff8ed] text-[#2f2318]">
      <header className="border-b border-[#2f2318]/10 bg-white/80 px-5 py-5 shadow-sm backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/seller" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-[#0f6b63] text-lg font-black text-white">
              P
            </span>
            <span className="text-xl font-black">Seller Products</span>
          </Link>
          <Link
            href="/seller"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#2f2318]/15 bg-white px-5 text-sm font-black text-[#2f2318] transition hover:border-[#0f6b63]/30 hover:text-[#0f6b63]"
          >
            Back to seller portal
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-14">
        <aside className="h-fit rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10 lg:sticky lg:top-6">
          <p className="text-sm font-black uppercase text-[#c44f22]">
            Product catalogue
          </p>
          <h1 className="mt-3 text-4xl font-black">
            Add products and photos.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#6d5b47]">
            {activeSeller
              ? `Adding products for ${activeSeller.name}.`
              : "Create a seller account first, then come back to add products."}
          </p>
          {activeSeller && !sellerIsLive ? (
            <p className="mt-4 rounded-lg bg-[#fff8ed] p-3 text-sm font-black text-[#c44f22]">
              Your seller profile is pending admin activation. Products can be
              drafted now, but your profile is not live yet.
            </p>
          ) : null}

          <div className="mt-6 grid gap-4">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Product name"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Description"
              className="min-h-28 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 py-3 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <input
              type="number"
              min="0"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="Price"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Category, e.g. Plate, Dessert"
                className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
              />
              <input
                value={prepTime}
                onChange={(event) => setPrepTime(event.target.value)}
                placeholder="Prep time, e.g. 25 min"
                className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
              />
            </div>
            <input
              value={photoUrl}
              onChange={(event) => setPhotoUrl(event.target.value)}
              placeholder="Photo URL, or upload below"
              className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40 focus:bg-white"
            />
            <label className="flex min-h-12 items-center justify-between gap-4 rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] px-4">
              <span className="text-sm font-black text-[#2f2318]">
                Show this product on the storefront when approved
              </span>
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(event) => setIsAvailable(event.target.checked)}
                className="h-5 w-5 accent-[#0f6b63]"
              />
            </label>
            <label
              htmlFor="product-photo"
              className="block rounded-lg border border-dashed border-[#2f2318]/20 bg-[#fff8ed] p-4"
            >
              <span className="block text-sm font-black text-[#6d5b47]">
                Upload product photo
              </span>
              <input
                id="product-photo"
                type="file"
                accept="image/*"
                onChange={(event) => uploadPhoto(event.target.files?.[0])}
                className="mt-3 block w-full text-sm font-bold text-[#6d5b47] file:mr-4 file:min-h-10 file:rounded-full file:border-0 file:bg-[#0f6b63] file:px-4 file:text-sm file:font-black file:text-white"
              />
            </label>
            {photoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoPreview}
                alt="Product preview"
                className="h-40 rounded-lg object-cover"
              />
            ) : null}

            <div className="rounded-lg border border-[#2f2318]/10 bg-[#fff8ed] p-4">
              <p className="text-sm font-black uppercase text-[#c44f22]">
                Sub products
              </p>
              <p className="mt-1 text-sm font-bold leading-6 text-[#6d5b47]">
                Add choices under this product, like Chili Chicken, Honey
                Chicken, or Lemon Herb Chicken.
              </p>
              <div className="mt-4 grid gap-3">
                <input
                  value={subProductName}
                  onChange={(event) => setSubProductName(event.target.value)}
                  placeholder="Sub product name"
                  className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-white px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                />
                <textarea
                  value={subProductDescription}
                  onChange={(event) =>
                    setSubProductDescription(event.target.value)
                  }
                  placeholder="Sub product description"
                  className="min-h-24 rounded-lg border border-[#2f2318]/10 bg-white px-4 py-3 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                />
                <input
                  type="number"
                  min="0"
                  value={subProductPrice}
                  onChange={(event) => setSubProductPrice(event.target.value)}
                  placeholder="Sub product price, blank uses main price"
                  className="min-h-12 rounded-lg border border-[#2f2318]/10 bg-white px-4 text-base font-bold outline-none transition focus:border-[#0f6b63]/40"
                />
                <button
                  type="button"
                  onClick={addSubProduct}
                  className="min-h-11 rounded-full bg-[#0f6b63] px-5 text-sm font-black text-white transition hover:bg-[#0b5b55]"
                >
                  Add sub product
                </button>
              </div>

              {subProducts.length > 0 ? (
                <div className="mt-4 grid gap-2">
                  {subProducts.map((subProduct) => (
                    <div
                      key={subProduct.id}
                      className="rounded-lg bg-white p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-black">{subProduct.name}</p>
                          <p className="mt-1 text-sm font-bold text-[#6d5b47]">
                            {subProduct.description || "No description added"}
                          </p>
                        </div>
                        <p className="text-sm font-black text-[#a25522]">
                          {subProduct.price ? `$${subProduct.price}` : "Main"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSubProductDraft(subProduct.id)}
                        className="mt-3 min-h-9 rounded-full bg-[#fff8ed] px-3 text-xs font-black text-[#c44f22] transition hover:bg-[#ffe2d2]"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={addProduct}
            className="mt-5 min-h-12 w-full rounded-full bg-[#ef6f3e] px-6 text-sm font-black text-white shadow-lg shadow-[#ef6f3e]/25 transition hover:bg-[#d95d2e]"
          >
            Add product
          </button>

          {message ? (
            <p className="mt-4 rounded-lg bg-[#fff8ed] p-3 text-sm font-bold text-[#6d5b47]">
              {message}
            </p>
          ) : null}
        </aside>

        <section className="rounded-lg border border-[#2f2318]/10 bg-white p-5 shadow-xl shadow-[#a86d35]/10">
          <div>
            <p className="text-sm font-black uppercase text-[#c44f22]">
              Your products
            </p>
            <h2 className="mt-2 text-4xl font-black">
              {sellerProducts.length} item{sellerProducts.length === 1 ? "" : "s"}
            </h2>
            <p className="mt-2 text-sm font-bold text-[#6d5b47]">
              {
                sellerProducts.filter((product) => product.available !== false)
                  .length
              }{" "}
              available on your menu
            </p>
          </div>

          {sellerProducts.length > 0 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {sellerProducts.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-lg border border-[#2f2318]/10 bg-[#fff8ed]"
                >
                  {product.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.photoUrl}
                      alt={product.name}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-48 place-items-center bg-[#d8f0e6] text-sm font-black text-[#0f6b63]">
                      No photo added
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-black">{product.name}</h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-[#0f6b63]">
                            {product.available === false
                              ? "Paused"
                              : "Available"}
                          </span>
                          {product.category ? (
                            <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-[#6d5b47]">
                              {product.category}
                            </span>
                          ) : null}
                          {product.prepTime ? (
                            <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-[#6d5b47]">
                              {product.prepTime}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-2 text-sm font-bold leading-6 text-[#6d5b47]">
                          {product.description}
                        </p>
                        {product.subProducts &&
                        product.subProducts.length > 0 ? (
                          <div className="mt-4 rounded-lg bg-white p-3">
                            <p className="text-xs font-black uppercase text-[#c44f22]">
                              Sub products
                            </p>
                            <div className="mt-3 grid gap-2">
                              {product.subProducts.map((subProduct) => (
                                <div
                                  key={subProduct.id}
                                  className="rounded-lg bg-[#fff8ed] p-3"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <p className="font-black">
                                        {subProduct.name}
                                      </p>
                                      <p className="mt-1 text-xs font-bold leading-5 text-[#6d5b47]">
                                        {subProduct.description ||
                                          "No description added"}
                                      </p>
                                    </div>
                                    <p className="text-xs font-black text-[#a25522]">
                                      {subProduct.price
                                        ? `$${subProduct.price}`
                                        : "Main price"}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleSubProductAvailability(
                                        product.id,
                                        subProduct.id,
                                      )
                                    }
                                    className="mt-2 min-h-8 rounded-full bg-white px-3 text-xs font-black text-[#0f6b63] transition hover:bg-[#d8f0e6]"
                                  >
                                    {subProduct.available === false
                                      ? "Make available"
                                      : "Pause"}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                      <p className="rounded-full bg-white px-3 py-1 text-sm font-black text-[#a25522]">
                        ${product.price}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleAvailability(product.id)}
                        className="min-h-10 rounded-full bg-white px-4 text-sm font-black text-[#0f6b63] transition hover:bg-[#d8f0e6]"
                      >
                        {product.available === false
                          ? "Make available"
                          : "Pause"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProduct(product.id)}
                        className="min-h-10 rounded-full bg-white px-4 text-sm font-black text-[#c44f22] transition hover:bg-[#ffe2d2]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-[#fff8ed] p-4 text-sm font-bold text-[#6d5b47]">
              No products yet. Add your first product and photo.
            </p>
          )}
        </section>
      </section>
    </main>
  );
}
