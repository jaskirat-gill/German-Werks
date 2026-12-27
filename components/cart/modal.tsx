"use client";

import clsx from "clsx";
import { Dialog, Transition } from "@headlessui/react";
import { ShoppingCartIcon, XMarkIcon } from "@heroicons/react/24/outline";
import LoadingDots from "components/loading-dots";
import Price from "components/price";
import { findProvince, INTERNATIONAL, PROVINCES } from "lib/commerce/provinces";
import { DEFAULT_OPTION } from "lib/constants";
import { createUrl } from "lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Fragment, startTransition, useActionState, useEffect, useRef, useState } from "react";
import { createCartAndSetCookie, getDiscountPercent, redirectToCheckout } from "./actions";
import { useCart } from "./cart-context";
import { DeleteItemButton } from "./delete-item-button";
import { EditItemQuantityButton } from "./edit-item-quantity-button";
import OpenCart from "./open-cart";

type MerchandiseSearchParams = {
  [key: string]: string;
};

export default function CartModal({ affiliateCode = "" }: { affiliateCode?: string }) {
  const { cart, updateCartItem } = useCart();
  const [checkoutError, checkoutAction, checkoutPending] = useActionState(
    redirectToCheckout,
    null,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [provinceCode, setProvinceCode] = useState("");
  const province = findProvince(provinceCode);
  const subtotal = Number(cart?.cost.totalAmount.amount ?? 0);
  const [code, setCode] = useState(affiliateCode);
  const [discountPercent, setDiscountPercent] = useState<number | null>(null);
  const [codeStatus, setCodeStatus] = useState<"idle" | "checking" | "invalid" | "failed">("idle");
  const codeRef = useRef(affiliateCode);
  const discount = Math.round(subtotal * (discountPercent ?? 0)) / 100;
  const tax = province ? Math.round((subtotal - discount) * province.percentage) / 100 : 0;
  const quantityRef = useRef(cart?.totalQuantity);
  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const changeCode = (value: string) => {
    codeRef.current = value;
    setCode(value);
    setDiscountPercent(null);
    setCodeStatus("idle");
  };

  const applyCode = async () => {
    const value = codeRef.current;
    if (!value.trim()) return;
    setCodeStatus("checking");
    try {
      const percent = await getDiscountPercent(value);
      if (codeRef.current !== value) return;
      setDiscountPercent(percent);
      setCodeStatus(percent === null ? "invalid" : "idle");
    } catch {
      if (codeRef.current === value) setCodeStatus("failed");
    }
  };

  useEffect(() => {
    if (isOpen && affiliateCode && codeRef.current === affiliateCode) applyCode();
  }, [isOpen, affiliateCode]);

  useEffect(() => {
    if (!cart) {
      createCartAndSetCookie();
    }
  }, [cart]);

  useEffect(() => {
    if (
      cart?.totalQuantity &&
      cart?.totalQuantity !== quantityRef.current &&
      cart?.totalQuantity > 0
    ) {
      if (!isOpen) {
        setIsOpen(true);
      }
      quantityRef.current = cart?.totalQuantity;
    }
  }, [isOpen, cart?.totalQuantity, quantityRef]);

  return (
    <>
      <button aria-label="Open cart" onClick={openCart}>
        <OpenCart quantity={cart?.totalQuantity} />
      </button>
      <Transition show={isOpen}>
        <Dialog onClose={closeCart} className="relative z-50">
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="opacity-0 backdrop-blur-none"
            enterTo="opacity-100 backdrop-blur-[.5px]"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="opacity-100 backdrop-blur-[.5px]"
            leaveTo="opacity-0 backdrop-blur-none"
          >
            <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          </Transition.Child>
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <Dialog.Panel className="fixed bottom-0 right-0 top-0 flex h-full w-full flex-col border-l border-gw-charcoal bg-gw-black/80 p-6 text-gw-text backdrop-blur-xl md:w-[390px]">
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold">My Cart</p>
                <button aria-label="Close cart" onClick={closeCart}>
                  <CloseCart />
                </button>
              </div>

              {!cart || cart.lines.length === 0 ? (
                <div className="mt-20 flex w-full flex-col items-center justify-center overflow-hidden">
                  <ShoppingCartIcon className="h-16" />
                  <p className="mt-6 text-center text-2xl font-bold">
                    Your cart is empty.
                  </p>
                </div>
              ) : (
                <div className="flex h-full flex-col justify-between overflow-hidden p-1">
                  <ul className="grow overflow-auto py-4">
                    {cart.lines
                      .sort((a, b) =>
                        a.merchandise.product.title.localeCompare(
                          b.merchandise.product.title,
                        ),
                      )
                      .map((item, i) => {
                        const merchandiseSearchParams =
                          {} as MerchandiseSearchParams;

                        item.merchandise.selectedOptions.forEach(
                          ({ name, value }) => {
                            if (value !== DEFAULT_OPTION) {
                              merchandiseSearchParams[name.toLowerCase()] =
                                value;
                            }
                          },
                        );

                        const merchandiseUrl = createUrl(
                          `/product/${item.merchandise.product.handle}`,
                          new URLSearchParams(merchandiseSearchParams),
                        );

                        return (
                          <li
                            key={i}
                            className="flex w-full flex-col border-b border-gw-charcoal"
                          >
                            <div className="relative flex w-full flex-row justify-between px-1 py-4">
                              <div className="absolute z-40 -ml-1 -mt-2">
                                <DeleteItemButton
                                  item={item}
                                  optimisticUpdate={updateCartItem}
                                />
                              </div>
                              <div className="flex flex-row">
                                <div className="relative h-16 w-16 overflow-hidden rounded-md border border-gw-charcoal bg-gw-dark">
                                  {item.merchandise.product.featuredImage
                                    .url ? (
                                    <Image
                                      className="h-full w-full object-cover"
                                      width={64}
                                      height={64}
                                      alt={
                                        item.merchandise.product.featuredImage
                                          .altText ||
                                        item.merchandise.product.title
                                      }
                                      src={
                                        item.merchandise.product.featuredImage
                                          .url
                                      }
                                    />
                                  ) : null}
                                </div>
                                <Link
                                  href={merchandiseUrl}
                                  onClick={closeCart}
                                  className="z-30 ml-2 flex flex-row space-x-4"
                                >
                                  <div className="flex flex-1 flex-col text-base">
                                    <span className="leading-tight">
                                      {item.merchandise.product.title}
                                    </span>
                                    {item.merchandise.title !==
                                    DEFAULT_OPTION ? (
                                      <p className="text-sm text-gw-muted">
                                        {item.merchandise.title}
                                      </p>
                                    ) : null}
                                  </div>
                                </Link>
                              </div>
                              <div className="flex h-16 flex-col justify-between">
                                <Price
                                  className="flex justify-end space-y-2 text-right text-sm"
                                  amount={item.cost.totalAmount.amount}
                                  currencyCode={
                                    item.cost.totalAmount.currencyCode
                                  }
                                />
                                <div className="ml-auto flex h-9 flex-row items-center rounded-full border border-gw-charcoal">
                                  <EditItemQuantityButton
                                    item={item}
                                    type="minus"
                                    optimisticUpdate={updateCartItem}
                                  />
                                  <p className="w-6 text-center">
                                    <span className="w-full text-sm">
                                      {item.quantity}
                                    </span>
                                  </p>
                                  <EditItemQuantityButton
                                    item={item}
                                    type="plus"
                                    optimisticUpdate={updateCartItem}
                                  />
                                </div>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                  </ul>
                  <div className="py-4 text-sm text-gw-muted">
                    {discount ? (
                      <div className="mb-3 flex items-center justify-between border-b border-gw-charcoal pb-1">
                        <p>Discount · {discountPercent}% off</p>
                        <Price
                          className="text-right text-base text-gw-text"
                          amount={(-discount).toFixed(2)}
                          currencyCode={cart.cost.totalAmount.currencyCode}
                        />
                      </div>
                    ) : null}
                    <div className="mb-3 flex items-center justify-between border-b border-gw-charcoal pb-1">
                      <p>
                        Taxes
                        {province
                          ? province.percentage ? ` · ${province.displayName} ${province.percentage}%` : ` · ${province.displayName}`
                          : ""}
                      </p>
                      {province ? (
                        <Price
                          className="text-right text-base text-gw-text"
                          amount={tax.toFixed(2)}
                          currencyCode={cart.cost.totalAmount.currencyCode}
                        />
                      ) : (
                        <p className="text-right">Select where you are shipping</p>
                      )}
                    </div>
                    <div className="mb-3 flex items-center justify-between border-b border-gw-charcoal pb-1 pt-1">
                      <p>Shipping</p>
                      <p className="text-right">Free worldwide</p>
                    </div>
                    <div className="mb-3 flex items-center justify-between border-b border-gw-charcoal pb-1 pt-1">
                      <p>Total</p>
                      <Price
                        className="text-right text-base text-gw-text"
                        amount={(subtotal - discount + tax).toFixed(2)}
                        currencyCode={cart.cost.totalAmount.currencyCode}
                      />
                    </div>
                  </div>
                  {/* Submitted by hand: React resets a form after its action, which would switch the
                      province back while the totals still show the chosen one. */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const data = new FormData(e.currentTarget);
                      startTransition(() => checkoutAction(data));
                    }}
                  >
                    <label className="mb-3 block text-sm text-gw-muted">
                      <span className="mb-1 block">Shipping to</span>
                      <select
                        name="province"
                        required
                        value={provinceCode}
                        onChange={(e) => setProvinceCode(e.target.value)}
                        className="w-full rounded-md border border-gw-charcoal bg-transparent p-2.5 text-gw-text"
                      >
                        <option value="" disabled>
                          Select province or outside Canada
                        </option>
                        {PROVINCES.map((p) => (
                          <option key={p.code} value={p.code} className="bg-black">
                            {p.name}
                          </option>
                        ))}
                        <option value={INTERNATIONAL.code} className="bg-black">
                          {INTERNATIONAL.name}
                        </option>
                      </select>
                      {provinceCode === INTERNATIONAL.code ? (
                        <span className="mt-1 block text-xs">
                          Your country may charge import duty and taxes on delivery. These are not included.
                        </span>
                      ) : null}
                    </label>
                    <div className="mb-3 text-sm text-gw-muted">
                      <label htmlFor="discount-code" className="mb-1 block">Discount code (optional)</label>
                      <div className="flex gap-2">
                        <input
                          id="discount-code"
                          name="code"
                          value={code}
                          onChange={(e) => changeCode(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key !== "Enter") return;
                            e.preventDefault();
                            applyCode();
                          }}
                          autoComplete="off"
                          autoCapitalize="characters"
                          maxLength={30}
                          className="w-full min-w-0 rounded-md border border-gw-charcoal bg-transparent p-2.5 uppercase text-gw-text"
                        />
                        <button
                          type="button"
                          onClick={applyCode}
                          disabled={!code.trim() || codeStatus === "checking"}
                          className="rounded-md border border-gw-charcoal px-4 text-gw-text disabled:opacity-50"
                        >
                          {codeStatus === "checking" ? "Checking" : "Apply"}
                        </button>
                      </div>
                      <p role="status" className="mt-1 text-xs">
                        {codeStatus === "invalid" ? (
                          <span className="text-red-400">That code is not valid.</span>
                        ) : codeStatus === "failed" ? (
                          <span className="text-red-400">We could not check that code. Please try again.</span>
                        ) : discountPercent !== null ? (
                          <span className="text-gw-text">Code applied{discountPercent ? `: ${discountPercent}% off` : ""}.</span>
                        ) : null}
                      </p>
                    </div>
                    <p className="mb-3 text-xs text-gw-muted">
                      Made to order, usually delivered in 2 to 4 weeks. All sales final. Warranty against manufacturer defects.{" "}
                      <a href="/shipping-returns" className="underline">Read the policy</a>
                    </p>
                    <CheckoutButton pending={checkoutPending} />
                    {checkoutError ? (
                      <p className="mt-2 text-center text-sm text-red-400">
                        {checkoutError}
                      </p>
                    ) : null}
                  </form>
                </div>
              )}
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
}

function CloseCart({ className }: { className?: string }) {
  return (
    <div className="relative flex h-11 w-11 items-center justify-center rounded-md border border-gw-charcoal text-gw-text transition-colors">
      <XMarkIcon
        className={clsx(
          "h-6 transition-all ease-in-out hover:scale-110",
          className,
        )}
      />
    </div>
  );
}

function CheckoutButton({ pending }: { pending: boolean }) {
  return (
    <button
      className="block w-full rounded-full bg-gw-accent p-3 text-center text-sm font-medium text-white opacity-90 hover:opacity-100"
      type="submit"
      disabled={pending}
    >
      {pending ? <LoadingDots className="bg-white" /> : "Proceed to Checkout"}
    </button>
  );
}
