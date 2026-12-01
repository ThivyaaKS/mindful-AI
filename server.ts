import "dotenv/config";
import express from "express";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "12mb" }));

// Ephemeral in-memory sandbox payment sessions (server-verified, never trusted blindly from client)
const pendingSandboxPayments = new Map<string, { amountInr: number; createdAt: number }>();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Capability & integration status (never exposes secrets)
app.get("/api/config/status", (_req, res) => {
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");
  const razorpayConfigured = Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());
  res.json({
    geminiConfigured,
    razorpayConfigured,
    razorpayMode: razorpayConfigured ? "live_or_configured_test" : "test_sandbox",
    smsProviderConfigured: false,
    whatsappProviderConfigured: false,
  });
});

// Server-side Gemini photo analysis, restoration preset & caption generator
app.post("/api/gemini/analyze-photo", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to activate AI Photo Enhancement.",
        requiresConfiguration: true,
      });
      return;
    }

    const { imageBase64, mimeType, occasion } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      occasion?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== "string") {
      res.status(400).json({ error: "Please upload or select a photo first." });
      return;
    }

    const cleanBase64 = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
    const safeMime = mimeType && mimeType.startsWith("image/") ? mimeType : "image/jpeg";

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: safeMime,
              data: cleanBase64,
            },
          },
          {
            text: `You are the Master Photo Curator & Retoucher at MINDFUL MEMORIES ("Creating Smiles, Preserving Relationships").
Analyze this photograph for printing in a luxury walnut frame, heirloom album, or Polaroid keepsake. Occasion context: ${occasion || "General Memory Preservation"}.
Provide:
1. Calibrated canvas retouching adjustments (brightness: 80-130 where 100 is neutral, contrast: 85-135 where 100 is neutral, saturation: 75-130 where 100 is neutral, warmth: -20 to 25, sharpness: 0 to 100).
2. Best matching MINDFUL MEMORIES filter name from: ["Classic", "Vintage", "Warm", "Cinematic", "Polaroid", "Aesthetic", "Soft Pastel", "Black & White"].
3. Best matching relationship collection from: ["The Family Collection", "Dad's Little Princess", "Mom's Little Prince", "My Teacher / Mentor", "Friends Forever", "Campus Memories", "Travel & Tour Memories", "Signature Collection"].
4. Quality & restoration assessment for high-DPI printing.
5. Three warm, emotional captions suitable for engraving or Polaroid ink.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            brightness: { type: Type.NUMBER },
            contrast: { type: Type.NUMBER },
            saturation: { type: Type.NUMBER },
            warmth: { type: Type.NUMBER },
            sharpness: { type: Type.NUMBER },
            recommendedFilter: { type: Type.STRING },
            recommendedCollection: { type: Type.STRING },
            recommendedProduct: { type: Type.STRING },
            restorationNotes: { type: Type.STRING },
            captions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const text = (response.text ?? "{}").trim();
    const parsed = JSON.parse(text);
    res.json({ success: true, analysis: parsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gemini photo analysis failed.";
    res.status(500).json({ error: message });
  }
});

// Server-side Gemini memory captions & gift message generator
app.post("/api/gemini/captions", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable AI captions.",
        requiresConfiguration: true,
      });
      return;
    }

    const { occasion, recipient, tone } = req.body as {
      occasion?: string;
      recipient?: string;
      tone?: string;
    };

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Write 4 heartfelt, concise gift-card / album-cover captions for MINDFUL MEMORIES.
Occasion: ${occasion || "Memories"}
Recipient: ${recipient || "Loved Ones"}
Tone: ${tone || "Warm, timeless, emotional"}
Each caption must be under 160 characters.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            captions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json({ success: true, captions: parsed.captions || [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Caption generation failed.";
    res.status(500).json({ error: message });
  }
});

// Razorpay / Test Sandbox order creation
app.post("/api/payments/create-order", async (req, res) => {
  try {
    const { amountInr, orderRef, method } = req.body as {
      amountInr?: number;
      orderRef?: string;
      method?: string;
    };

    if (typeof amountInr !== "number" || amountInr <= 0 || !orderRef) {
      res.status(400).json({ error: "Valid amountInr and orderRef are required." });
      return;
    }

    const rzpKeyId = process.env.RAZORPAY_KEY_ID?.trim();
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (rzpKeyId && rzpKeySecret) {
      const authHeader = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString("base64");
      const rzpResponse = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: Math.round(amountInr * 100),
          currency: "INR",
          receipt: orderRef,
        }),
      });
      if (!rzpResponse.ok) {
        const errBody = await rzpResponse.text();
        res.status(502).json({ error: `Razorpay API error: ${errBody}` });
        return;
      }
      const rzpOrder = (await rzpResponse.json()) as { id: string; amount: number; currency: string };
      res.json({
        mode: "razorpay",
        keyId: rzpKeyId,
        razorpayOrderId: rzpOrder.id,
        amountInr,
        method: method || "UPI",
      });
      return;
    }

    // Razorpay Test Sandbox Mode (clearly labeled, server-tracked session)
    const sandboxOrderId = `rzp_test_${crypto.randomBytes(6).toString("hex")}`;
    pendingSandboxPayments.set(sandboxOrderId, { amountInr, createdAt: Date.now() });
    res.json({
      mode: "test_sandbox",
      razorpayOrderId: sandboxOrderId,
      amountInr,
      method: method || "UPI",
      notice: "Running in Razorpay Test Mode until RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are configured.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Payment initialization failed.";
    res.status(500).json({ error: message });
  }
});

// Server-side Payment Verification (never trust a bare frontend success message)
app.post("/api/payments/verify", (req, res) => {
  const {
    mode,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    simulateFailure,
  } = req.body as {
    mode?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    simulateFailure?: boolean;
  };

  if (simulateFailure) {
    res.status(402).json({ verified: false, error: "Payment declined by test gateway simulation." });
    return;
  }

  const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (mode === "razorpay" && rzpKeySecret) {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({ verified: false, error: "Missing Razorpay signature parameters." });
      return;
    }
    const expected = crypto
      .createHmac("sha256", rzpKeySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");
    if (expected !== razorpaySignature) {
      res.status(400).json({ verified: false, error: "Razorpay signature verification failed." });
      return;
    }
    res.json({
      verified: true,
      paymentStatus: "paid_verified",
      paymentRef: razorpayPaymentId,
    });
    return;
  }

  // Test Sandbox server verification
  if (!razorpayOrderId || !pendingSandboxPayments.has(razorpayOrderId)) {
    res.status(400).json({ verified: false, error: "Invalid or expired test payment session." });
    return;
  }
  pendingSandboxPayments.delete(razorpayOrderId);
  res.json({
    verified: true,
    paymentStatus: "paid_test_mode",
    paymentRef: `pay_test_${crypto.randomBytes(5).toString("hex")}`,
  });
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MINDFUL MEMORIES server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
