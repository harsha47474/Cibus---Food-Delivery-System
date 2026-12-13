import React, { useState } from "react";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [err, setErr] = useState("");

  // function to handle send otp function
  const handleSendOtp = async () => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/send-otp`,
        { email },
        { withCredentials: true },
      );
      setErr("");
      console.log(result);
    } catch (error) {
      setErr(error.response?.data?.message);
    }
  };

  // function to verify otp
  const handleVerifyOtp = async () => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/verify-otp`,
        { email, otp },
        { withCredentials: true },
      );
      setErr("");
      console.log(result);
    } catch (error) {
      setErr(error.response?.data?.message);
    }
  };

  // function to reset the password
  const handleResetPassword = async () => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/reset-password`,
        { email, password },
        { withCredentials: true },
      );

      console.log(result);
      navigate("/signin");
    } catch (error) {
      setErr(error.response?.data?.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (step == 1) {
      handleSendOtp();
      setStep(step + 1);
      return;
    }

    if (step == 2) {
      handleVerifyOtp();
      setStep(step + 1);
      return;
    }

    if (step == 3) {
      if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
      }
      handleResetPassword();
      setStep(step + 1);

      console.log("Reset password");
      return;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-(--bg-color) px-4">
      <div className="w-full max-w-sm rounded-lg border border-(--border-color) bg-white p-6">
        <h2 className="text-2xl font-semibold text-(--fg-color)">
          {step === 1 && "Forgot Password"}
          {step === 2 && "Verify OTP"}
          {step === 3 && "Reset Password"}
        </h2>

        <p className="mt-2 mb-6 text-sm text-gray-500">
          {step === 1 && "Enter your email to receive a verification code."}
          {step === 2 && "Enter the OTP sent to your email address."}
          {step === 3 && "Create a new password for your account."}
        </p>

        {/* Progress */}
        <div className="mb-6 flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full ${
                step >= s ? "bg-(--primary-color)" : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-(--border-color) px-3 py-2.5 text-sm outline-none focus:border-(--primary-color)"
            />
          )}

          {step === 2 && (
            <input
              type="text"
              required
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-md border border-(--border-color) px-3 py-2.5 text-sm outline-none focus:border-(--primary-color)"
            />
          )}

          {step === 3 && (
            <>
              <input
                type="password"
                required
                minLength={6}
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-(--border-color) px-3 py-2.5 text-sm outline-none focus:border-(--primary-color)"
              />

              <input
                type="password"
                required
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-md border border-(--border-color) px-3 py-2.5 text-sm outline-none focus:border-(--primary-color)"
              />
            </>
          )}

          <button
            type="submit"
            className="w-full rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-(--primary-hover)"
            onClick={handleSubmit}
          >
            {step === 1 && "Send OTP"}
            {step === 2 && "Verify OTP"}
            {step === 3 && "Reset Password"}
          </button>
        </form>

        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="mt-4 w-full text-center text-sm text-gray-500 hover:text-(--primary-color)"
          >
            Go back
          </button>
        )}
        {err & <p className="text-red-500 text-sm">{err}</p>}
      </div>
    </div>
  );
}
