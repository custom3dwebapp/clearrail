import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";
import { ResendOTPPasswordReset } from "./ResendOTPPasswordReset";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      reset: ResendOTPPasswordReset,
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
