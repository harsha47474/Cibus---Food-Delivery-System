import React, { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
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
export default function Signup() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  //tracking the states of fields
  const [fullName, setFUllName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("user");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signup`,
        {
          fullName,
          email,
          password,
          mobile: phone,
          role,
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

  // google auth
  const handleGoogleAuth = async () => {
    setLoading(true);
    setErr("");
    if (phone.trim().length < 10) {
      setLoading(false);
      return setErr("Mobile Number is required for google signup");
    }

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const { data } = await axios.post(
        `${serverUrl}/api/auth/google-auth`,
        {
          fullName: result.user.displayName,
          email: result.user.email,
          role,
          phone,
        },
        { withCredentials: true },
      );
      dispatch(setUserData(data));
    } catch (error) {
      setErr(
        error.response?.data?.message ||
          error.message ||
          "Google sign up failed",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-6 bg-(--bg-color) text-(--fg-color)">
      <div className="w-full max-w-95 rounded-[10px] border border-(--border-color) bg-(--card-color) px-7 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-(--primary-color)">Cibus</h1>
          <h1 className="text-xl font-semibold tracking-tight text-(--fg-color)/60">
            Create an account
          </h1>
          <p className="mt-1.5 text-sm text-(--fg-color)/65">
            Enter your details to get started.
          </p>
        </div>

        <form onSubmit={handleSignUp} className="flex flex-col gap-4">
          {/* Full name */}
          <div className="flex flex-col gap-1.5">
            <label
              for="name"
              className="text-[13px] font-medium text-(--fg-color)"
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              required
              onChange={(e) => {
                setFUllName(e.target.value);
              }}
              className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2.5 text-sm text-(--fg-color) outline-none transition-colors focus:border-(--primary-color) focus:bg-(--card-color)"
            />
          </div>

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
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              required
              placeholder="you@example.com"
              className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2.5 text-sm text-(--fg-color) outline-none transition-colors focus:border-(--primary-color) focus:bg-(--card-color)"
            />
          </div>

          {/* Mobile */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mobile"
              className="text-[13px] font-medium text-(--fg-color)"
            >
              Mobile
            </label>
            <PhoneInput
              defaultCountry="in"
              value={phone}
              onChange={(phone) => setPhone(phone)}
              inputClassName="!w-full !rounded-md !border !border-(--border-color) !bg-(--muted-color) !px-3 !py-2.5 !text-sm !text-(--fg-color) !outline-none !transition-colors !focus:border-(--primary-color) !focus:bg-(--card-color)"
              countrySelectorStyleProps={{
                buttonClassName:
                  "!rounded-md !border !border-(--border-color) !bg-(--muted-color) px-3 !py-2.5 !text-sm !text-(--fg-color) !outline-none !transition-colors !focus:border-(--primary-color) !focus:bg-(--card-color)",
              }}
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
                onChange={(e) => setPassword(e.target.value)}
                required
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

          {/* ROLES */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="role"
              className="text-[13px] font-medium text-(--fg-color)"
            >
              Role
            </label>
            <div className="relative flex gap-2">
              {["user", "owner", "deliveryBoy"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex-1 rounded-lg border px-3 py-1 text-sm font-medium capitalize transition-colors ${
                    role === r
                      ? "border-(--primary-color) bg-(--primary-color)/10 text-(--primary-color)"
                      : "border-(--border-color) text-(--fg-color) hover:bg-(--bg-color)"
                  }`}
                >
                  {r === "deliveryBoy" ? "Delivery Boy" : r}
                </button>
              ))}
            </div>
          </div>

          {/* SUbmit button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-1.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-(--primary-hover)"
          >
            {loading ? <ClipLoader color="#fff" size={20} /> : "Sign Up"}
          </button>
          {err && <p className="text-red-500 text-sm">{err}</p>}

          {/* Google sign up button */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-md border border-(--border-color) bg-white px-4 py-2.5 text-sm font-medium text-(--fg-color) transition-colors hover:bg-gray-50"
          >
            <FcGoogle className="text-xl" />
            <span>Sign up with Google</span>
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-(--fg-color)/75">
          Already have an account?{" "}
          <a
            className="font-medium text-(--primary-color) hover:underline"
            onClick={() => navigate("/signin")}
          >
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
