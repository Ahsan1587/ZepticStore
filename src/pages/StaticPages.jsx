import { useState } from "react";
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Truck,
  ShieldCheck,
  RefreshCcw,
  Send,
  BadgeCheck,
} from "lucide-react";

const WHATSAPP_NUMBER = "923708673834";
const DISPLAY_NUMBER = "0370 8673834";

const PageShell = ({ title, subtitle, children }) => (
  <div className="bg-gray-50 py-10 px-4">
    <div className="container mx-auto max-w-5xl">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">
          {title}
        </h1>
        {subtitle && (
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
        <div className="w-16 h-1 bg-blue-600 rounded-full mx-auto mt-5" />
      </div>
      {children}
    </div>
  </div>
);

export const AboutUs = () => (
  <PageShell
    title="About ZepticStore"
    subtitle="Your online store for mobile accessories and gadgets in Pakistan, at honest prices."
  >
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10">
      <p className="text-gray-600 leading-relaxed mb-4">
        Welcome to ZepticStore. We sell earbuds, smart watches, headphones,
        power banks, chargers, cables and other everyday tech products that
        people actually use, at prices that make sense.
      </p>
      <p className="text-gray-600 leading-relaxed mb-4">
        We offer{" "}
        <span className="font-semibold text-gray-800">
          Cash on Delivery all over Pakistan
        </span>
        , so you pay only when your order reaches your doorstep. No advance
        payment, no risk.
      </p>
      <p className="text-gray-600 leading-relaxed">
        Every product is checked before dispatch. If you receive a damaged item,
        message us on WhatsApp and we will replace it.
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-5 mt-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
        <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Truck className="w-7 h-7 text-blue-600" />
        </div>
        <h3 className="font-bold text-gray-800 mb-2">Cash on Delivery</h3>
        <p className="text-sm text-gray-500 leading-relaxed">
          Pay at your doorstep, anywhere in Pakistan. Delivery usually takes 3
          to 5 working days.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
        <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <BadgeCheck className="w-7 h-7 text-blue-600" />
        </div>
        <h3 className="font-bold text-gray-800 mb-2">
          Checked Before Dispatch
        </h3>
        <p className="text-sm text-gray-500 leading-relaxed">
          Every item is tested and packed carefully before it leaves us, so you
          receive it in working condition.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
        <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <RefreshCcw className="w-7 h-7 text-blue-600" />
        </div>
        <h3 className="font-bold text-gray-800 mb-2">Easy Replacement</h3>
        <p className="text-sm text-gray-500 leading-relaxed">
          Received a damaged or faulty item? Tell us within 7 days and we will
          replace it.
        </p>
      </div>
    </div>

    <div className="bg-blue-600 rounded-2xl p-6 md:p-8 mt-6 text-center">
      <h3 className="text-white text-xl font-bold mb-2">
        Have a question before ordering?
      </h3>
      <p className="text-blue-100 text-sm mb-5">
        Message us on WhatsApp and we will reply as soon as possible.
      </p>
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-6 py-3 rounded-full hover:bg-blue-50 transition"
      >
        <MessageCircle className="w-5 h-5" />
        Chat on WhatsApp
      </a>
    </div>
  </PageShell>
);

export const Contact = () => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const sendOnWhatsApp = () => {
    const text = name.trim()
      ? `Assalam o Alaikum, my name is ${name.trim()}. ${message.trim()}`
      : message.trim();
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
    );
  };

  return (
    <PageShell
      title="Contact Us"
      subtitle="Have a question about a product or your order? Reach us through any of these, we are happy to help."
    >
      <div className="grid md:grid-cols-3 gap-5">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center hover:shadow-md hover:-translate-y-0.5 transition"
        >
          <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-7 h-7 text-green-600" />
          </div>
          <h3 className="font-bold text-gray-800 mb-1">WhatsApp</h3>
          <p className="text-gray-500 text-sm">{DISPLAY_NUMBER}</p>
          <p className="text-green-600 text-xs font-semibold mt-2">
            Tap to chat
          </p>
        </a>

        <a
          href={`tel:+${WHATSAPP_NUMBER}`}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center hover:shadow-md hover:-translate-y-0.5 transition"
        >
          <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="w-7 h-7 text-blue-600" />
          </div>
          <h3 className="font-bold text-gray-800 mb-1">Phone</h3>
          <p className="text-gray-500 text-sm">{DISPLAY_NUMBER}</p>
          <p className="text-blue-600 text-xs font-semibold mt-2">
            Tap to call
          </p>
        </a>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-7 h-7 text-blue-600" />
          </div>
          <h3 className="font-bold text-gray-800 mb-1">Address</h3>
          <p className="text-gray-500 text-sm">Karachi, Pakistan</p>
          <p className="text-gray-400 text-xs mt-2 flex items-center justify-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Mon to Sat, 10 AM to 10 PM
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mt-6">
        <h3 className="font-bold text-gray-800 text-lg mb-1">
          Send us a message
        </h3>
        <p className="text-sm text-gray-500 mb-5">
          Write your question below and it will open directly in WhatsApp.
        </p>

        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Your Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 mb-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Your Message
        </label>
        <textarea
          rows="4"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 mb-5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
        />

        <button
          onClick={sendOnWhatsApp}
          disabled={!message.trim()}
          className="inline-flex items-center gap-2 bg-green-600 text-white font-bold px-6 py-3 rounded-full hover:bg-green-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          Send on WhatsApp
        </button>
      </div>
    </PageShell>
  );
};

