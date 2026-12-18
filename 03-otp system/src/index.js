import express from "express";
import Redis from "ioredis";

/* 
Production grade otp structure:
{
  "otp:<phone_number>": {
    "otp": "<generated_otp>",
    "attempts": 0,
    "maxAttempts": 3,
    "createdAt": "<timestamp>",
    "lastAttemptAt": "<timestamp>",
    "expiresAt": "<timestamp>",
    "blockedUntil": "<timestamp>"
  }
} 

*/

const app = express();
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.use(express.json());

function getOTPKey(phoneNumber) {
  return `otp:${phoneNumber}`;
}

app.post("/otp", async (req, res) => {
  const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: "Phone number is required" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpKey = getOTPKey(phoneNumber);

    await redis.set(otpKey, otp, "EX", 30); // Store OTP for 30 seconds

    res.json({ message: "OTP sent successfully" , otp});
});

app.post("/verify", async (req, res) => {
  const { phoneNumber, otp } = req.body;    
  if(!phoneNumber || !otp) {
    return res.status(400).json({ error: "Phone number and OTP are required" });
  }

  const otpKey = getOTPKey(phoneNumber);
  const storedOTP = await redis.get(otpKey);

  if (!storedOTP) {
    return res.status(400).json({ error: "Invalid or expired OTP" });
  }

  if (storedOTP !== otp) {
    return res.status(400).json({ error: "Invalid OTP" });
  }

  await redis.del(otpKey); // Remove the used OTP
  res.json({ message: "OTP verified successfully" });
});

app.get("/otp/:phoneNumber/ttl", async (req, res) => {
  const { phoneNumber } = req.params;
  const otpKey = getOTPKey(phoneNumber);
  const ttl = await redis.ttl(otpKey);

  if (ttl === -2) {
    return res.status(404).json({ error: "OTP not found" });
  }

  res.json({ ttl });
});

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the OTP service. Use /otp to generate an OTP and /verify to verify it." });
});

app.listen(3000, () => {
  console.log("OTP service is running on http://localhost:3000");
});