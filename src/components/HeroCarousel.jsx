import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import {
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

const slides = [
  {
    badge: "ZepticStore",
    title: "Har Cheez, Ek Hi Jagah",
    text: "Electronics, fashion, home aur roz marra ki har cheez, honest price mein. Cash on Delivery poore Pakistan mein.",
    button: "Shop Now",
  },
  {
    badge: "Best Selling Products",
    title: "Quality Products, Honest Prices",
    text: "Har product check karke bhejte hain. Paisay tab dein jab product aapke haath mein ajaye.",
    button: "View Products",
  },
];

export default function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [heroProducts, setHeroProducts] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchHeroProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const list = querySnapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((product) => product.imageUrl)
          .slice(0, 3);
        setHeroProducts(list);
      } catch (error) {
        console.error("Error fetching hero products:", error);
      }
    };

    fetchHeroProducts();
  }, []);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);

  const slide = slides[currentIndex];

  return (
    <div className="w-full bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-100 via-white to-purple-100 group shadow-xl border border-blue-100">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-purple-300/40 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 left-1/3 w-80 h-80 bg-blue-300/40 rounded-full blur-3xl"></div>

          <div className="relative px-6 md:px-12 py-10 md:py-16 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-white text-blue-700 text-xs font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                {slide.badge}
              </span>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mt-5 text-gray-900">
                {slide.title}
              </h1>
              <p className="text-gray-600 text-base md:text-lg mt-4 max-w-lg leading-relaxed">
                {slide.text}
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                <a
                  href="#products"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold px-7 py-3.5 rounded-full hover:opacity-90 transition-opacity shadow-lg shadow-blue-200 flex items-center gap-2"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {slide.button}
                </a>
                <a
                  href="/my-orders"
                  className="bg-white border border-gray-200 text-gray-800 font-bold px-7 py-3.5 rounded-full hover:border-blue-300 hover:text-blue-600 transition-colors shadow-sm"
                >
                  Track My Order
                </a>
              </div>

              {heroProducts.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-8 md:hidden">
                  {heroProducts.map((product) => (
                    <a
                      key={product.id}
                      href="#products"
                      className="bg-white rounded-2xl p-2 shadow-md"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full aspect-square object-cover rounded-xl"
                      />
                      <p className="text-gray-900 font-bold text-xs mt-2 line-clamp-1">
                        {product.name}
                      </p>
                      <p className="text-blue-600 font-extrabold text-xs">
                        Rs. {Number(product.price).toLocaleString()}
                      </p>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="relative hidden md:block h-96">
              {heroProducts[0] && (
                <a
                  href="#products"
                  className="absolute right-28 top-0 w-64 bg-white rounded-3xl p-3 shadow-2xl -rotate-3 hover:rotate-0 transition-transform duration-300"
                >
                  <img
                    src={heroProducts[0].imageUrl}
                    alt={heroProducts[0].name}
                    className="w-full h-52 object-cover rounded-2xl"
                  />
                  <p className="text-gray-900 font-bold text-sm mt-3 line-clamp-1">
                    {heroProducts[0].name}
                  </p>
                  <p className="text-blue-600 font-extrabold">
                    Rs. {Number(heroProducts[0].price).toLocaleString()}
                  </p>
                </a>
              )}

              {heroProducts[1] && (
                <a
                  href="#products"
                  className="absolute right-0 bottom-0 w-44 bg-white rounded-3xl p-2.5 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-300"
                >
                  <img
                    src={heroProducts[1].imageUrl}
                    alt={heroProducts[1].name}
                    className="w-full h-32 object-cover rounded-2xl"
                  />
                  <p className="text-gray-900 font-bold text-xs mt-2 line-clamp-1">
                    {heroProducts[1].name}
                  </p>
                  <p className="text-blue-600 font-extrabold text-sm">
                    Rs. {Number(heroProducts[1].price).toLocaleString()}
                  </p>
                </a>
              )}

              {heroProducts[2] && (
                <div className="absolute left-0 bottom-6 bg-white text-gray-900 rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3">
                  <img
                    src={heroProducts[2].imageUrl}
                    alt={heroProducts[2].name}
                    className="w-12 h-12 object-cover rounded-xl"
                  />
                  <div>
                    <p className="font-bold text-xs line-clamp-1 w-32">
                      {heroProducts[2].name}
                    </p>
                    <p className="text-blue-600 font-extrabold text-sm">
                      Rs. {Number(heroProducts[2].price).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={prevSlide}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="absolute bottom-5 left-6 md:left-12 flex gap-2 z-10">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2.5 rounded-full transition-all ${
                  index === currentIndex
                    ? "w-8 bg-blue-600"
                    : "w-2.5 bg-blue-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-100 rounded-3xl px-5 py-4 flex items-center gap-4 shadow-sm">
            <div className="bg-blue-50 p-3 rounded-2xl">
              <Truck className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">Fast Delivery</p>
              <p className="text-gray-500 text-xs">All over Pakistan</p>
            </div>
          </div>
          <div className="bg-white border border-gray-100 rounded-3xl px-5 py-4 flex items-center gap-4 shadow-sm">
            <div className="bg-green-50 p-3 rounded-2xl">
              <ShieldCheck className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">
                Cash on Delivery
              </p>
              <p className="text-gray-500 text-xs">Pay when you receive</p>
            </div>
          </div>
          <div className="bg-white border border-gray-100 rounded-3xl px-5 py-4 flex items-center gap-4 shadow-sm">
            <div className="bg-amber-50 p-3 rounded-2xl">
              <RotateCcw className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">
                Easy Replacement
              </p>
              <p className="text-gray-500 text-xs">For faulty items</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
