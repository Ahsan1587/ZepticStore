import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  collection,
  doc,
  serverTimestamp,
  getDoc,
  writeBatch,
  increment,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Banknote,
  Truck,
  ShieldCheck,
  MapPin,
  ClipboardList,
} from "lucide-react";
import Swal from "sweetalert2";

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shippingCharge, setShippingCharge] = useState(200);
  const grandTotal = cartTotal + shippingCharge;

  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: user ? user.email : "",
    phone: "",
    whatsapp: "",
    address: "",
    city: "",
    postalCode: "",
    orderNotes: "",
  });

  useEffect(() => {
    const fetchShipping = async () => {
      try {
        const docRef = doc(db, "settings", "general");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setShippingCharge(docSnap.data().shippingCharge || 200);
        }
      } catch (error) {
        console.error("Error fetching shipping:", error);
      }
    };
    fetchShipping();
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (cartItems.length === 0 && !orderPlaced) {
      navigate("/cart");
    }
  }, [user, cartItems.length, orderPlaced, navigate]);

  if (!user || (cartItems.length === 0 && !orderPlaced)) {
    return null;
  }

  const totalSavings = cartItems.reduce((sum, item) => {
    if (item.oldPrice > item.price) {
      return sum + (item.oldPrice - item.price) * item.quantity;
    }
    return sum;
  }, 0);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const cleanPhone = formData.phone.replace(/[\s-]/g, "");
    const cleanWhatsapp = formData.whatsapp.replace(/[\s-]/g, "");

    if (!/^03\d{9}$/.test(cleanPhone)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Phone",
        text: "Please enter a valid 11-digit Pakistani mobile number starting with 03 (e.g. 03001234567).",
      });
      return;
    }

    if (cleanWhatsapp && !/^03\d{9}$/.test(cleanWhatsapp)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid WhatsApp Number",
        text: "Please enter a valid 11-digit WhatsApp number starting with 03, or leave it empty.",
      });
      return;
    }

    setLoading(true);

    try {
      const batch = writeBatch(db);

      const orderRef = doc(collection(db, "orders"));
      const orderData = {
        userId: user.uid,
        userDetails: {
          ...formData,
          phone: cleanPhone,
          whatsapp: cleanWhatsapp,
        },
        items: cartItems,
        subtotal: cartTotal,
        shipping: shippingCharge,
        total: grandTotal,
        paymentMethod: "Cash on Delivery",
        paymentStatus: "unpaid",
        status: "pending",
        createdAt: serverTimestamp(),
        cancelReason: null,
        receivedBy: null,
      };
      batch.set(orderRef, orderData);

      for (const item of cartItems) {
        const productRef = doc(db, "products", item.id);
        batch.update(productRef, { stock: increment(-item.quantity) });
      }

      await batch.commit();

      try {
        const mailBatch = writeBatch(db);

        const adminMailRef = doc(collection(db, "mail"));
        mailBatch.set(adminMailRef, {
          to: import.meta.env.VITE_ADMIN_EMAIL || "admin@zepticstore.com",
          message: {
            subject: `New Order Received! #${orderRef.id}`,
            html: `<p>A new Cash on Delivery order has been placed by ${formData.fullName}.</p><p>Phone: ${cleanPhone}</p><p>Total Amount: Rs. ${grandTotal.toFixed(2)}</p>`,
          },
        });

        const userMailRef = doc(collection(db, "mail"));
        mailBatch.set(userMailRef, {
          to: formData.email,
          message: {
            subject: `Order Confirmation - ZepticStore #${orderRef.id}`,
            html: `<p>Hi ${formData.fullName},</p><p>Thank you for your order!</p><p>Please keep Rs. ${grandTotal.toFixed(2)} ready to pay in cash when your order arrives.</p>`,
          },
        });

        await mailBatch.commit();
      } catch (mailError) {
        console.error(
          "Failed to queue emails, but order was placed.",
          mailError,
        );
      }

      setOrderPlaced(true);
      clearCart();
      await Swal.fire({
        icon: "success",
        title: "Order Placed!",
        text: `Your order has been placed successfully. Please keep Rs. ${grandTotal.toLocaleString()} ready to pay in cash on delivery.`,
        confirmButtonColor: "#2563eb",
      });
      navigate("/my-orders");
    } catch (error) {
      console.error("Error placing order:", error);
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Failed to place order. Please try again.",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all";

  return (
    <div className="bg-gray-50">
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-2 text-gray-900">
          Checkout
        </h1>
        <p className="text-gray-500 mb-8">
          Apni details likhein, paisay product milne par dein ge.
        </p>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="lg:w-2/3 w-full bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-extrabold mb-6 text-gray-900 border-b border-gray-100 pb-4 flex items-center gap-2.5">
              <span className="bg-blue-50 text-blue-600 p-2 rounded-xl">
                <MapPin className="w-5 h-5" />
              </span>
              Delivery Details
            </h2>
            <form
              onSubmit={handlePlaceOrder}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`${inputClass} text-gray-500`}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={inputClass}
                  placeholder="03001234567"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleInputChange}
                  className={inputClass}
                  placeholder="03001234567"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleInputChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Postal / Zip Code
                </label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleInputChange}
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Complete Address *
                </label>
                <textarea
                  name="address"
                  required
                  rows="3"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={`${inputClass} resize-none`}
                  placeholder="House, street, area, nearest landmark"
                ></textarea>
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Order Notes
                </label>
                <textarea
                  name="orderNotes"
                  rows="2"
                  value={formData.orderNotes}
                  onChange={handleInputChange}
                  className={`${inputClass} resize-none`}
                  placeholder="Anything we should know? (optional)"
                ></textarea>
              </div>

              <div className="md:col-span-2">
                <h3 className="text-lg font-extrabold text-gray-900 mb-3">
                  Payment Method
                </h3>
                <div className="border-2 border-green-500 bg-green-50 rounded-3xl p-5 flex items-start gap-4">
                  <div className="bg-green-600 text-white p-3 rounded-2xl shrink-0">
                    <Banknote className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-extrabold text-gray-900">
                      Cash on Delivery
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Pay Rs. {grandTotal.toLocaleString()} in cash when your
                      order arrives at your doorstep. No advance payment needed.
                    </p>
                  </div>
                  <span className="ml-auto bg-green-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shrink-0">
                    Selected
                  </span>
                </div>
              </div>

              <div className="md:col-span-2 mt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full text-white text-lg font-bold py-4 px-4 rounded-full transition-all shadow-lg ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-green-600 to-emerald-500 hover:opacity-90 shadow-green-200"}`}
                >
                  {loading
                    ? "Placing Your Order..."
                    : `Place Order - Rs. ${grandTotal.toLocaleString()}`}
                </button>
                <p className="text-center text-xs text-gray-500 mt-3 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  We will call you to confirm your order before dispatch.
                </p>
              </div>
            </form>
          </div>

          <div className="lg:w-1/3 w-full">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-xl font-extrabold mb-6 text-gray-900 border-b border-gray-100 pb-4 flex items-center gap-2.5">
                <span className="bg-purple-50 text-purple-600 p-2 rounded-xl">
                  <ClipboardList className="w-5 h-5" />
                </span>
                Order Summary
              </h2>

              <div className="max-h-72 overflow-y-auto mb-4 pr-1 space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-14 h-14 rounded-2xl object-cover border border-gray-100 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-gray-100 shrink-0"></div>
                    )}
                    <div className="flex-grow min-w-0">
                      <p className="text-sm font-bold text-gray-900 line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-gray-900 shrink-0">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-gray-200 pt-4 space-y-2.5">
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    Rs. {cartTotal.toLocaleString()}
                  </span>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-green-600 text-sm font-semibold">
                    <span>Your Savings</span>
                    <span>- Rs. {totalSavings.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600 text-sm">
                  <span className="flex items-center gap-1">
                    <Truck className="w-4 h-4 text-blue-600" /> Shipping Charges
                  </span>
                  <span className="font-semibold text-gray-900">
                    Rs. {shippingCharge.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100 mt-2">
                  <span className="font-bold text-gray-900">Total to Pay</span>
                  <span className="text-2xl font-extrabold bg-gradient-to-r from-blue-700 to-purple-600 bg-clip-text text-transparent">
                    Rs. {grandTotal.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Pay in cash when your order is delivered.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
