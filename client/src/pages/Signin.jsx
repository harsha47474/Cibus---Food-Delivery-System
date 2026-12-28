import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { auth } from "../../utils/firebase";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { ClipLoader } from "react-spinners";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

// main function
export default function Signin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  //tracking the states of fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signin`,
        {
          email,
          password,
        },
        { withCredentials: true },
      );
      dispatch(setUserData(result.data.user ?? result.data));
    } catch (error) {
      setErr(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErr("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const { data } = await axios.post(
        `${serverUrl}/api/auth/google-auth`,
        {
          email: result.user.email,
        },
        { withCredentials: true },
      );
      dispatch(setUserData(data));
    } catch (error) {
      setErr(
        error.response?.data?.message ||
          error.message ||
          "Google sign in failed",
      );
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-6 bg-(--bg-color) text-(--fg-color)">
      <div className="w-full max-w-95 rounded-[10px] border border-(--border-color) bg-(--card-color) px-7 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-(--primary-color)">Cibus</h1>
          <h1 className="text-xl font-semibold tracking-tight text-(--fg-color)/60">
            Sign In to your account
          </h1>
          <p className="mt-1.5 text-sm text-(--fg-color)/65">
            Enter your details to get started.
          </p>
        </div>

        <form onSubmit={handleSignIn} className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-[13px] font-medium text-(--fg-color)"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              placeholder="you@example.com"
              className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2.5 text-sm text-(--fg-color) outline-none transition-colors focus:border-(--primary-color) focus:bg-(--card-color)"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-[13px] font-medium text-(--fg-color)"
            >
              Password
            </label>
            <div className="flex relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2.5 text-sm text-(--fg-color) outline-none transition-colors focus:border-(--primary-color) focus:bg-(--card-color)"
              />
              <div
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-(--fg-color)/65 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </div>
            </div>
          </div>
          <div className="text-sm text-right">
            <a
              onClick={() => navigate("/forgot-password")}
              className="font-medium text-(--primary-color) hover:underline"
            >
              Forgot password
            </a>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-1.5 w-full cursor-pointer flex items-center justify-center gap-2 rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-(--primary-hover)"
          >
            {loading ? <ClipLoader color="#fff" size={20} /> : "Sign In"}
          </button>
          {err && <p className="text-red-500 text-sm">{err}</p>}

          {/* Google sign up button */}
          <button
            type="button"
            onClick={() => {
              handleGoogleAuth();
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-md border border-(--border-color) bg-white px-4 py-2.5 text-sm font-medium text-(--fg-color) transition-colors hover:bg-gray-50"
          >
            <FcGoogle className="text-xl" />
            <span>Sign in with Google</span>
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-(--fg-color)/75">
          Don't have an account?{" "}
          <a
            className="font-medium text-(--primary-color) hover:underline"
            onClick={() => navigate("/signup")}
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
