import { Link } from "react-router-dom";
import { Package, Home, MessageCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bg-gradient-to-br from-blue-100 via-white to-purple-100 flex items-center justify-center px-4 py-20">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-4 rounded-3xl text-white shadow-lg shadow-blue-200">
            <Package className="w-10 h-10" />
          </div>
        </div>

        <h1 className="text-7xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          404
        </h1>

        <h2 className="text-2xl font-extrabold text-gray-900 mb-3">
          Page Not Found
        </h2>

        <p className="text-gray-500 mb-8 leading-relaxed">
          Sorry, the page you are looking for does not exist or has been moved.
          Please check the link, or go back to our home page to see all
          products.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold px-7 py-3.5 rounded-full hover:opacity-90 transition-opacity shadow-md shadow-blue-200"
          >
            <Home className="w-5 h-5" />
            Go to Home
          </Link>

          <a
            href="https://wa.me/923708673834?text=Assalamualaikum,%20I%20need%20help%20on%20ZepticStore."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 font-bold px-7 py-3.5 rounded-full hover:bg-gray-50 transition-colors"
          >
            <MessageCircle className="w-5 h-5 text-green-600" />
            WhatsApp Us
          </a>
        </div>
      </div>
    </div>
  );
}
