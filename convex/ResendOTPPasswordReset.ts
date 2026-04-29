import Resend from "@auth/core/providers/resend";
import { Resend as ResendAPI } from "resend";

function generateOtp(): string {
  const buf = new Uint8Array(4);
  crypto.getRandomValues(buf);
  const num = (buf[0] << 24) | (buf[1] << 16) | (buf[2] << 8) | buf[3];
  return (Math.abs(num) % 1000000).toString().padStart(6, "0");
}

export const ResendOTPPasswordReset = Resend({
  id: "resend-otp",
  apiKey: process.env.RESEND_API_KEY,
  async generateVerificationToken() {
    return generateOtp();
  },
  async sendVerificationRequest({ identifier: email, provider, token }) {
    const resend = new ResendAPI(provider.apiKey);
    const { error } = await resend.emails.send({
      from: "Clearrail <noreply@clearrail.ca>",
      to: [email],
      subject: "Reset your Clearrail password",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
          <h2 style="color: #111; margin-bottom: 16px;">Reset your password</h2>
          <p style="color: #555; line-height: 1.5;">
            Use the code below to reset your Clearrail password. It expires in 15 minutes.
          </p>
          <div style="margin: 24px 0; padding: 20px; background: #f5f5f5; border-radius: 8px; text-align: center;">
            <span style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #111; font-family: monospace;">${token}</span>
          </div>
          <p style="color: #888; font-size: 13px;">
            If you didn't request this, you can safely ignore this email.
          </p>
        </div>
      `,
    });
    if (error) {
      throw new Error(`Failed to send reset email: ${JSON.stringify(error)}`);
    }
  },
});
