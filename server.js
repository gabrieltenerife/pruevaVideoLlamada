import express from "express";
import { StreamClient } from "@stream-io/node-sdk";

const { STREAM_API_KEY, STREAM_API_SECRET, PORT = "3001" } = process.env;

if (!STREAM_API_KEY || !STREAM_API_SECRET) {
  throw new Error(
    "STREAM_API_KEY and STREAM_API_SECRET environment variables are required",
  );
}

const stream = new StreamClient(STREAM_API_KEY, STREAM_API_SECRET);
const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  next();
});

app.get("/api/token", (req, res) => {
  const userId = req.query.userId;

  if (typeof userId !== "string" || userId.trim() === "") {
    return res.status(400).json({ error: "userId is required" });
  }

  const token = stream.generateUserToken({
    user_id: userId,
    validity_in_seconds: 3600,
  });

  return res.json({ token });
});

app.listen(Number(PORT), () => {
  console.log(`Stream token server listening on http://localhost:${PORT}`);
});
