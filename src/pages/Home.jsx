import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import {
  ShoppingCart,
  Zap,
  Package,
  Search,
  Truck,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Flame,
  LayoutGrid,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import HeroCarousel from "../components/HeroCarousel";
import Swal from "sweetalert2";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { addToCart } = useCart();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const productsList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        productsList.sort(
          (a, b) => Number(b.featured || false) - Number(a.featured || false),
        );
        setProducts(productsList);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    "All",
    ...new Set(products.map((p) => p.category || "Other")),
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase().trim());
    const matchesCategory =
      selectedCategory === "All" ||
      (product.category || "Other") === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (product) => {
    if (!user) {
      navigate("/login", { state: { isSignup: false } });
      return;
    }

    addToCart(product);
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

  const handleBuyNow = (product) => {
    if (!user) {
      navigate("/login", { state: { isSignup: false } });
      return;
    }

    addToCart(product);
    navigate("/checkout");
  };

  const getCategoryImage = (category) => {
    const found = products.find(
      (p) => (p.category || "Other") === category && p.imageUrl,
    );
    return found ? found.imageUrl : null;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-50">
      <HeroCarousel />

      <div className="container mx-auto px-4 pt-8 max-w-7xl">
        <div className="flex gap-4 overflow-x-auto pb-4 md:justify-center">
          {categories.map((category) => {
            const catImage =
              category === "All" ? null : getCategoryImage(category);
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className="flex flex-col items-center gap-2 shrink-0"
              >
                <span
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden flex items-center justify-center border-4 transition-all ${
                    selectedCategory === category
                      ? "border-blue-600 shadow-lg shadow-blue-200"
                      : "border-white shadow-md"
                  }`}
                >
                  {catImage ? (
                    <img
                      src={catImage}
                      alt={category}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                      <LayoutGrid className="w-7 h-7 text-white" />
                    </span>
                  )}
                </span>
                <span
                  className={`text-xs md:text-sm font-bold ${
                    selectedCategory === category
                      ? "text-blue-600"
                      : "text-gray-700"
                  }`}
                >
                  {category}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="products"
        className="container mx-auto px-4 py-8 md:p-12 max-w-7xl"
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="bg-red-500 text-white p-2 rounded-xl">
            <Flame className="w-5 h-5" />
          </span>
          <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
            {selectedCategory === "All"
              ? "Our Premium Collection"
              : selectedCategory}
          </h2>
        </div>
        <p className="text-gray-500 mb-8">
          Discover the best products handpicked just for you.
        </p>

        <div className="max-w-xl mb-10 relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-full shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center text-gray-500 py-16 bg-white rounded-3xl shadow-sm border border-gray-100">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-2xl font-medium">No products found.</p>
            <p className="mt-2">Try a different search or category.</p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
              className="mt-6 bg-blue-600 text-white font-bold px-6 py-3 rounded-full hover:bg-blue-700"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-8">
            {filteredProducts.map((product) => {
              const discount =
                product.oldPrice > product.price
                  ? Math.round(
                      ((product.oldPrice - product.price) / product.oldPrice) *
                        100,
                    )
                  : 0;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col group"
                >
                  <div
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="relative aspect-square bg-gray-50 overflow-hidden cursor-pointer"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No Image
                      </div>
                    )}
                    {discount > 0 && (
                      <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-extrabold px-2.5 py-1.5 rounded-full shadow-lg">
                        -{discount}%
                      </span>
                    )}
                    {product.featured && (
                      <span className="absolute top-3 right-3 bg-amber-400 text-gray-900 text-xs font-extrabold px-2.5 py-1.5 rounded-full shadow-lg">
                        Featured
                      </span>
                    )}
                    {product.stock <= 0 && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                        <span className="bg-red-500 text-white font-bold px-4 py-2 rounded-full shadow-lg transform -rotate-12">
                          OUT OF STOCK
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-3 md:p-5 flex-grow flex flex-col">
                    <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
                      {product.category || "Other"}
                    </p>
                    <h3
                      onClick={() => navigate(`/product/${product.id}`)}
                      className="text-sm md:text-lg font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {product.name}
                    </h3>
                    <p className="hidden md:block text-gray-500 text-sm line-clamp-2 mb-4 flex-grow">
                      {product.description}
                    </p>

                    <div className="mb-3 md:mb-4 mt-auto">
                      <span className="text-lg md:text-2xl font-extrabold text-blue-700">
                        Rs. {Number(product.price).toLocaleString()}
                      </span>
                      {discount > 0 && (
                        <span className="block text-xs md:text-sm text-gray-400 line-through">
                          Rs. {Number(product.oldPrice).toLocaleString()}
                        </span>
                      )}
                      {product.stock > 0 && (
                        <span className="inline-block mt-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                          In Stock: {product.stock}
                        </span>
                      )}
                    </div>

                    {!isAdmin ? (
                      product.stock > 0 ? (
                        <div className="flex gap-2 mt-auto">
                          <button
                            onClick={() => handleAddToCart(product)}
                            className="flex-1 bg-gray-100 text-gray-800 font-bold py-2.5 md:py-3 px-1 rounded-full hover:bg-gray-200 transition-colors flex items-center justify-center gap-1 text-xs md:text-base"
                          >
                            <ShoppingCart className="w-4 h-4" />
                            Cart
                          </button>
                          <button
                            onClick={() => handleBuyNow(product)}
                            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-2.5 md:py-3 px-1 rounded-full hover:opacity-90 transition-opacity shadow-md shadow-blue-200 flex items-center justify-center gap-1 text-xs md:text-base"
                          >
                            <Zap className="w-4 h-4" />
                            Buy
                          </button>
                        </div>
                      ) : (
                        <button
                          disabled
                          className="w-full bg-gray-100 text-gray-400 font-bold py-3 rounded-full cursor-not-allowed mt-auto"
                        >
                          Unavailable
                        </button>
                      )
                    ) : (
                      <button
                        onClick={() => navigate("/admin")}
                        className="w-full bg-indigo-50 text-indigo-600 font-bold py-3 rounded-full hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2 mt-auto"
                      >
                        Edit in Dashboard
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mt-12">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 text-center">
            <Truck className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <p className="font-bold text-gray-900 text-sm md:text-base">
              Cash on Delivery
            </p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">
              Paisay product milne par dein
            </p>
          </div>
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 text-center">
            <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <p className="font-bold text-gray-900 text-sm md:text-base">
              Checked Before Dispatch
            </p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">
              Har product check karke bhejte hain
            </p>
          </div>
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 text-center">
            <RotateCcw className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <p className="font-bold text-gray-900 text-sm md:text-base">
              Easy Replacement
            </p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">
              Kharab nikle to badal dein ge
            </p>
          </div>
          <a
            href="https://wa.me/923708673834"
            target="_blank"
            rel="noreferrer"
            className="bg-green-500 rounded-3xl shadow-sm p-5 text-center hover:bg-green-600 transition-colors"
          >
            <MessageCircle className="w-8 h-8 mx-auto mb-2 text-white" />
            <p className="font-bold text-white text-sm md:text-base">
              WhatsApp Support
            </p>
            <p className="text-xs md:text-sm text-green-50 mt-1">03708673834</p>
          </a>
        </div>
      </div>
    </div>
  );
}
