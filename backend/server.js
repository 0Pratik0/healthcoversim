// server.js
const express = require("express");
const cors = require("cors");
const quotesRouter = require("./routes/quotes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api/quotes", quotesRouter);

app.get("/api/health", (req, res) => res.json({ ok: true }));

// Basic 500-guard so a thrown error returns JSON, not a crash / HTML stack trace.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

app.listen(PORT, () => {
  console.log(`HealthCoverSim API running on http://localhost:${PORT}`);
});
