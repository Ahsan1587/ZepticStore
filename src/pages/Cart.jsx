import { useCart } from "../context/CartContext";
import {
  Trash2,
  ShoppingBag,
  Minus,
  Plus,
  ArrowRight,
  Truck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="bg-gray-50">
        <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center">
          <span className="bg-white shadow-md rounded-full p-6 mb-6">
            <ShoppingBag className="w-16 h-16 text-blue-600" />
          </span>
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-500 mb-8">
            Looks like you haven't added any products yet.
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold px-8 py-3.5 rounded-full hover:opacity-90 transition-opacity shadow-md shadow-blue-200"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">
          Shopping Cart
        </h1>
        <p className="text-gray-500 mb-8">
          {cartItems.length} {cartItems.length === 1 ? "item" : "items"} in your
          cart
        </p>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <ul className="divide-y divide-gray-100">
            {cartItems.map((item) => (
              <li
                key={item.id}
                className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 bg-gray-50 rounded-2xl overflow-hidden shrink-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex-grow">
                    {item.category && (
                      <p className="text-xs font-extrabold uppercase tracking-wide text-blue-600">
                        {item.category}
                      </p>
                    )}
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-1">
                      {item.name}
                    </h3>
                    <p className="text-gray-500 text-sm">
                      Rs. {Number(item.price).toLocaleString()} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto gap-3 sm:gap-5">
                  <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="px-3 py-2 hover:bg-gray-100"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-bold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="px-3 py-2 hover:bg-gray-100"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-blue-700 w-24 text-right">
                    Rs. {(Number(item.price) * item.quantity).toLocaleString()}
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:text-white hover:bg-red-500 bg-red-50 p-2.5 rounded-full transition-colors"
                    title="Remove"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="space-y-2.5 mb-5">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">
                Rs. {Number(cartTotal).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-blue-600" />
                Delivery Charges
              </span>
              <span className="font-semibold text-gray-900">Rs. 300</span>
            </div>
            <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between items-center">
              <span className="font-bold text-gray-900">Total</span>
              <span className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-blue-700 to-purple-600 bg-clip-text text-transparent">
                Rs. {(Number(cartTotal) + 300).toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Cash on Delivery, paisay product milne par dein ge.
            </p>
          </div>

          <button
            onClick={() => navigate("/checkout")}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-bold px-8 py-4 rounded-full hover:opacity-90 transition-opacity shadow-md shadow-blue-200 flex items-center justify-center gap-2"
          >
            Proceed to Checkout
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => navigate("/")}
            className="w-full mt-3 text-blue-600 font-bold py-2 hover:text-blue-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
