import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingCart,
  Zap,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronRight,
  Package,
  Star,
  MessageCircle,
} from "lucide-react";
import Swal from "sweetalert2";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setQuantity(1);
      try {
        const snap = await getDoc(doc(db, "products", id));
        let currentProduct = null;
        if (snap.exists()) {
          currentProduct = { id: snap.id, ...snap.data() };
          setProduct(currentProduct);
        } else {
          setProduct(null);
        }

        const allSnap = await getDocs(collection(db, "products"));
        const others = allSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((p) => p.id !== id);

        const sameCategory = currentProduct?.category
          ? others.filter((p) => p.category === currentProduct.category)
          : [];
        const rest = others.filter((p) => !sameCategory.includes(p));

        setRelated([...sameCategory, ...rest].slice(0, 4));
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = () => {
    if (!user) {
      navigate("/login", { state: { isSignup: false } });
      return;
    }
    addToCart(product, quantity);
    Swal.fire({
      icon: "success",
      title: "Added to Cart",
      text: `${product.name} has been added to your cart.`,
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  };

  const handleBuyNow = () => {
    if (!user) {
      navigate("/login", { state: { isSignup: false } });
      return;
    }
    addToCart(product, quantity);
    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
        <p className="text-gray-500 mt-2">
          This product may have been removed.
        </p>
        <Link
          to="/"
          className="inline-block mt-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold px-6 py-3 rounded-full hover:opacity-90"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const price = Number(product.price) || 0;
  const oldPrice = Number(product.oldPrice) || 0;
  const hasDiscount = oldPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;
  const savings = hasDiscount ? oldPrice - price : 0;

  const whatsappText = encodeURIComponent(
    `Assalamualaikum, mujhy ye product order karna hai:\n\nProduct: ${product.name}\nPrice: Rs. ${price.toLocaleString()}\nQuantity: ${quantity}\n\nZepticStore se order kar raha hon.`,
  );

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="flex items-center gap-1 text-sm text-gray-500 mb-6 flex-wrap">
          <Link to="/" className="hover:text-blue-600 font-medium">
            Home
          </Link>
          {product.category && (
            <>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-700 font-medium">
                {product.category}
              </span>
            </>
          )}
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 font-medium line-clamp-1">
            {product.name}
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden grid md:grid-cols-2">
          <div className="relative bg-gray-50 aspect-square md:aspect-auto">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                No Image
              </div>
            )}

            <div className="absolute top-5 left-5 flex flex-col gap-2">
              {hasDiscount && (
                <span className="bg-red-500 text-white text-sm font-extrabold px-3.5 py-1.5 rounded-full shadow-lg">
                  -{discountPercent}%
                </span>
              )}
              {product.featured && (
                <span className="bg-amber-400 text-amber-950 text-sm font-extrabold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-950" />
                  Featured
                </span>
              )}
              {product.stock <= 0 && (
                <span className="bg-gray-900 text-white font-bold px-4 py-2 rounded-full shadow-lg">
                  OUT OF STOCK
                </span>
              )}
            </div>
          </div>

          <div className="p-6 md:p-10 flex flex-col">
            {product.category && (
              <span className="self-start text-xs font-extrabold uppercase tracking-wide text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full">
                {product.category}
              </span>
            )}

            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight mt-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-4 flex-wrap">
              <span className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-700 to-purple-600 bg-clip-text text-transparent">
                Rs. {price.toLocaleString()}
              </span>
              {hasDiscount && (
                <span className="text-lg font-semibold text-gray-400 line-through">
                  Rs. {oldPrice.toLocaleString()}
                </span>
              )}
              {product.stock > 0 ? (
                <span className="text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1.5 rounded-full">
                  In Stock: {product.stock}
                </span>
              ) : (
                <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1.5 rounded-full">
                  Out of Stock
                </span>
              )}
            </div>

            {hasDiscount && (
              <p className="self-start text-sm font-bold text-green-700 bg-green-50 px-3 py-1.5 rounded-full mt-3">
                You save Rs. {savings.toLocaleString()} ({discountPercent}% off)
              </p>
            )}

            <p className="text-gray-600 leading-relaxed mt-6 whitespace-pre-line">
              {product.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
              <div className="flex items-center gap-2 bg-blue-50 rounded-2xl px-3 py-3">
                <Truck className="w-5 h-5 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-gray-700">
                  Delivery Rs. 300, all over Pakistan
                </span>
              </div>
              <div className="flex items-center gap-2 bg-green-50 rounded-2xl px-3 py-3">
                <ShieldCheck className="w-5 h-5 text-green-600 shrink-0" />
                <span className="text-xs font-semibold text-gray-700">
                  Cash on Delivery
                </span>
              </div>
              <div className="flex items-center gap-2 bg-amber-50 rounded-2xl px-3 py-3">
                <RotateCcw className="w-5 h-5 text-amber-600 shrink-0" />
                <span className="text-xs font-semibold text-gray-700">
                  Easy replacement
                </span>
              </div>
            </div>

            {!isAdmin ? (
              product.stock > 0 ? (
                <div className="mt-auto pt-8">
                  <p className="text-sm font-bold text-gray-900 mb-3">
                    Quantity
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center border border-gray-200 rounded-full overflow-hidden bg-white">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-4 py-3 hover:bg-gray-100"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-bold">
                        {quantity}
                      </span>
                      <button
                        onClick={() =>
                          setQuantity((q) => Math.min(product.stock, q + 1))
                        }
                        className="px-4 py-3 hover:bg-gray-100"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      onClick={handleAddToCart}
                      style={{ minWidth: "150px" }}
                      className="flex-1 bg-gray-900 text-white font-bold py-3.5 px-4 rounded-full hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Add to Cart
                    </button>
                    <button
                      onClick={handleBuyNow}
                      style={{ minWidth: "150px" }}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3.5 px-4 rounded-full hover:opacity-90 transition-opacity shadow-md shadow-blue-200 flex items-center justify-center gap-2"
                    >
                      <Zap className="w-5 h-5" />
                      Buy Now
                    </button>
                  </div>

                  <a
                    href={`https://wa.me/923708673834?text=${whatsappText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 w-full bg-green-500 text-white font-bold py-3.5 px-4 rounded-full hover:bg-green-600 transition-colors shadow-md shadow-green-200 flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    WhatsApp pe Order Karo
                  </a>
                </div>
              ) : (
                <button
                  disabled
                  className="mt-auto w-full bg-gray-100 text-gray-400 font-bold py-4 rounded-full cursor-not-allowed"
                >
                  Currently Unavailable
                </button>
              )
            ) : (
              <button
                onClick={() => navigate("/admin")}
                className="mt-auto w-full bg-indigo-50 text-indigo-600 font-bold py-4 rounded-full hover:bg-indigo-100 transition-colors"
              >
                Edit in Dashboard
              </button>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
              {related.map((item) => {
                const itemPrice = Number(item.price) || 0;
                const itemOldPrice = Number(item.oldPrice) || 0;
                const itemDiscount =
                  itemOldPrice > itemPrice
                    ? Math.round(
                        ((itemOldPrice - itemPrice) / itemOldPrice) * 100,
                      )
                    : 0;

                return (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden group"
                  >
                    <div className="relative aspect-square bg-gray-50 overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                          No Image
                        </div>
                      )}
                      {itemDiscount > 0 && (
                        <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-extrabold px-2.5 py-1.5 rounded-full shadow">
                          -{itemDiscount}%
                        </span>
                      )}
                    </div>
                    <div className="p-3 md:p-4">
                      {item.category && (
                        <p className="text-xs font-extrabold uppercase tracking-wide text-blue-600">
                          {item.category}
                        </p>
                      )}
                      <p className="font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <p className="text-blue-700 font-extrabold">
                          Rs. {itemPrice.toLocaleString()}
                        </p>
                        {itemOldPrice > itemPrice && (
                          <p className="text-sm text-gray-400 line-through">
                            Rs. {itemOldPrice.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
