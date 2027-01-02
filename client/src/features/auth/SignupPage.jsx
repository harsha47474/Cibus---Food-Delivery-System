import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { Link } from "react-router-dom";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { ClipLoader } from "react-spinners";
import { auth } from "../../../utils/firebase";
import {
  useSignupMutation,
  useGoogleAuthMutation,
} from "../../app/api/baseApi";

const ROLE_OPTIONS = [
  { value: "CUSTOMER", label: "Customer" },
  { value: "OWNER", label: "Restaurant Owner" },
  { value: "DELIVERY", label: "Delivery Partner" },
];

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("CUSTOMER");
  const [err, setErr] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [signup, { isLoading: isSigningUp }] = useSignupMutation();
  const [googleAuth, { isLoading: isGoogleLoading }] = useGoogleAuthMutation();
  const loading = isSigningUp || isGoogleLoading;

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErr("");
    setSuccessMsg("");

    try {
      const res = await signup({ name, email, password, phone, role }).unwrap();
      setSuccessMsg(res.message || "Account created successfully!");
    } catch (error) {
      setErr(error?.data?.message || "Something went wrong");
    }
  };

  const handleGoogleAuth = async () => {
    setErr("");
    setSuccessMsg("");

    if (phone.trim().length < 10) {
      return setErr("Phone number is required for Google signup");
    }

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      const res = await googleAuth({
        idToken,
        phone,
        role,
      }).unwrap();
      setSuccessMsg(res.message || "Google account registered!");
    } catch (error) {
      setErr(error?.data?.message || error.message || "Google sign up failed");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-6 bg-(--bg-color) text-(--fg-color)">
      <div className="w-full max-w-md rounded-[10px] border border-(--border-color) bg-(--card-color) px-7 py-8 shadow-sm">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-(--primary-color)">Cibus</h1>
          <h2 className="text-xl font-semibold tracking-tight text-(--fg-color)">
            Create an account
          </h2>
          <p className="mt-1.5 text-sm text-(--muted-text)">
            Enter your details to get started.
          </p>
        </div>

        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <PhoneInput
              defaultCountry="in"
              value={phone}
              onChange={(val) => setPhone(val)}
              inputClassName="!w-full !rounded-r-lg !border-(--border-color) !text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 pr-10 text-sm outline-none focus:border-(--primary-color)"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2.5 text-(--muted-text)"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Role</label>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRole(opt.value)}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                    role === opt.value
                      ? "border-(--primary-color) bg-(--muted-color) text-(--primary-color)"
                      : "border-(--border-color) text-(--muted-text) hover:bg-(--bg-color)"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {err && (
            <p className="text-xs font-medium text-(--error-color)">{err}</p>
          )}
          {successMsg && (
            <p className="text-xs font-medium text-(--success-color)">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-(--primary-color) py-2.5 text-sm font-semibold text-white hover:bg-(--primary-hover) transition disabled:opacity-60 flex items-center justify-center"
          >
            {loading ? <ClipLoader size={18} color="#ffffff" /> : "Sign Up"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-(--border-color)" />
          <span className="text-xs text-(--muted-text)">OR</span>
          <div className="h-px flex-1 bg-(--border-color)" />
        </div>

        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={loading}
          className="w-full rounded-lg border border-(--border-color) bg-(--card-color) py-2.5 text-sm font-medium text-(--fg-color) hover:bg-(--bg-color) transition flex items-center justify-center gap-2"
        >
          <FcGoogle size={18} />
          Continue with Google
        </button>

        <p className="mt-5 text-center text-xs text-(--muted-text)">
          <Link to="/" className="text-(--primary-color) hover:underline">
            Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}
