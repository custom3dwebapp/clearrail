"use client";

import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";

type Step = "signIn" | "signUp" | "forgot" | "resetVerify";

const allowRegister = process.env.NEXT_PUBLIC_ALLOW_REGISTER === "true";

export default function Auth() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [step, setStep] = useState<Step>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [helperText, setHelperText] = useState<{
    error: boolean | null;
    text: string | null;
  }>({ error: null, text: null });
  const [submitting, setSubmitting] = useState(false);

  const resetState = (nextStep: Step) => {
    setStep(nextStep);
    setHelperText({ error: null, text: null });
    setCode("");
    setNewPassword("");
    if (nextStep !== "resetVerify") {
      setPassword("");
    }
  };

  const handleSignIn = async () => {
    if (!email || !password) {
      setHelperText({ error: true, text: "Email and password required." });
      return;
    }
    setSubmitting(true);
    try {
      await signIn("password", { email, password, flow: "signIn" });
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign-in failed";
      setHelperText({ error: true, text: message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async () => {
    if (!email || !password) {
      setHelperText({ error: true, text: "Email and password required." });
      return;
    }
    setSubmitting(true);
    try {
      await signIn("password", { email, password, flow: "signUp" });
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed";
      setHelperText({ error: true, text: message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendResetCode = async () => {
    if (!email) {
      setHelperText({ error: true, text: "Enter your email." });
      return;
    }
    setSubmitting(true);
    try {
      await signIn("password", { email, flow: "reset" });
      setHelperText({
        error: false,
        text: "Check your email for the 6-digit reset code.",
      });
      setStep("resetVerify");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to send reset code";
      setHelperText({ error: true, text: message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndReset = async () => {
    if (!code || !newPassword) {
      setHelperText({ error: true, text: "Code and new password required." });
      return;
    }
    setSubmitting(true);
    try {
      await signIn("password", {
        email,
        code,
        newPassword,
        flow: "reset-verification",
      });
      router.push("/dashboard");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to reset password";
      setHelperText({ error: true, text: message });
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    step === "signIn"
      ? "Login"
      : step === "signUp"
        ? "Register"
        : step === "forgot"
          ? "Reset Password"
          : "Enter Code";

  return (
    <div>
      <div className="w-full h-full border-black border-2 mx-auto mt-32 sm:h-auto sm:w-2/5 max-w-sm p-5 bg-white shadow flex flex-col text-base justify-center">
        <span className="font-sans text-4xl text-center pb-2 mb-1 border-b mx-4 align-center">
          {title}
        </span>

        {(step === "signIn" || step === "signUp" || step === "forgot") && (
          <>
            <label className="mt-3 mb-2 font-medium text-lg" htmlFor="email">
              <span className="font-mono mr-1 text-red-400 text-xs">*</span>
              Email:
            </label>
            <input
              className="bg-gray-100 border py-1 px-3"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </>
        )}

        {(step === "signIn" || step === "signUp") && (
          <>
            <label className="mt-3 mb-2 font-medium text-lg" htmlFor="password">
              <span className="font-mono mr-1 text-red-400 text-xs">*</span>
              Password:
            </label>
            <input
              className="bg-gray-100 border py-1 px-3"
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </>
        )}

        {step === "resetVerify" && (
          <>
            <p className="mt-3 text-sm text-gray-600">
              Code sent to <strong>{email}</strong>
            </p>
            <label className="mt-3 mb-2 font-medium text-lg" htmlFor="code">
              <span className="font-mono mr-1 text-red-400 text-xs">*</span>
              Reset code:
            </label>
            <input
              className="bg-gray-100 border py-1 px-3 font-mono tracking-widest"
              type="text"
              inputMode="numeric"
              maxLength={6}
              name="code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              required
            />
            <label className="mt-3 mb-2 font-medium text-lg" htmlFor="newPassword">
              <span className="font-mono mr-1 text-red-400 text-xs">*</span>
              New password:
            </label>
            <input
              className="bg-gray-100 border py-1 px-3"
              type="password"
              name="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </>
        )}

        {step === "signIn" && (
          <button
            type="button"
            className="text-xs mt-2 cursor-pointer self-end my-2 text-blue-600 hover:text-blue-800"
            onClick={() => resetState("forgot")}
          >
            Forgot Password?
          </button>
        )}

        {!!helperText.text && (
          <div
            className={`border px-1 py-2 my-2 text-center text-sm ${
              helperText.error
                ? "bg-red-100 border-red-300 text-red-400"
                : "bg-green-100 border-green-300 text-green-500"
            }`}
          >
            {helperText.text}
          </div>
        )}

        <div className="mt-2 flex">
          <span className="block w-full mx-1.5 rounded-md shadow-sm">
            <button
              onClick={
                step === "signIn"
                  ? handleSignIn
                  : step === "signUp"
                    ? handleSignUp
                    : step === "forgot"
                      ? handleSendResetCode
                      : handleVerifyAndReset
              }
              disabled={submitting}
              type="button"
              className="flex w-full justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-black hover:bg-gray-700 focus:outline-none disabled:opacity-50 transition duration-150 ease-in-out"
            >
              {submitting
                ? "..."
                : step === "signIn"
                  ? "Sign In"
                  : step === "signUp"
                    ? "Register"
                    : step === "forgot"
                      ? "Send Reset Code"
                      : "Reset Password"}
            </button>
          </span>
        </div>

        {step !== "signIn" && (
          <button
            type="button"
            className="mt-3 text-xs text-gray-500 hover:text-gray-700"
            onClick={() => resetState("signIn")}
          >
            ← Back to sign in
          </button>
        )}

        {step === "signIn" && allowRegister && (
          <button
            type="button"
            className="mt-3 text-xs text-gray-500 hover:text-gray-700"
            onClick={() => resetState("signUp")}
          >
            Need an account? Register
          </button>
        )}
      </div>
    </div>
  );
}
