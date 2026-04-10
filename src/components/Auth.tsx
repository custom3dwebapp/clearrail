"use client";

import { useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Auth() {
  const [helperText, setHelperText] = useState<{
    error: boolean | null;
    text: string | null;
  }>({
    error: null,
    text: null,
  });
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleLogin = async (type: "LOGIN" | "REGISTER") => {
    const email = emailRef.current?.value;
    const password = passwordRef.current?.value;

    const { user, error } =
      type === "LOGIN"
        ? await supabase.auth.signIn({ email, password })
        : await supabase.auth.signUp({ email, password });

    if (error) {
      setHelperText({ error: true, text: error.message });
    } else if (!user && !error) {
      setHelperText({
        error: false,
        text: "An email has been sent to you for verification!",
      });
    }
  };

  const forgotPassword = async (e: React.MouseEvent) => {
    e.preventDefault();
    const email = prompt("Please enter your email:");

    if (email === null || email === "") {
      setHelperText({ error: true, text: "You must enter your email." });
    } else {
      const { error } = await supabase.auth.api.resetPasswordForEmail(email);
      if (error) {
        console.error("Error: ", error.message);
      } else {
        setHelperText({
          error: false,
          text: "Password recovery email has been sent.",
        });
      }
    }
  };

  return (
    <div>
      <div
        className={
          "w-full h-full border-black border-2 mx-auto mt-32 sm:h-auto sm:w-2/5 max-w-sm p-5 bg-white shadow flex flex-col text-base justify-center"
        }
      >
        <span
          className={
            "font-sans text-4xl text-center pb-2 mb-1 border-b mx-4 align-center"
          }
        >
          Login
        </span>
        <label className={"mt-3 mb-2 font-medium text-lg"} htmlFor={"email"}>
          <span className={"font-mono mr-1 text-red-400 text-xs"}>*</span>
          Email:
        </label>
        <input
          className={"bg-gray-100 border py-1 px-3"}
          type={"email"}
          name={"email"}
          ref={emailRef}
          required
        />
        <label
          className={"mt-3 mb-2 font-medium text-lg"}
          htmlFor={"password"}
        >
          <span className={"font-mono mr-1 text-red-400 text-xs"}>*</span>
          Password:
        </label>
        <input
          className={"bg-gray-100 border py-1 px-3"}
          type={"password"}
          name={"password"}
          ref={passwordRef}
          required
        />
        <span
          className={"text-xs mt-2 cursor-pointer self-end my-2"}
          onClick={forgotPassword}
        >
          Forgot Password?
        </span>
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
              onClick={() => handleLogin("LOGIN")}
              type="button"
              className="flex w-full justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-black hover:bg-gray-700 focus:outline-none focus:border-blue-700 focus:shadow-outline-blue active:bg-blue-700 transition duration-150 ease-in-out"
            >
              Sign In
            </button>
          </span>
        </div>
        <div className="mt-3">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full mx-1.5 border-t border-gray-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
