// routes/quotes.js
const express = require("express");
const db = require("../db");
const { calculateQuote, validateQuote } = require("../calculateQuote");

const router = express.Router();

// Fields we accept from the client. Keeps req.body from injecting
// unexpected columns straight into SQL.
const FIELDS = [
  "customer_name",
  "cover_type",
  "applicant1_age",
  "applicant1_cover_history",
  "applicant2_age",
  "applicant2_cover_history",
  "hospital_cover",
  "extras_cover",
  "payment_frequency",
  "annual_discount",
  "notes",
];

function pickFields(body) {
  const out = {};
  for (const f of FIELDS) out[f] = body[f] ?? null;

  // Single cover never has a second applicant — force these to NULL
  // regardless of what the client sent, per the spec's null-check rule.
  if (out.cover_type === "Single") {
    out.applicant2_age = null;
    out.applicant2_cover_history = null;
  }
  if (out.payment_frequency !== "Yearly") {
    // discount is meaningless for Monthly; normalise to 0 so it can't
    // sneak into a later calculation.
    out.annual_discount = 0;
  }
  return out;
}

// GET /api/quotes  -> list, with a lightweight monthly premium for display
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM quotes ORDER BY created_at DESC").all();
  const list = rows.map((row) => {
    const breakdown = calculateQuote(row);
    return {
      id: row.id,
      customer_name: row.customer_name,
      cover_type: row.cover_type,
      payment_frequency: row.payment_frequency,
      created_at: row.created_at,
      monthlyPremium: breakdown.monthlyPremium,
    };
  });
  res.json(list);
});

// GET /api/quotes/:id -> single quote + full calculated breakdown
router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM quotes WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Quote not found." });
  res.json({ quote: row, breakdown: calculateQuote(row) });
});

// POST /api/quotes -> create
router.post("/", (req, res) => {
  const data = pickFields(req.body);
  const errors = validateQuote(data);
  if (errors.length) return res.status(400).json({ errors });

  const stmt = db.prepare(`
    INSERT INTO quotes
      (customer_name, cover_type, applicant1_age, applicant1_cover_history,
       applicant2_age, applicant2_cover_history, hospital_cover, extras_cover,
       payment_frequency, annual_discount, notes)
    VALUES
      (@customer_name, @cover_type, @applicant1_age, @applicant1_cover_history,
       @applicant2_age, @applicant2_cover_history, @hospital_cover, @extras_cover,
       @payment_frequency, @annual_discount, @notes)
  `);
  const info = stmt.run(data);
  const row = db.prepare("SELECT * FROM quotes WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ quote: row, breakdown: calculateQuote(row) });
});

// PUT /api/quotes/:id -> update
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM quotes WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Quote not found." });

  const data = pickFields(req.body);
  const errors = validateQuote(data);
  if (errors.length) return res.status(400).json({ errors });

  db.prepare(`
    UPDATE quotes SET
      customer_name = @customer_name,
      cover_type = @cover_type,
      applicant1_age = @applicant1_age,
      applicant1_cover_history = @applicant1_cover_history,
      applicant2_age = @applicant2_age,
      applicant2_cover_history = @applicant2_cover_history,
      hospital_cover = @hospital_cover,
      extras_cover = @extras_cover,
      payment_frequency = @payment_frequency,
      annual_discount = @annual_discount,
      notes = @notes
    WHERE id = @id
  `).run({ ...data, id: req.params.id });

  const row = db.prepare("SELECT * FROM quotes WHERE id = ?").get(req.params.id);
  res.json({ quote: row, breakdown: calculateQuote(row) });
});

// DELETE /api/quotes/:id
router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM quotes WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Quote not found." });
  db.prepare("DELETE FROM quotes WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

module.exports = router;
