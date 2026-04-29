"use client";

import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";

export default function Auth() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [helperText, setHelperText] = useState<{
    error: boolean | null;
    text: string | null;
  }>({ error: null, text: null });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      setHelperText({ error: true, text: "Email and password required." });
      return;
    }
    setSubmitting(true);
    try {
      await signIn("password", { email, password, flow });
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setHelperText({ error: true, text: message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="w-full h-full border-black border-2 mx-auto mt-32 sm:h-auto sm:w-2/5 max-w-sm p-5 bg-white shadow flex flex-col text-base justify-center">
        <span className="font-sans text-4xl text-center pb-2 mb-1 border-b mx-4 align-center">
          {flow === "signIn" ? "Login" : "Register"}
        </span>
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
              onClick={handleSubmit}
              disabled={submitting}
              type="button"
              className="flex w-full justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-black hover:bg-gray-700 focus:outline-none disabled:opacity-50 transition duration-150 ease-in-out"
            >
              {submitting ? "..." : flow === "signIn" ? "Sign In" : "Register"}
            </button>
          </span>
        </div>
        <button
          type="button"
          className="mt-3 text-xs text-gray-500 hover:text-gray-700"
          onClick={() => {
            setFlow(flow === "signIn" ? "signUp" : "signIn");
            setHelperText({ error: null, text: null });
          }}
        >
          {flow === "signIn"
            ? "Need an account? Register"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
