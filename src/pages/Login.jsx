import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Package, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(!location.state?.isSignup);

  useEffect(() => {
    if (location.state?.isSignup !== undefined) {
      setIsLogin(!location.state.isSignup);
    }
  }, [location.state]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const saveUserToFirestore = async (firebaseUser, extraData = {}) => {
    const { doc, getDoc, setDoc } = await import("firebase/firestore");
    const { db } = await import("../firebase");

    const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
    if (!userDoc.exists()) {
      await setDoc(doc(db, "users", firebaseUser.uid), {
        email: firebaseUser.email,
        role:
          firebaseUser.email.toLowerCase() ===
          import.meta.env.VITE_ADMIN_EMAIL?.toLowerCase()
            ? "admin"
            : "customer",
        createdAt: new Date().toISOString(),
        ...extraData,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const trimmedEmail = email.trim();

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          trimmedEmail,
          password,
        );
        await saveUserToFirestore(userCredential.user);
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password,
        );
        await saveUserToFirestore(userCredential.user);
      }
      navigate("/");
    } catch (err) {
      console.error("Auth Error:", err);
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError(
          "Invalid email or password. If you don't have an account, please click 'Sign Up' below.",
        );
      } else if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please log in instead.");
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak. It should be at least 6 characters.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/too-many-requests") {
        setError(
          "Too many failed attempts. Please wait a few minutes and try again, or use Forgot Password.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccess("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError(
        "Please type your email address above first, then click Forgot Password.",
      );
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setSuccess(
        "Password reset link has been sent to your email. Please check your inbox and spam folder.",
      );
    } catch (err) {
      console.error("Password Reset Error:", err);
      if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please wait a few minutes and try again.");
      } else {
        setError(
          "Could not send the reset link. Please check your email and try again.",
        );
      }
    } finally {
      setResetLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    try {
      if (
        !import.meta.env.VITE_FIREBASE_API_KEY ||
        import.meta.env.VITE_FIREBASE_API_KEY === "YOUR_API_KEY"
      ) {
        setError(
          "Firebase API Key is missing! Please add your keys to the .env file.",
        );
        return;
      }

      googleProvider.setCustomParameters({ prompt: "select_account" });
      const userCredential = await signInWithPopup(auth, googleProvider);
      await saveUserToFirestore(userCredential.user, {
        name: userCredential.user.displayName || "",
      });

      navigate("/");
    } catch (err) {
      console.error("Google Auth Error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setError("Popup was closed before completing login. Please try again.");
      } else if (err.code === "auth/invalid-api-key") {
        setError("Invalid Firebase API Key. Please check your .env file.");
      } else {
        setError("Google Login Failed. Please try again.");
      }
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError("");
    setSuccess("");
    setShowPassword(false);
  };

  return (
    <div className="bg-gradient-to-br from-blue-100 via-white to-purple-100 flex items-center justify-center px-4 py-12">
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-4 rounded-3xl text-white shadow-lg shadow-blue-200 mb-3">
            <Package className="w-8 h-8" />
          </div>
          <p className="text-xl font-extrabold text-gray-900">
            Zeptic
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Store
            </span>
          </p>
        </div>

        <h2 className="text-2xl font-extrabold text-center text-gray-900 mb-2">
          {isLogin ? "Welcome Back" : "Create an Account"}
        </h2>
        <p className="text-center text-sm text-gray-500 mb-6">
          {isLogin
            ? "Login to track your orders and shop faster."
            : "Sign up to place orders and track delivery."}
        </p>

        <div className="grid grid-cols-2 gap-1 bg-gray-100 rounded-full p-1 mb-6">
          <button
            type="button"
            onClick={() => {
              if (!isLogin) switchMode();
            }}
            className={`py-2.5 rounded-full font-bold text-sm transition-all ${
              isLogin
                ? "bg-white text-blue-600 shadow"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              if (isLogin) switchMode();
            }}
            className={`py-2.5 rounded-full font-bold text-sm transition-all ${
              !isLogin
                ? "bg-white text-blue-600 shadow"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-3.5 rounded-2xl text-sm mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-100 text-green-700 p-3.5 rounded-2xl text-sm mb-4">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                className="w-full px-4 py-3.5 pr-12 bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {isLogin && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={resetLoading}
                className="text-sm text-blue-600 hover:underline font-semibold disabled:opacity-50"
              >
                {resetLoading ? "Sending link..." : "Forgot Password?"}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white font-bold py-3.5 px-4 rounded-full transition-all shadow-md ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 shadow-blue-200"}`}
          >
            {loading ? "Please wait..." : isLogin ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white text-gray-500">
                Or continue with
              </span>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="mt-4 w-full bg-white border border-gray-200 text-gray-700 font-bold py-3.5 px-4 rounded-full flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              className="w-5 h-5"
              alt="Google"
            />
            Google
          </button>
        </div>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-600">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
          </span>
          <button
            onClick={switchMode}
            className="text-blue-600 hover:underline font-bold"
          >
            {isLogin ? "Sign Up" : "Log In"}
          </button>
        </div>
      </div>
    </div>
  );
}
