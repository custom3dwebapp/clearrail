interface SendQuoteEmailParams {
  to: string;
  html: string;
}

export async function sendQuoteEmail({
  to,
  html,
}: SendQuoteEmailParams): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to,
        subject: "Your ClearRail Glass Railing Quote",
        html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Email send failed:", data.error);
      return { success: false, error: data.error };
    }

    return { success: true };
  } catch (err) {
    console.error("Email send error:", err);
    return { success: false, error: "Network error" };
  }
}