export const PrivacyPolicy = () => (
  <PageShell title="Privacy Policy">
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 text-gray-600 leading-relaxed">
      <p className="mb-4">
        At ZepticStore, your privacy is important to us. This page explains what
        information we collect and why.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">
        Information We Collect
      </h3>
      <p className="mb-4">
        When you place an order, we collect your name, phone number and delivery
        address. We only ask for information that is needed to deliver your
        order and contact you about it.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">
        How We Use Information
      </h3>
      <p className="mb-4">
        Your information is used only to process your order, arrange delivery,
        and communicate with you about your purchase. We do not sell or share
        your personal information with anyone for marketing.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">Contact</h3>
      <p>
        If you have any question about your information, message us on WhatsApp
        at {DISPLAY_NUMBER}.
      </p>
    </div>
  </PageShell>
);

export const TermsOfService = () => (
  <PageShell title="Terms of Service">
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 text-gray-600 leading-relaxed">
      <p className="mb-4">
        By using ZepticStore and placing an order, you agree to the terms below.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">Orders</h3>
      <p className="mb-4">
        All orders are confirmed by phone or WhatsApp before dispatch. Please
        make sure your phone number and address are correct, so your order
        reaches you without delay.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">Payment</h3>
      <p className="mb-4">
        We offer Cash on Delivery across Pakistan. You pay the product price
        plus delivery charges when your order arrives.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">
        Prices and Availability
      </h3>
      <p>
        Prices and stock can change without notice. If an item goes out of stock
        after you order, we will inform you before dispatch.
      </p>
    </div>
  </PageShell>
);

export const ReturnPolicy = () => (
  <PageShell title="Return & Replacement Policy">
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 text-gray-600 leading-relaxed">
      <p className="mb-4">
        We check every product before dispatch, but if something still goes
        wrong, we will make it right.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">
        Damaged or Faulty Item
      </h3>
      <p className="mb-4">
        If you receive a damaged or faulty item, inform us on WhatsApp at{" "}
        {DISPLAY_NUMBER} within 7 days of delivery, with a photo or video of the
        issue. We will arrange a replacement.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">
        Change of Mind
      </h3>
      <p className="mb-4">
        Items can be returned within 7 days only if they are unused and in their
        original packing. Delivery charges are not refundable in this case.
      </p>

      <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">Refunds</h3>
      <p>
        Since payment is Cash on Delivery, approved refunds are sent through
        bank transfer or mobile wallet after we receive and inspect the returned
        item.
      </p>
    </div>
  </PageShell>
);

export const FAQ = () => (
  <PageShell
    title="Frequently Asked Questions"
    subtitle="Quick answers to the questions customers ask us most."
  >
    <div className="space-y-4">
      {[
        {
          q: "How long does delivery take?",
          a: "Delivery usually takes 3 to 5 working days, depending on your city.",
        },
        {
          q: "What are the delivery charges?",
          a: "Delivery charges are Rs. 300, added at checkout. You can see the full total before placing your order.",
        },
        {
          q: "Do you offer Cash on Delivery?",
          a: "Yes. We offer Cash on Delivery across Pakistan, so you pay when your order reaches you.",
        },
        {
          q: "How can I track my order?",
          a: "Log in to your account and open the My Orders page to see the current status of your order.",
        },
        {
          q: "What if my item arrives damaged?",
          a: `Message us on WhatsApp at ${DISPLAY_NUMBER} within 7 days with a photo or video, and we will replace it.`,
        },
        {
          q: "How do I contact you before ordering?",
          a: `You can call or WhatsApp us at ${DISPLAY_NUMBER}, Monday to Saturday, 10 AM to 10 PM.`,
        },
      ].map((item, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
        >
          <h3 className="font-bold text-gray-800 mb-2 flex items-start gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            {item.q}
          </h3>
          <p className="text-gray-500 leading-relaxed pl-7">{item.a}</p>
        </div>
      ))}
    </div>
  </PageShell>
);
