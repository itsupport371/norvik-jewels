'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Product } from '@/lib/mock-products';
import { useCart, getCartBreakdown, getItemBreakdown } from '@/lib/cart-context';
import { createClient } from '@/lib/supabase/client';
import { useLocale } from '@/lib/locale-context';

type SavedAddress = {
  id: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  landmark: string | null;
  city: string;
  pincode: string;
};

export default function CheckoutContent({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const isCartMode = searchParams.get('cart') === '1';

  const slug = searchParams.get('slug') ?? '';
  const metal = searchParams.get('metal') ?? '';
  const color = searchParams.get('color');
  const size = searchParams.get('size');
  const singlePrice = Number(searchParams.get('price') ?? 0);
  // Price Details breakdown for a "Buy Now" (single-item) purchase — passed
  // through from product-configurator.tsx so this page doesn't need to
  // re-run the pricing engine. Cart-mode gets the same breakdown from
  // getCartBreakdown(cart) further down instead.
  const singleGoldValue = Number(searchParams.get('goldValue') ?? 0);
  const singleDiamondCharge = Number(searchParams.get('diamondCharge') ?? 0);
  const singleMakingCharge = Number(searchParams.get('makingCharge') ?? 0);
  const singleGstAmount = Number(searchParams.get('gstAmount') ?? 0);

  const singleProduct = !isCartMode ? products.find((p) => p.slug === slug) : undefined;
  const { cart, totalPrice: cartTotal } = useCart();
  const { currency, formatPrice } = useLocale();

  const [email, setEmail] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  // Saved address book (signed-in shoppers only). `addingNewAddress` drives
  // whether the editable form is shown at all — false means a saved address
  // card is selected and its fields are already filled in above.
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [addingNewAddress, setAddingNewAddress] = useState(true);
  const [saveNewAddress, setSaveNewAddress] = useState(true);

  function applyAddress(addr: SavedAddress) {
    setSelectedAddressId(addr.id);
    setName(addr.full_name);
    setPhone(addr.phone);
    setAddress(addr.address_line1);
    setAddressLine2(addr.address_line2 ?? '');
    setLandmark(addr.landmark ?? '');
    setCity(addr.city);
    setPincode(addr.pincode);
    setAddingNewAddress(false);
  }

  function startNewAddress() {
    setSelectedAddressId(null);
    setName('');
    setPhone('');
    setAddress('');
    setAddressLine2('');
    setLandmark('');
    setCity('');
    setPincode('');
    setAddingNewAddress(true);
  }

  // If the shopper is already signed in, pull their email in and lock the
  // field — no point re-typing what we already know. Signed-out shoppers
  // just get an empty, editable field (guest checkout, no login required).
  // Signed-in shoppers also get their saved address book loaded and the
  // most recent one pre-selected, so they don't have to retype it.
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user?.email) {
        setEmail(user.email);
        setIsLoggedIn(true);

        const { data } = await supabase
          .from('addresses')
          .select('*')
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          setSavedAddresses(data as SavedAddress[]);
          applyAddress(data[0] as SavedAddress);
        }
      }
    });
  }, []);

  if (isCartMode && cart.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display text-[29px] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-[39px]">Your bag is empty</h1>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-ink px-6 py-3 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white sm:text-[14px]"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  if (!isCartMode && !singleProduct) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display text-[29px] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-[39px]">No item selected</h1>
        <p className="mt-3 text-[16px] leading-[1.6] text-muted">
          Please go back and choose a piece to check out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-ink px-6 py-3 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white sm:text-[14px]"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  const price = isCartMode ? cartTotal : singlePrice;
  const shipping = 0;
  const total = price + shipping;

  // Price Details — a short breakdown (Item Value / Making / GST), not the
  // full line-by-line table the product page's Specifications panel shows.
  const priceDetails = isCartMode
    ? getCartBreakdown(cart)
    : { itemValue: singleGoldValue + singleDiamondCharge, making: singleMakingCharge, gst: singleGstAmount };
  const isAddressComplete =
    /^\S+@\S+\.\S+$/.test(email.trim()) &&
    name.trim() !== '' &&
    phone.trim() !== '' &&
    address.trim() !== '' &&
    city.trim() !== '' &&
    pincode.trim() !== '';

  async function handlePayment() {
    if (!isAddressComplete) return;
    setPaying(true);
    setPayError(null);
    try {
      // Save the newly-typed address to the shopper's account (best-effort —
      // a save failure should never block the actual payment).
      if (isLoggedIn && addingNewAddress && saveNewAddress) {
        try {
          const supabase = createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            await supabase.from('addresses').insert({
              user_id: user.id,
              full_name: name.trim(),
              phone: phone.trim(),
              address_line1: address.trim(),
              address_line2: addressLine2.trim() || null,
              landmark: landmark.trim() || null,
              city: city.trim(),
              pincode: pincode.trim(),
            });
          }
        } catch {
          // Non-fatal — proceed to payment even if the address couldn't be saved.
        }
      }

      const items = isCartMode
        ? cart.map((c) => ({ name: c.name, price: c.price, quantity: c.quantity }))
        : [{ name: singleProduct!.name, price: total, quantity: 1 }];

      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, cartCheckout: isCartMode, email: email.trim() }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setPayError(data.error ?? 'Something went wrong. Please try again.');
        setPaying(false);
      }
    } catch {
      setPayError('Something went wrong. Please try again.');
      setPaying(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 lg:px-10 lg:py-14">
      <h1 className="font-display mb-8 text-[29px] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-[39px]">
        Checkout
      </h1>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
        {/* Left: address form */}
        <div>
          <h2 className="mb-4 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Delivery Address
          </h2>

          <div className="mb-4 border border-line p-5">
            <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={isLoggedIn}
              placeholder="you@example.com"
              className={`w-full border border-line px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm ${
                isLoggedIn ? 'bg-[#F1EEE8] text-muted' : 'bg-ivory'
              }`}
            />
            {!isLoggedIn && (
              <p className="mt-1.5 text-[15px] leading-[1.35] text-muted">
                Order confirmation and updates will be sent here.
              </p>
            )}
          </div>

          {/* Saved address book — signed-in shoppers with at least one saved
              address pick from here instead of retyping it every time. */}
          {isLoggedIn && savedAddresses.length > 0 && (
            <div className="mb-4 space-y-3">
              {savedAddresses.map((addr) => {
                const selected = selectedAddressId === addr.id && !addingNewAddress;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applyAddress(addr)}
                    className={`block w-full border p-4 text-left transition-colors ${
                      selected ? 'border-antiquegold bg-[#FBF7F0]' : 'border-line hover:border-warmstone'
                    }`}
                  >
                    <p className="text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">{addr.full_name}</p>
                    <p className="mt-1 text-[15px] leading-[1.5] text-muted">
                      {addr.address_line1}
                      {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                      {addr.landmark ? `, ${addr.landmark}` : ''}
                      <br />
                      {addr.city} — {addr.pincode}
                      <br />
                      {addr.phone}
                    </p>
                  </button>
                );
              })}

              {!addingNewAddress && (
                <button
                  type="button"
                  onClick={startNewAddress}
                  className="text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ink underline underline-offset-4 hover:text-antiquegold sm:text-[14px]"
                >
                  + Add a New Address
                </button>
              )}
            </div>
          )}

          {/* Editable address form — shown for guests, when there's no saved
              address yet, or after choosing "Add a New Address" above. */}
          {addingNewAddress && (
            <>
              <div className="space-y-4 border border-line p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                      Full Name
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                      Phone
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                    Address Line 1
                  </label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House no., street, area"
                    className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                    Address Line 2 <span className="normal-case text-muted/70">(Optional)</span>
                  </label>
                  <input
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder="Apartment, floor, building name"
                    className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                    Landmark <span className="normal-case text-muted/70">(Optional)</span>
                  </label>
                  <input
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Nearby landmark for easy delivery"
                    className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                      City
                    </label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                      Pincode
                    </label>
                    <input
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="400001"
                      className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              {isLoggedIn ? (
                <label className="mt-3 flex items-center gap-2 text-[15px] leading-[1.35] text-charcoal">
                  <input
                    type="checkbox"
                    checked={saveNewAddress}
                    onChange={(e) => setSaveNewAddress(e.target.checked)}
                    className="h-4 w-4 accent-antiquegold"
                  />
                  Save this address for future orders
                </label>
              ) : (
                <p className="mt-3 text-[15px] leading-[1.35] text-muted">
                  Sign in to save this address for next time.
                </p>
              )}
            </>
          )}
        </div>

        {/* Right: order summary */}
        <div>
          <h2 className="mb-4 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Order Summary
          </h2>
          <div className="border border-line p-5">
            {isCartMode ? (
              <div className="space-y-4">
                {cart.map((item) => {
                  // Each product's own breakdown, shown right under it —
                  // with multiple different products in the bag it should
                  // be clear which part of the total came from which item,
                  // matching the same per-item breakdown now on the bag page.
                  const { itemValue, making, gst } = getItemBreakdown(item);
                  return (
                    <div key={item.id} className="border-b border-line/60 pb-4 last:border-0 last:pb-0">
                      <div className="flex gap-3">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-white">
                          <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">{item.name}</p>
                          <p className="text-[15px] leading-[1.35] text-muted">Qty: {item.quantity}</p>
                        </div>
                        <p className="shrink-0 text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                      <div className="mt-2.5 grid grid-cols-3 gap-1 text-[10.5px] leading-[1.35] text-muted sm:gap-2 sm:pl-[76px] sm:text-[13px]">
                        <span className="truncate">
                          Item {formatPrice(itemValue * item.quantity)}
                        </span>
                        <span className="truncate">
                          Making {formatPrice(making * item.quantity)}
                        </span>
                        <span className="truncate">
                          GST {formatPrice(gst * item.quantity)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-white">
                  <Image src={singleProduct!.images[0]} alt={singleProduct!.name} fill className="object-cover" sizes="80px" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">{singleProduct!.name}</p>
                  <p className="mt-1 text-[15px] leading-[1.35] text-muted">{metal}</p>
                  {color && <p className="text-[15px] leading-[1.35] text-muted">Diamond Quality: {color}</p>}
                  {size && <p className="text-[15px] leading-[1.35] text-muted">Size: {size}</p>}
                </div>
                <p className="shrink-0 text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">
                  {formatPrice(price)}
                </p>
              </div>
            )}

            {/* Price Details — short breakdown so the shopper can see roughly
                how much of the price is gold+diamond value vs. making vs.
                GST, without the full per-line table from the product page's
                Specifications panel. */}
            <div className="mt-5 space-y-2 border-t border-line pt-4 text-[15px] leading-[1.35]">
              <div className="flex justify-between text-charcoal">
                <span>Item Value (Gold + Diamond)</span>
                <span>{formatPrice(priceDetails.itemValue)}</span>
              </div>
              <div className="flex justify-between text-charcoal">
                <span>Making Charges</span>
                <span>{formatPrice(priceDetails.making)}</span>
              </div>
              <div className="flex justify-between text-charcoal">
                <span>GST (3%)</span>
                <span>{formatPrice(priceDetails.gst)}</span>
              </div>
              <div className="flex justify-between text-charcoal">
                <span>Shipping</span>
                <span className="text-[#1F4D3D]">Free</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between border-t border-line pt-4 text-base font-semibold text-ink">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={paying || !isAddressComplete}
            className="mt-4 w-full bg-ink py-4 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:text-[14px]"
          >
            {paying ? 'Redirecting…' : 'Proceed to Payment'}
          </button>
          {/* Payment always runs in INR (see api/create-checkout-session) —
              a shopper browsing in another currency needs to know the actual
              charge won't be in the currency they've been looking at. */}
          {currency !== 'INR' && (
            <p className="mt-2 text-center text-[15px] leading-[1.35] text-muted">
              You&rsquo;ll be charged ₹{Math.round(total).toLocaleString('en-IN')} (INR) — the amount above is an approximate conversion.
            </p>
          )}
          {!isAddressComplete && !paying && (
            <p className="mt-2 text-center text-[15px] leading-[1.35] text-muted">
              Please fill in your delivery address to continue.
            </p>
          )}
          {payError && (
            <p className="mt-2 text-center text-[15px] leading-[1.35] text-red-700">{payError}</p>
          )}
          <p className="mt-2 text-center text-[15px] leading-[1.35] text-muted">
            Test mode — use card 4242 4242 4242 4242, any future date, any CVC.
          </p>
        </div>
      </div>
    </main>
  );
}
