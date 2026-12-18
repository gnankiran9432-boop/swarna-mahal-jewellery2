import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, MapPin, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DeliveryAddress, PageRoute } from '../types/store';

interface AddressPageProps {
  onNavigate: (page: PageRoute) => void;
}

const SOUTH_INDIAN_AND_NATIONAL_STATES = [
  'Tamil Nadu',
  'Karnataka',
  'Telangana',
  'Andhra Pradesh',
  'Kerala',
  'Puducherry',
  'Maharashtra',
  'Delhi NCR',
  'Gujarat',
  'West Bengal',
];

export function AddressPage({ onNavigate }: AddressPageProps) {
  const {
    authSession,
    addresses,
    selectedAddressId,
    saveAddress,
    selectAddress,
    deleteAddress,
    cartDetailedItems,
  } = useStore();

  const [showNewForm, setShowNewForm] = useState(addresses.length === 0);
  const [fullName, setFullName] = useState(authSession?.fullName || '');
  const [mobile, setMobile] = useState(
    authSession?.mobile ? authSession.mobile.replace('+91 ', '') : ''
  );
  const [alternateMobile, setAlternateMobile] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Tamil Nadu');
  const [pincode, setPincode] = useState('');
  const [addressType, setAddressType] = useState<DeliveryAddress['addressType']>('Home');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanedMobile = mobile.replace(/\D/g, '');
    const cleanedPin = pincode.replace(/\D/g, '');

    if (fullName.trim().length < 2) {
      setFormError('Please enter the recipient full name.');
      return;
    }
    if (cleanedMobile.length !== 10) {
      setFormError('Please enter a valid 10-digit recipient mobile number.');
      return;
    }
    if (streetAddress.trim().length < 6) {
      setFormError('Please enter your complete house, street, or flat address.');
      return;
    }
    if (city.trim().length < 2) {
      setFormError('Please enter your city or town.');
      return;
    }
    if (cleanedPin.length !== 6) {
      setFormError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    saveAddress({
      fullName: fullName.trim(),
      mobile: `+91 ${cleanedMobile}`,
      alternateMobile: alternateMobile.trim() ? `+91 ${alternateMobile.replace(/\D/g, '')}` : undefined,
      streetAddress: streetAddress.trim(),
      landmark: landmark.trim() || undefined,
      city: city.trim(),
      state,
      pincode: cleanedPin,
      addressType,
    });

    setShowNewForm(false);
    setStreetAddress('');
    setLandmark('');
    setCity('');
    setPincode('');

    if (cartDetailedItems.length > 0) {
      onNavigate(PageRoute.Checkout);
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.Cart)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6A1222] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shopping Bag</span>
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
            Delivery Address
          </h1>
          <p className="mt-1 text-sm text-[#66544E]">
            Provide the insured vault delivery destination for your bridal jewellery order.
          </p>
        </div>

        {addresses.length > 0 && !showNewForm && (
          <button
            type="button"
            onClick={() => setShowNewForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#6A1222] text-[#6A1222] text-xs font-medium hover:bg-[#6A1222] hover:text-[#FAF6EE] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Address</span>
          </button>
        )}
      </div>

      {/* Saved Addresses */}
      {addresses.length > 0 && (
        <div className="space-y-4 mb-8">
          <h2 className="text-sm font-semibold text-[#241418]">Saved Delivery Addresses</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {addresses.map((addr) => {
              const isSelected = (selectedAddressId || addresses[0]?.id) === addr.id;
              return (
                <div
                  key={addr.id}
                  onClick={() => selectAddress(addr.id)}
                  className={`cursor-pointer rounded-xl p-5 border transition-colors ${
                    isSelected
                      ? 'bg-[#FFFDF8] border-[#6A1222] shadow-[0_6px_20px_rgba(106,18,34,0.08)]'
                      : 'bg-[#FFFDF8] border-[#B8862D]/25 hover:border-[#6A1222]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#6A1222] shrink-0" />
                      <span className="font-semibold text-sm text-[#241418]">{addr.fullName}</span>
                      <span className="text-xs text-[#875F18]">· {addr.addressType}</span>
                    </div>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A1222]">
                        <Check className="w-3.5 h-3.5" />
                        Selected
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-sm text-[#66544E] leading-relaxed">
                    {addr.streetAddress}
                    {addr.landmark ? `, ${addr.landmark}` : ''}
                    <br />
                    {addr.city}, {addr.state} – <span className="tabular-nums font-medium">{addr.pincode}</span>
                  </p>

                  <div className="mt-3 pt-3 border-t border-[#B8862D]/15 flex items-center justify-between text-xs text-[#66544E]">
                    <span className="tabular-nums">{addr.mobile}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteAddress(addr.id);
                      }}
                      className="inline-flex items-center gap-1 text-[#66544E] hover:text-[#8B1A2B]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {!showNewForm && (
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate(PageRoute.Checkout)}
                disabled={cartDetailedItems.length === 0}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors disabled:opacity-50"
              >
                <span>
                  {cartDetailedItems.length > 0
                    ? 'Continue to Checkout & GST Summary'
                    : 'Address Saved (Add Items to Bag to Checkout)'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* New Address Form */}
      {showNewForm && (
        <form
          onSubmit={handleSaveAddress}
          className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#241418]">
              Enter Delivery Address Details
            </h2>
            {addresses.length > 0 && (
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="text-xs font-medium text-[#66544E] hover:text-[#241418]"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addr-name" className="block text-xs font-medium text-[#241418] mb-1.5">
                Recipient Full Name
              </label>
              <input
                id="addr-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name for hand-delivery verification"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="addr-mobile" className="block text-xs font-medium text-[#241418] mb-1.5">
                Delivery Contact Mobile (+91)
              </label>
              <input
                id="addr-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm tabular-nums text-[#241418] focus:border-[#6A1222] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="addr-street" className="block text-xs font-medium text-[#241418] mb-1.5">
              Flat / House No., Building, Street & Locality
            </label>
            <textarea
              id="addr-street"
              rows={2}
              required
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
              placeholder="e.g., 18/4 Luz Church Road, Mylapore"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addr-landmark" className="block text-xs font-medium text-[#241418] mb-1.5">
                Landmark (Optional)
              </label>
              <input
                id="addr-landmark"
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near Kapaleeshwarar Temple"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="addr-alt" className="block text-xs font-medium text-[#241418] mb-1.5">
                Alternate Phone (Optional)
              </label>
              <input
                id="addr-alt"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={alternateMobile}
                onChange={(e) => setAlternateMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Family member mobile"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm tabular-nums text-[#241418] focus:border-[#6A1222] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="addr-city" className="block text-xs font-medium text-[#241418] mb-1.5">
                City / Town
              </label>
              <input
                id="addr-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Chennai"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="addr-state" className="block text-xs font-medium text-[#241418] mb-1.5">
                State
              </label>
              <select
                id="addr-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
              >
                {SOUTH_INDIAN_AND_NATIONAL_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="addr-pin" className="block text-xs font-medium text-[#241418] mb-1.5">
                6-Digit PIN Code
              </label>
              <input
                id="addr-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="600004"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm tabular-nums text-[#241418] focus:border-[#6A1222] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#241418] mb-2">Address Type</p>
            <div className="flex flex-wrap gap-2">
              {(['Home', 'Bridal Venue', 'Boutique Pickup'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAddressType(type)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    addressType === type
                      ? 'bg-[#6A1222] text-[#FAF6EE] border-[#6A1222]'
                      : 'bg-[#FAF6EE] text-[#241418] border-[#B8862D]/30 hover:border-[#6A1222]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#8B1A2B] bg-[#8B1A2B]/8 border border-[#8B1A2B]/20 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3.5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors flex items-center justify-center gap-2"
          >
            <span>
              {cartDetailedItems.length > 0
                ? 'Save Address & Continue to Checkout'
                : 'Save Delivery Address'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );
}
