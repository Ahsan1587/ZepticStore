import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  Package,
  ClipboardList,
  Info,
  Mail,
  Menu,
  X,
  Home,
  MessageCircle,
  Banknote,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import Swal from "sweetalert2";

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      navigate("/", { replace: true });
      setTimeout(async () => {
        await signOut(auth);
        Swal.fire({
          icon: "success",
          title: "Logged Out",
          text: "You have been successfully logged out.",
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000,
        });
      }, 100);
    } catch (error) {
      console.error("Error logging out", error);
    }
  };

  const linkClass = (path) =>
    `flex items-center gap-1.5 font-semibold px-4 py-2 rounded-full transition-colors ${
      location.pathname === path
        ? "bg-blue-50 text-blue-600"
        : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
    }`;

  const mobileLinkClass = (path) =>
    `flex items-center gap-2.5 font-semibold px-4 py-3 rounded-2xl transition-colors ${
      location.pathname === path
        ? "bg-blue-50 text-blue-600"
        : "text-gray-700 hover:bg-gray-50"
    }`;

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-purple-600 text-white text-xs md:text-sm">
        <div className="container mx-auto max-w-7xl px-4 py-2 flex items-center justify-center md:justify-between gap-3">
          <p className="flex items-center gap-1.5 font-semibold">
            <Banknote className="w-4 h-4 text-green-300 shrink-0" />
            Cash on Delivery all over Pakistan
          </p>
          <a
            href="https://wa.me/923708673834?text=Assalamualaikum,%20I%20want%20to%20ask%20about%20a%20product%20on%20ZepticStore."
            target="_blank"
            rel="noreferrer"
            className="hidden md:flex items-center gap-1.5 font-semibold hover:text-green-200 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-green-300 shrink-0" />
            WhatsApp: 0370 8673834
          </a>
        </div>
      </div>

      <nav className="bg-white/95 backdrop-blur shadow-sm border-b border-gray-100">
        <div className="container mx-auto max-w-7xl px-4 py-3.5 flex justify-between items-center gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-2xl shadow-md shadow-blue-200">
              <Package className="w-6 h-6 text-white" />
            </span>
            <span className="text-xl md:text-2xl font-extrabold text-gray-900">
              Zeptic
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Store
              </span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className={linkClass("/")}>
              <Home className="w-4 h-4" /> Home
            </Link>
            <Link to="/about" className={linkClass("/about")}>
              <Info className="w-4 h-4" /> About Us
            </Link>
            <Link to="/contact" className={linkClass("/contact")}>
              <Mail className="w-4 h-4" /> Contact
            </Link>

            {user && !isAdmin && (
              <Link to="/my-orders" className={linkClass("/my-orders")}>
                <ClipboardList className="w-4 h-4" /> Track Order
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className="text-red-600 hover:text-red-700 font-bold bg-red-50 px-4 py-2 rounded-full"
              >
                Admin Dashboard
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {!isAdmin && (
              <button
                onClick={() => {
                  if (!user) {
                    navigate("/login", { state: { isSignup: false } });
                  } else {
                    navigate("/cart");
                  }
                }}
                className="relative text-gray-700 hover:text-blue-600 p-2.5 rounded-full bg-gray-50 hover:bg-blue-50 transition-colors"
                title="Shopping Cart"
              >
                <ShoppingCart className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-extrabold rounded-full h-5 min-w-5 px-1 flex items-center justify-center shadow">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-3 md:ml-1 md:pl-4 md:border-l border-gray-200">
                <span className="hidden lg:flex items-center gap-2 text-sm font-semibold text-gray-700 max-w-56">
                  <span className="bg-gradient-to-br from-blue-600 to-purple-600 text-white w-9 h-9 rounded-full flex items-center justify-center font-extrabold uppercase shrink-0">
                    {user.email?.charAt(0)}
                  </span>
                  <span className="truncate">{user.email}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-gray-600 hover:text-red-600 transition-colors font-semibold px-3 py-2 rounded-full hover:bg-red-50"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 md:ml-1 md:pl-4 md:border-l border-gray-200">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-bold transition-colors px-3 py-2 rounded-full hover:bg-blue-50"
                >
                  <User className="w-5 h-5" />
                  Login
                </Link>
                <Link
                  to="/login"
                  state={{ isSignup: true }}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-full hover:opacity-90 font-bold transition-opacity shadow-md shadow-blue-200 hidden sm:block"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <button
              className="md:hidden text-gray-700 hover:text-blue-600 p-2.5 rounded-full bg-gray-50 hover:bg-blue-50"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              title="Menu"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-100 px-4 py-3 space-y-1 bg-white">
            <Link to="/" className={mobileLinkClass("/")}>
              <Home className="w-5 h-5" /> Home
            </Link>
            <Link to="/about" className={mobileLinkClass("/about")}>
              <Info className="w-5 h-5" /> About Us
            </Link>
            <Link to="/contact" className={mobileLinkClass("/contact")}>
              <Mail className="w-5 h-5" /> Contact
            </Link>

            {user && !isAdmin && (
              <Link to="/my-orders" className={mobileLinkClass("/my-orders")}>
                <ClipboardList className="w-5 h-5" /> Track Order
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-2.5 text-red-600 font-bold bg-red-50 px-4 py-3 rounded-2xl"
              >
                <Package className="w-5 h-5" /> Admin Dashboard
              </Link>
            )}

            <a
              href="https://wa.me/923708673834?text=Assalamualaikum,%20I%20want%20to%20ask%20about%20a%20product%20on%20ZepticStore."
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 font-semibold px-4 py-3 rounded-2xl text-green-700 bg-green-50"
            >
              <MessageCircle className="w-5 h-5" /> WhatsApp: 0370 8673834
            </a>

            {!user && (
              <div className="flex flex-col gap-2 pt-3 mt-2 border-t border-gray-100">
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-1.5 text-blue-600 font-bold py-3 rounded-full border border-blue-100"
                >
                  <User className="w-5 h-5" /> Login
                </Link>
                <Link
                  to="/login"
                  state={{ isSignup: true }}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-center text-white px-4 py-3 rounded-full font-bold shadow-md shadow-blue-200"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {user && (
              <div className="flex items-center gap-2.5 pt-3 mt-2 border-t border-gray-100 px-3">
                <span className="bg-gradient-to-br from-blue-600 to-purple-600 text-white w-9 h-9 rounded-full flex items-center justify-center font-extrabold uppercase shrink-0">
                  {user.email?.charAt(0)}
                </span>
                <span className="text-sm font-semibold text-gray-700 truncate">
                  {user.email}
                </span>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
