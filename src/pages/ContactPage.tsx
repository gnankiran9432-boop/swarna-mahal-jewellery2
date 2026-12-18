import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ContactPage() {
  const { authSession } = useStore();
  const [name, setName] = useState(authSession?.fullName || '');
  const [email, setEmail] = useState(authSession?.email || '');
  const [phone, setPhone] = useState(authSession?.mobile || '');
  const [salon, setSalon] = useState('Chennai – T. Nagar Flagship');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setMessage('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
          Private Bridal Concierge
        </p>
        <h1 className="mt-1.5 font-display text-4xl sm:text-5xl font-semibold text-[#241418]">
          Contact Swarna Mahal
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#66544E]">
          Book a private bridal viewing, request custom Vaddanam sizing, or reach our vault delivery team.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Flagship Boutiques */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#241418]">
              Chennai Flagship Salon
            </h2>
            <p className="text-sm text-[#66544E] flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#6A1222] shrink-0 mt-0.5" />
              <span>No. 42, North Usman Road, T. Nagar, Chennai 600017</span>
            </p>
            <p className="text-sm text-[#66544E] flex items-center gap-2.5 tabular-nums">
              <Phone className="w-4 h-4 text-[#6A1222] shrink-0" />
              <span>+91 44 2815 4900</span>
            </p>
            <p className="text-sm text-[#66544E] flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#6A1222] shrink-0" />
              <span>concierge@swarnamahal.in</span>
            </p>
            <p className="text-xs text-[#875F18] flex items-center gap-2.5">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Open Daily · 10:30 AM – 8:30 PM IST</span>
            </p>
          </div>

          <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-6 space-y-2">
            <h3 className="font-display text-xl font-semibold text-[#241418]">
              Bengaluru & Hyderabad Salons
            </h3>
            <p className="text-xs text-[#66544E] leading-relaxed">
              <strong className="text-[#241418]">Bengaluru:</strong> 11th Main Road, 4th Block Jayanagar · +91 80 4123 7700
            </p>
            <p className="text-xs text-[#66544E] leading-relaxed">
              <strong className="text-[#241418]">Hyderabad:</strong> Road No. 36, Jubilee Hills · +91 40 2355 8899
            </p>
          </div>
        </div>

        {/* Consultation Form */}
        <div className="lg:col-span-7 bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#2E5A36] mx-auto" />
              <h2 className="font-display text-3xl font-semibold text-[#241418]">
                Inquiry Received
              </h2>
              <p className="text-sm text-[#66544E] max-w-md mx-auto">
                Thank you, {name}. Our bridal jewellery specialist from {salon} will reach out shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-xs font-medium"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#241418]">
                Send a Bridal Consultation Request
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm tabular-nums text-[#241418] focus:border-[#6A1222] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-salon" className="block text-xs font-medium text-[#241418] mb-1.5">
                    Preferred Salon
                  </label>
                  <select
                    id="contact-salon"
                    value={salon}
                    onChange={(e) => setSalon(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
                  >
                    <option>Chennai – T. Nagar Flagship</option>
                    <option>Bengaluru – Jayanagar Salon</option>
                    <option>Hyderabad – Jubilee Hills Salon</option>
                    <option>Virtual Video Bridal Styling</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-msg" className="block text-xs font-medium text-[#241418] mb-1.5">
                  Message or Jewellery Inquiry
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your wedding date, preferred Haram or Bridal Set pieces, or custom sizing requests..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/30 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
