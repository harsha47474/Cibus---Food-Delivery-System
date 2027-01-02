import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { Link, useNavigate } from "react-router-dom";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { ClipLoader } from "react-spinners";
import { useDispatch } from "react-redux";
import { auth } from "../../../utils/firebase";
import {
  useLoginMutation,
  useGoogleAuthMutation,
} from "../../app/api/baseApi";
import { setCredentials } from "./authSlice";
import { getRoleHomePath } from "./ProtectedRoute";

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState("");

  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  const [googleAuth, { isLoading: isGoogleLoading }] = useGoogleAuthMutation();
  const loading = isLoggingIn || isGoogleLoading;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      const res = await login({ email, password }).unwrap();
      dispatch(
        setCredentials({
          user: res.data.user,
          accessToken: res.data.accessToken,
        })
      );
      navigate(getRoleHomePath(res.data.user.role), { replace: true });
    } catch (error) {
      setErr(error?.data?.message || "Invalid email or password");
    }
  };

  const handleGoogleLogin = async () => {
    setErr("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();

      const res = await googleAuth({ idToken }).unwrap();
      dispatch(
        setCredentials({
          user: res.data.user,
          accessToken: res.data.accessToken,
        })
      );
      navigate(getRoleHomePath(res.data.user.role), { replace: true });
    } catch (error) {
      setErr(error?.data?.message || error.message || "Google login failed");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-6 bg-(--bg-color) text-(--fg-color)">
      <div className="w-full max-w-md rounded-[10px] border border-(--border-color) bg-(--card-color) px-7 py-8 shadow-sm">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-(--primary-color)">Cibus</h1>
          <h2 className="text-xl font-semibold tracking-tight text-(--fg-color)">
            Welcome back
          </h2>
          <p className="mt-1.5 text-sm text-(--muted-text)">
            Sign in to your account to continue.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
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
            <label className="block text-sm font-medium mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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

          {err && (
            <p className="text-xs font-medium text-(--error-color)">{err}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-(--primary-color) py-2.5 text-sm font-semibold text-white hover:bg-(--primary-hover) transition disabled:opacity-60 flex items-center justify-center"
          >
            {loading ? <ClipLoader size={18} color="#ffffff" /> : "Sign In"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-(--border-color)" />
          <span className="text-xs text-(--muted-text)">OR</span>
          <div className="h-px flex-1 bg-(--border-color)" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full rounded-lg border border-(--border-color) bg-(--card-color) py-2.5 text-sm font-medium text-(--fg-color) hover:bg-(--bg-color) transition flex items-center justify-center gap-2"
        >
          <FcGoogle size={18} />
          Continue with Google
        </button>

        <p className="mt-5 text-center text-xs text-(--muted-text)">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="text-(--primary-color) hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
