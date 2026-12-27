import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  writeBatch,
  increment,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Banknote,
  MapPin,
  Phone,
  Truck,
  ClipboardCheck,
  Home,
} from "lucide-react";
import Swal from "sweetalert2";

const TRACK_STEPS = [
  { key: "pending", label: "Order Placed", icon: ClipboardCheck },
  { key: "processing", label: "Processing", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Home },
];

function OrderTracker({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm font-semibold">
        <XCircle className="w-5 h-5 shrink-0" />
        This order was cancelled.
      </div>
    );
  }

  const currentIndex =
    status === "delayed"
      ? 1
      : Math.max(
          0,
          TRACK_STEPS.findIndex((s) => s.key === status),
        );

  return (
    <div>
      {status === "delayed" && (
        <div className="flex items-center gap-2 bg-orange-50 text-orange-700 rounded-xl px-4 py-3 text-sm font-semibold mb-4">
          <AlertCircle className="w-5 h-5 shrink-0" />
          Your order is delayed. We will contact you soon.
        </div>
      )}
      <div className="flex items-start">
        {TRACK_STEPS.map((step, index) => {
          const Icon = step.icon;
          const done = index <= currentIndex;
          return (
            <div
              key={step.key}
              className="flex-1 flex flex-col items-center relative"
            >
              {index > 0 && (
                <div
                  className={`absolute top-5 right-1/2 w-full h-1 -z-0 ${index <= currentIndex ? "bg-green-500" : "bg-gray-200"}`}
                ></div>
              )}
              <div
                className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 ${done ? "bg-green-500 border-green-500 text-white" : "bg-white border-gray-200 text-gray-400"}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <p
                className={`text- md:text-xs font-bold mt-2 text-center ${done ? "text-green-700" : "text-gray-400"}`}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchOrders = async () => {
    try {
      const q = query(
        collection(db, "orders"),
        where("userId", "==", user.uid),
      );
      const querySnapshot = await getDocs(q);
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
    } finally {
      setLoading(false);
    }
  };

  const openCancelModal = (order) => {
    setSelectedOrder(order);
    setCancelReason("");
    setCancelModalOpen(true);
  };

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Required",
        text: "Please provide a reason for cancellation.",
      });
      return;
    }
    if (!selectedOrder || selectedOrder.status === "cancelled") return;

    setCancelling(true);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "orders", selectedOrder.id), {
        status: "cancelled",
        cancelReason: cancelReason.trim(),
      });
      for (const item of selectedOrder.items || []) {
        if (item.id) {
          batch.update(doc(db, "products", item.id), {
            stock: increment(item.quantity || 1),
          });
        }
      }
      await batch.commit();

      setCancelModalOpen(false);
      setSelectedOrder(null);
      await fetchOrders();
      Swal.fire({
        icon: "success",
        title: "Cancelled",
        text: "Order has been cancelled.",
      });
    } catch (error) {
      console.error("Error cancelling order:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to cancel order.",
      });
    } finally {
      setCancelling(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold flex items-center gap-1">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case "processing":
        return (
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold flex items-center gap-1">
            <Package className="w-3 h-3" /> Processing
          </span>
        );
      case "shipped":
        return (
          <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-bold flex items-center gap-1">
            <Truck className="w-3 h-3" /> Shipped
          </span>
        );
      case "delivered":
        return (
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Delivered
          </span>
        );
      case "delayed":
        return (
          <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-bold flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Delayed
          </span>
        );
      case "cancelled":
        return (
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-bold">
            {status}
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <h1 className="text-3xl font-extrabold mb-2 text-gray-900">
        Track Your Orders
      </h1>
      <p className="text-gray-500 mb-8">
        See the latest status of every order you placed.
      </p>

      {orders.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100 text-center">
          <Package className="w-14 h-14 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-600 font-semibold">
            You haven't placed any orders yet.
          </p>
          <Link
            to="/"
            className="inline-block mt-5 bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100"
            >
              <div className="flex flex-col md:flex-row justify-between md:items-center mb-5 pb-4 border-b gap-3">
                <div>
                  <p className="text-sm text-gray-500">
                    Order ID:{" "}
                    <span className="font-mono font-bold text-gray-900">
                      {order.id}
                    </span>
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {order.createdAt.toLocaleDateString()} at{" "}
                    {order.createdAt.toLocaleTimeString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {getStatusBadge(order.status)}
                  <p className="text-lg font-extrabold text-gray-900">
                    Rs. {Number(order.total || 0).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mb-6 px-1">
                <OrderTracker status={order.status} />
              </div>

              <div className="mb-4">
                <h4 className="text-sm font-bold text-gray-700 mb-3">Items:</h4>
                <div className="flex flex-wrap gap-3">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 bg-gray-50 px-3 py-2.5 rounded-xl border border-gray-100"
                    >
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-10 h-10 object-cover rounded-lg"
                        />
                      )}
                      <div className="text-sm">
                        <p className="font-bold text-gray-900">{item.name}</p>
                        <p className="text-gray-500">
                          {item.quantity} x Rs.{" "}
                          {Number(item.price).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div className="bg-green-50 rounded-xl px-4 py-3 flex items-start gap-2.5">
                  <Banknote className="w-5 h-5 text-green-600 shrink-0" />
                  <div>
                    <p className="font-bold text-gray-900">
                      {order.paymentMethod || "Cash on Delivery"}
                    </p>
                    <p className="text-gray-600">
                      {order.status === "delivered"
                        ? "Payment completed."
                        : `Please keep Rs. ${Number(order.total || 0).toLocaleString()} ready to pay on delivery.`}
                    </p>
                  </div>
                </div>
                {order.userDetails && (
                  <div className="bg-gray-50 rounded-xl px-4 py-3 space-y-1.5">
                    <p className="flex items-start gap-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>
                        {order.userDetails.address}, {order.userDetails.city}
                      </span>
                    </p>
                    <p className="flex items-center gap-2 text-gray-700">
                      <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{order.userDetails.phone}</span>
                    </p>
                  </div>
                )}
              </div>

              {(order.subtotal !== undefined ||
                order.shipping !== undefined) && (
                <div className="mt-4 text-sm text-gray-600 space-y-1">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>
                      Rs. {Number(order.subtotal || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      Rs. {Number(order.shipping || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between font-extrabold text-gray-900 border-t pt-2">
                    <span>Total</span>
                    <span>Rs. {Number(order.total || 0).toLocaleString()}</span>
                  </div>
                </div>
              )}

              {order.status === "delivered" && order.receivedBy && (
                <div className="mt-4 p-3 bg-green-50 text-green-800 rounded-xl text-sm flex gap-2 items-center">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  Received by: <strong>{order.receivedBy}</strong>
                </div>
              )}

              {order.status === "cancelled" && order.cancelReason && (
                <div className="mt-4 p-3 bg-red-50 text-red-800 rounded-xl text-sm flex gap-2 items-center">
                  <XCircle className="w-4 h-4 shrink-0" />
                  Cancel Reason: <strong>{order.cancelReason}</strong>
                </div>
              )}

              {(order.status === "pending" ||
                order.status === "processing") && (
                <div className="mt-5 pt-4 border-t flex justify-end">
                  <button
                    onClick={() => openCancelModal(order)}
                    className="text-red-600 hover:text-red-800 text-sm font-bold px-4 py-2 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
                  >
                    Cancel Order
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {cancelModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-xl font-extrabold mb-2 text-gray-900">
              Cancel Order
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Are you sure you want to cancel this order? Please provide a
              reason.
            </p>
            <textarea
              className="w-full border border-gray-200 rounded-xl p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              rows="3"
              placeholder="e.g. Changed my mind, ordered by mistake..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            ></textarea>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-bold"
              >
                Close
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className={`px-4 py-2.5 text-white rounded-xl font-bold ${cancelling ? "bg-gray-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"}`}
              >
                {cancelling ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
