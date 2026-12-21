import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";
import { scrypt } from "hash-wasm";
import { ResendOTPPasswordReset } from "./ResendOTPPasswordReset";

// Password hashing.
//
// The library's default (lucia `Scrypt`, pure JavaScript) runs inside a Convex
// mutation, which has a 1 second limit, and it went over that limit: sign-in
// and password reset failed with "Function execution timed out".
//
// This does the same scrypt in WebAssembly, with lucia's exact parameters and
// stored format (`<salt hex>:<key hex>`), so every password already stored
// keeps working and new hashes stay readable by lucia.
const encoder = new TextEncoder();

async function scryptKey(password: string, salt: string): Promise<string> {
  return scrypt({
    password: encoder.encode(password.normalize("NFKC")),
    salt: encoder.encode(salt),
    costFactor: 16384,
    blockSize: 16,
    parallelism: 1,
    hashLength: 64,
    outputType: "hex",
  });
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const passwordCrypto = {
  async hashSecret(password: string) {
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    return `${salt}:${await scryptKey(password, salt)}`;
  },
  async verifySecret(password: string, hash: string) {
    const parts = hash.split(":");
    if (parts.length !== 2) return false;
    const [salt, key] = parts;
    return constantTimeEqual(await scryptKey(password, salt), key.toLowerCase());
  },
};

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      reset: ResendOTPPasswordReset,
      crypto: passwordCrypto,
      profile(params) {
        const flow = (params.flow as string | undefined) ?? "signIn";
        if (flow === "signUp" && process.env.ALLOW_SIGNUP !== "true") {
          throw new Error("Registration is currently disabled.");
        }
        return { email: params.email as string };
      },
    }),
  ],
});
