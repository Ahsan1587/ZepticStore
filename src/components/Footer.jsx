import {
  Package,
  Phone,
  MapPin,
  MessageCircle,
  Banknote,
  Truck,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  const linkClass =
    "flex items-center gap-1 hover:text-white hover:translate-x-1 transition-all";

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-blue-950 to-purple-950 text-gray-300 pt-14 pb-8 mt-auto">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10 border-b border-white/10 pb-10">
          <div>
            <Link
              to="/"
              className="flex items-center gap-2 text-white text-2xl font-extrabold mb-4"
            >
              <span className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-2xl shadow-lg shadow-blue-900">
                <Package className="w-6 h-6 text-white" />
              </span>
              Zeptic
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Store
              </span>
            </Link>
            <p className="text-sm text-gray-400 mb-5 leading-relaxed">
              Har cheez, ek hi jagah. Premium quality products, honest prices
              aur Cash on Delivery poore Pakistan mein.
            </p>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-center gap-2.5 text-gray-300">
                <span className="bg-green-500/15 p-1.5 rounded-full">
                  <Banknote className="w-4 h-4 text-green-400 shrink-0" />
                </span>
                Cash on Delivery available
              </p>
              <p className="flex items-center gap-2.5 text-gray-300">
                <span className="bg-blue-500/15 p-1.5 rounded-full">
                  <Truck className="w-4 h-4 text-blue-400 shrink-0" />
                </span>
                Delivery all over Pakistan
              </p>
              <p className="flex items-center gap-2.5 text-gray-300">
                <span className="bg-amber-500/15 p-1.5 rounded-full">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                </span>
                Easy replacement on damaged items
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-white font-extrabold text-lg mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Home
                </Link>
              </li>
              <li>
                <Link to="/cart" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/login" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Login / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-extrabold text-lg mb-4">
              Customer Service
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/returns" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={linkClass}>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-extrabold text-lg mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-center gap-3">
                <span className="bg-blue-500/15 p-2 rounded-full shrink-0">
                  <MapPin className="w-4 h-4 text-blue-400" />
                </span>
                <span>Karachi, Pakistan</span>
              </li>
              <li>
                <a
                  href="tel:+923708673834"
                  className="flex items-center gap-3 hover:text-white transition-colors"
                >
                  <span className="bg-blue-500/15 p-2 rounded-full shrink-0">
                    <Phone className="w-4 h-4 text-blue-400" />
                  </span>
                  <span>0370 8673834</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/923708673834?text=Assalamualaikum,%20I%20want%20to%20ask%20about%20a%20product%20on%20ZepticStore."
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 hover:text-white transition-colors"
                >
                  <span className="bg-green-500/15 p-2 rounded-full shrink-0">
                    <MessageCircle className="w-4 h-4 text-green-400" />
                  </span>
                  <span>Chat on WhatsApp</span>
                </a>
              </li>
            </ul>
            <a
              href="https://wa.me/923708673834?text=Assalamualaikum,%20I%20want%20to%20ask%20about%20a%20product%20on%20ZepticStore."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 mt-6 bg-gradient-to-r from-green-600 to-emerald-500 hover:opacity-90 text-white text-sm font-bold px-6 py-3 rounded-full transition-opacity shadow-lg shadow-green-950"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Us
            </a>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-sm text-gray-400">
          <p>
            &copy; {new Date().getFullYear()} ZepticStore. All rights reserved.
          </p>
          <p>Designed with M.AHSAN ❤</p>
        </div>
      </div>
    </footer>
  );
}
