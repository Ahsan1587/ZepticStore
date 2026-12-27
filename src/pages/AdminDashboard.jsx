import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDoc,
  writeBatch,
  increment,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import {
  Edit,
  Trash2,
  Plus,
  Settings,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Banknote,
  Clock,
  AlertTriangle,
  Search,
  Phone,
  MessageCircle,
  Star,
  Store,
  CheckCircle,
} from "lucide-react";
import Swal from "sweetalert2";

export default function AdminDashboard() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    oldPrice: "",
    category: "",
    featured: false,
    stock: "",
    description: "",
    imageUrl: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [productSearch, setProductSearch] = useState("");
  const [shippingCharge, setShippingCharge] = useState(200);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (!loading && !isAdmin) navigate("/");
  }, [isAdmin, loading, navigate]);

  const fetchProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      setProducts(querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "orders"));
      const ordersList = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate
          ? d.data().createdAt.toDate()
          : new Date(),
      }));
      ordersList.sort((a, b) => b.createdAt - a.createdAt);
      setOrders(ordersList);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const fetchSettings = async () => {
    try {
      const docSnap = await getDoc(doc(db, "settings", "general"));
      if (docSnap.exists()) {
        setShippingCharge(docSnap.data().shippingCharge || 200);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchProducts();
      fetchOrders();
      fetchSettings();
    }
  }, [isAdmin]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      Swal.fire({
        icon: "warning",
        title: "Invalid File",
        text: "Please select a valid image file.",
      });
      return;
    }
    setUploadingImage(true);
    const uploadData = new FormData();
    uploadData.append("file", file);
    uploadData.append(
      "upload_preset",
      import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
    );
    uploadData.append("cloud_name", import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);
    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: uploadData },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error?.message || "Failed to upload image");
      setFormData((prev) => ({ ...prev, imageUrl: data.secure_url }));
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      Swal.fire({ icon: "error", title: "Upload Failed", text: error.message });
    } finally {
      setUploadingImage(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      oldPrice: "",
      category: "",
      featured: false,
      stock: "",
      description: "",
      imageUrl: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploadingImage) {
      Swal.fire({
        icon: "info",
        title: "Please Wait",
        text: "Please wait for the image to finish uploading.",
      });
      return;
    }
    if (
      formData.oldPrice &&
      Number(formData.oldPrice) <= Number(formData.price)
    ) {
      Swal.fire({
        icon: "warning",
        title: "Check Prices",
        text: "Old price must be greater than the selling price.",
      });
      return;
    }
    try {
      const productData = {
        ...formData,
        price: Number(formData.price),
        oldPrice: formData.oldPrice ? Number(formData.oldPrice) : null,
        category: formData.category.trim() || "Other",
        featured: Boolean(formData.featured),
        stock: Number(formData.stock),
      };
      if (editingId) {
        await updateDoc(doc(db, "products", editingId), productData);
        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Product updated successfully.",
          toast: true,
          position: "top-end",
          timer: 3000,
          showConfirmButton: false,
        });
      } else {
        await addDoc(collection(db, "products"), productData);
        Swal.fire({
          icon: "success",
          title: "Added!",
          text: "Product added successfully.",
          toast: true,
          position: "top-end",
          timer: 3000,
          showConfirmButton: false,
        });
      }
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Error saving product:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save product.",
      });
    }
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      price: product.price,
      oldPrice: product.oldPrice || "",
      category: product.category || "",
      featured: Boolean(product.featured),
      stock: product.stock || 0,
      description: product.description,
      imageUrl: product.imageUrl || "",
    });
    setEditingId(product.id);
    setActiveTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(db, "products", id));
        fetchProducts();
        Swal.fire("Deleted!", "The product has been deleted.", "success");
      } catch (error) {
        console.error("Error deleting product:", error);
        Swal.fire("Error!", "Failed to delete product.", "error");
      }
    }
  };

  const updateOrderStatus = async (order, newStatus) => {
    if (order.status === newStatus) return;
    let receivedBy = order.receivedBy || null;
    if (newStatus === "delivered") {
      const { value: person } = await Swal.fire({
        title: "Delivery Confirmation",
        input: "text",
        inputLabel: "Who received the package?",
        inputPlaceholder: "Enter name (leave blank if self)",
        showCancelButton: true,
      });
      if (person === undefined) return;
      receivedBy = person || "Self";
    }
    if (newStatus === "cancelled") {
      const result = await Swal.fire({
        title: "Cancel this order?",
        text: "The stock of its items will be added back.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Yes, cancel it",
      });
      if (!result.isConfirmed) return;
    }
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "orders", order.id), {
        status: newStatus,
        ...(newStatus === "delivered" && { receivedBy }),
      });
      if (newStatus === "cancelled" && order.status !== "cancelled") {
        for (const item of order.items || []) {
          if (item.id) {
            batch.update(doc(db, "products", item.id), {
              stock: increment(item.quantity || 1),
            });
          }
        }
      }
      await batch.commit();
      fetchOrders();
      fetchProducts();
      Swal.fire({
        icon: "success",
        title: "Updated",
        text: "Order status updated.",
        toast: true,
        position: "top-end",
        timer: 3000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error updating order:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update order.",
      });
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(
        doc(db, "settings", "general"),
        { shippingCharge: Number(shippingCharge) },
        { merge: true },
      );
      Swal.fire({
        icon: "success",
        title: "Saved!",
        text: "Settings saved successfully.",
      });
    } catch (error) {
      console.error("Error saving settings:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save settings.",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  if (!isAdmin) return null;

  const deliveredOrders = orders.filter((o) => o.status === "delivered");
  const totalSales = deliveredOrders.reduce(
    (sum, o) => sum + Number(o.total || 0),
    0,
  );
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const pendingAmount = pendingOrders.reduce(
    (sum, o) => sum + Number(o.total || 0),
    0,
  );
  const lowStockProducts = products.filter((p) => Number(p.stock || 0) <= 5);

  const filteredOrders = orders.filter((order) => {
    const text = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !text ||
      order.id.toLowerCase().includes(text) ||
      (order.userDetails?.fullName || "").toLowerCase().includes(text) ||
      (order.userDetails?.phone || "").includes(text) ||
      (order.userDetails?.email || "").toLowerCase().includes(text);
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredProducts = products.filter(
    (p) =>
      !productSearch.trim() ||
      p.name.toLowerCase().includes(productSearch.trim().toLowerCase()) ||
      (p.category || "")
        .toLowerCase()
        .includes(productSearch.trim().toLowerCase()),
  );

  const menuItems = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "products", label: "Products", icon: Package },
    {
      key: "orders",
      label: "Orders",
      icon: ShoppingBag,
      badge: pendingOrders.length,
    },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const inputClass =
    "w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none";

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-60 shrink-0 bg-gray-900 text-white rounded-3xl p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-3 mb-6">
            <span className="bg-blue-600 p-2.5 rounded-xl">
              <Store className="w-6 h-6" />
            </span>
            <div>
              <p className="font-extrabold leading-tight">ZepticStore</p>
              <p className="text-xs text-gray-400">Admin Panel</p>
            </div>
          </div>
          <nav className="flex lg:flex-col gap-2 overflow-x-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-colors ${active ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800"}`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs font-extrabold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          <Link
            to="/"
            className="mt-6 hidden lg:flex items-center gap-2 text-sm text-gray-400 hover:text-white"
          >
            <Store className="w-4 h-4" /> View Store
          </Link>
        </aside>

        <div className="flex-1 w-full min-w-0">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900">
                  Overview
                </h1>
                <p className="text-gray-500 mt-1">Your store at a glance.</p>
              </div>

              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
                  <span className="bg-green-50 text-green-600 p-2.5 rounded-xl inline-flex">
                    <Banknote className="w-6 h-6" />
                  </span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-3">
                    Rs. {totalSales.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">Delivered Sales</p>
                </div>
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
                  <span className="bg-blue-50 text-blue-600 p-2.5 rounded-xl inline-flex">
                    <ShoppingBag className="w-6 h-6" />
                  </span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-3">
                    {orders.length}
                  </p>
                  <p className="text-sm text-gray-500">Total Orders</p>
                </div>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 text-left hover:border-amber-300 transition-colors"
                >
                  <span className="bg-amber-50 text-amber-600 p-2.5 rounded-xl inline-flex">
                    <Clock className="w-6 h-6" />
                  </span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-3">
                    {pendingOrders.length}
                  </p>
                  <p className="text-sm text-gray-500">Pending Orders</p>
                  {pendingAmount > 0 && (
                    <p className="text-xs font-bold text-amber-600 mt-1">
                      Rs. {pendingAmount.toLocaleString()} to collect
                    </p>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab("products")}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 text-left hover:border-indigo-300 transition-colors"
                >
                  <span className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl inline-flex">
                    <Package className="w-6 h-6" />
                  </span>
                  <p className="text-2xl font-extrabold text-gray-900 mt-3">
                    {products.length}
                  </p>
                  <p className="text-sm text-gray-500">Total Products</p>
                </button>
              </div>

              {lowStockProducts.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-3xl p-6">
                  <h3 className="font-extrabold text-red-800 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" /> Low Stock Warning
                  </h3>
                  <div className="mt-4 space-y-2">
                    {lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between bg-white rounded-xl px-4 py-3"
                      >
                        <span className="font-bold text-gray-900 text-sm">
                          {p.name}
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="text-sm font-extrabold text-red-600">
                            Only {p.stock || 0} left
                          </span>
                          <button
                            onClick={() => handleEdit(p)}
                            className="text-blue-600 text-sm font-bold hover:underline"
                          >
                            Edit
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-extrabold text-gray-900">
                    Latest Orders
                  </h3>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-blue-600 text-sm font-bold hover:underline"
                  >
                    View all
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-gray-500 text-sm">No orders yet.</p>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 text-sm truncate">
                            {order.userDetails?.fullName || "Customer"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.createdAt.toLocaleDateString()} ·{" "}
                            {order.status}
                          </p>
                        </div>
                        <p className="font-extrabold text-gray-900 shrink-0">
                          Rs. {Number(order.total || 0).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div className="space-y-6">
              <h1 className="text-3xl font-extrabold text-gray-900">
                Products
              </h1>
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-blue-600" />
                  {editingId ? "Edit Product" : "Add New Product"}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Product Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="e.g. Wireless Headphones"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Category
                      </label>
                      <input
                        type="text"
                        name="category"
                        list="category-options"
                        value={formData.category}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="Select or type your own"
                      />
                      <datalist id="category-options">
                        <option value="Earbuds" />
                        <option value="Headphones" />
                        <option value="Smart Watch" />
                        <option value="Charger & Cable" />
                        <option value="Power Bank" />
                        <option value="Mobile Accessories" />
                        <option value="Other" />
                      </datalist>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Price (Rs.)
                      </label>
                      <input
                        type="number"
                        name="price"
                        required
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Old Price (Rs.) - Optional
                      </label>
                      <input
                        type="number"
                        name="oldPrice"
                        min="0"
                        step="0.01"
                        value={formData.oldPrice}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="e.g. 3000"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Leave empty if there is no discount.
                      </p>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Available Stock
                      </label>
                      <input
                        type="number"
                        name="stock"
                        required
                        min="0"
                        value={formData.stock}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Product Image
                      </label>
                      <div className="flex items-center gap-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        {formData.imageUrl && (
                          <img
                            src={formData.imageUrl}
                            alt="Preview"
                            className="w-12 h-12 rounded-lg object-cover border shrink-0"
                          />
                        )}
                      </div>
                      {uploadingImage && (
                        <p className="text-sm text-blue-600 mt-2 font-medium">
                          Uploading image...
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="featured"
                        name="featured"
                        checked={formData.featured}
                        onChange={handleInputChange}
                        className="w-5 h-5 accent-blue-600"
                      />
                      <label
                        htmlFor="featured"
                        className="text-gray-700 text-sm font-semibold"
                      >
                        Featured Product
                        <span className="block text-xs font-normal text-gray-500">
                          Show this product first on the home page.
                        </span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      required
                      rows="3"
                      value={formData.description}
                      onChange={handleInputChange}
                      className={`${inputClass} resize-none`}
                      placeholder="Briefly describe the product..."
                    ></textarea>
                  </div>
                  <div className="flex gap-4 pt-2">
                    <button
                      type="submit"
                      disabled={uploadingImage}
                      className="bg-blue-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-200 disabled:opacity-50"
                    >
                      {editingId ? "Update Product" : "Add Product"}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="bg-gray-100 text-gray-700 font-bold py-3 px-8 rounded-xl hover:bg-gray-200 transition-all"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <h3 className="text-xl font-bold text-gray-900">
                    Current Inventory ({products.length})
                  </h3>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search product or category"
                      className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                        <th className="p-4 font-semibold rounded-tl-xl">
                          Image
                        </th>
                        <th className="p-4 font-semibold">Product</th>
                        <th className="p-4 font-semibold">Category</th>
                        <th className="p-4 font-semibold">Price</th>
                        <th className="p-4 font-semibold">Stock</th>
                        <th className="p-4 font-semibold rounded-tr-xl">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="hover:bg-gray-50/50 transition-colors"
                        >
                          <td className="p-4">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-16 h-16 object-cover rounded-xl shadow-sm"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 text-xs">
                                No img
                              </div>
                            )}
                          </td>
                          <td className="p-4 font-bold text-gray-900">
                            {product.name}
                            {product.featured && (
                              <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100 px-2 py-1 rounded-full">
                                <Star className="w-3 h-3" /> Featured
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-gray-600">
                            {product.category || "Other"}
                          </td>
                          <td className="p-4">
                            <span className="font-bold text-blue-600">
                              Rs. {Number(product.price).toLocaleString()}
                            </span>
                            {product.oldPrice > product.price && (
                              <span className="block text-sm text-gray-400 line-through">
                                Rs. {Number(product.oldPrice).toLocaleString()}
                              </span>
                            )}
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-bold ${product.stock > 10 ? "bg-green-100 text-green-800" : product.stock > 0 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}
                            >
                              {product.stock || 0}
                            </span>
                            {Number(product.stock || 0) <= 5 && (
                              <span className="block text-xs font-bold text-red-600 mt-1">
                                Low stock
                              </span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(product)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDelete(product.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredProducts.length === 0 && (
                        <tr>
                          <td
                            colSpan="6"
                            className="p-8 text-center text-gray-500"
                          >
                            No products found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900">
                  Orders
                </h1>
                <p className="text-gray-500 mt-1">
                  {pendingOrders.length} pending · {orders.length} total
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search by customer name, phone, email or order ID"
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-3 bg-white border border-gray-200 rounded-xl font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="delayed">Delayed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {filteredOrders.map((order) => {
                const phone = (
                  order.userDetails?.whatsapp ||
                  order.userDetails?.phone ||
                  ""
                ).replace(/\D/g, "");
                const waNumber = phone.startsWith("0")
                  ? `92${phone.slice(1)}`
                  : phone;
                return (
                  <div
                    key={order.id}
                    className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100"
                  >
                    <div className="flex flex-col md:flex-row justify-between gap-3 mb-4 pb-4 border-b">
                      <div>
                        <h3 className="font-extrabold text-gray-900">
                          Order:{" "}
                          <span className="font-mono text-sm">{order.id}</span>
                        </h3>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {order.createdAt.toLocaleString()}
                        </p>
                        <span className="inline-flex items-center gap-1.5 mt-2 bg-green-50 text-green-700 text-xs font-extrabold px-2.5 py-1 rounded-full">
                          <Banknote className="w-3.5 h-3.5" />
                          {order.paymentMethod || "Cash on Delivery"}
                          {order.status === "delivered"
                            ? " · Paid"
                            : " · Collect on delivery"}
                        </span>
                      </div>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order, e.target.value)
                        }
                        className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 h-fit"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="delayed">Delayed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-bold text-gray-900 border-b pb-1.5 mb-2.5">
                          Customer Details
                        </h4>
                        <p className="text-sm text-gray-600">
                          <strong>Name:</strong> {order.userDetails?.fullName}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Email:</strong> {order.userDetails?.email}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Phone:</strong> {order.userDetails?.phone}
                          {order.userDetails?.whatsapp &&
                            ` (WA: ${order.userDetails.whatsapp})`}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Address:</strong> {order.userDetails?.address}
                          , {order.userDetails?.city}
                          {order.userDetails?.postalCode &&
                            `, ${order.userDetails.postalCode}`}
                        </p>
                        {order.userDetails?.orderNotes && (
                          <p className="text-sm text-gray-600 mt-1">
                            <strong>Order Note:</strong>{" "}
                            {order.userDetails.orderNotes}
                          </p>
                        )}
                        <div className="flex gap-2 mt-3">
                          {order.userDetails?.phone && (
                            <a
                              href={`tel:${order.userDetails.phone}`}
                              className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 text-sm font-bold px-3.5 py-2 rounded-xl hover:bg-blue-100"
                            >
                              <Phone className="w-4 h-4" /> Call
                            </a>
                          )}
                          {waNumber && (
                            <a
                              href={`https://wa.me/${waNumber}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-sm font-bold px-3.5 py-2 rounded-xl hover:bg-green-100"
                            >
                              <MessageCircle className="w-4 h-4" /> WhatsApp
                            </a>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 border-b pb-1.5 mb-2.5">
                          Order Summary
                        </h4>
                        <div className="max-h-32 overflow-y-auto mb-2 space-y-1">
                          {(order.items || []).map((item, idx) => (
                            <p key={idx} className="text-sm text-gray-700">
                              {item.quantity}x {item.name} - Rs.{" "}
                              {Number(
                                item.price * item.quantity,
                              ).toLocaleString()}
                            </p>
                          ))}
                        </div>
                        <p className="text-sm text-gray-600 mt-2">
                          <strong>Subtotal:</strong> Rs.{" "}
                          {Number(order.subtotal || 0).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Shipping:</strong> Rs.{" "}
                          {Number(order.shipping || 0).toLocaleString()}
                        </p>
                        <p className="text-lg font-extrabold text-gray-900 border-t pt-1.5 mt-1.5">
                          Total to Collect: Rs.{" "}
                          {Number(order.total || 0).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {order.status === "cancelled" && order.cancelReason && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-800 rounded-xl text-sm">
                        <strong>Cancelled - Reason:</strong>{" "}
                        {order.cancelReason}
                      </div>
                    )}
                    {order.status === "delivered" && order.receivedBy && (
                      <div className="mt-4 p-3 bg-green-50 border border-green-100 text-green-800 rounded-xl text-sm flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>Received By:</strong> {order.receivedBy}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredOrders.length === 0 && (
                <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center text-gray-500">
                  No orders found.
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-6">
              <h1 className="text-3xl font-extrabold text-gray-900">
                Settings
              </h1>
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100 max-w-md">
                <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-600" /> Store Settings
                </h2>
                <form onSubmit={saveSettings}>
                  <div className="mb-5">
                    <label className="block text-gray-700 text-sm font-semibold mb-2">
                      Flat Shipping Charge (Rs.)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={shippingCharge}
                      onChange={(e) => setShippingCharge(e.target.value)}
                      className={inputClass}
                      placeholder="e.g. 200"
                    />
                    <p className="text-xs text-gray-500 mt-1.5">
                      This amount will be applied to all new checkouts. Current:
                      Rs. {Number(shippingCharge).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className={`bg-blue-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 ${savingSettings ? "opacity-50" : ""}`}
                  >
                    {savingSettings ? "Saving..." : "Save Settings"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
