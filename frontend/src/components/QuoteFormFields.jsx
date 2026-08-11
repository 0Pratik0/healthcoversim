import React from "react";

const HOSPITAL_OPTIONS = ["None", "Basic", "Bronze", "Silver", "Gold"];
const EXTRAS_OPTIONS = ["None", "Basic", "Standard", "Premium"];
const HISTORY_OPTIONS = ["Yes", "No", "Not sure"];

/**
 * Controlled form fields shared by the Create and Edit pages.
 * Applicant 2 fields only render for Couple / Family.
 */
export default function QuoteFormFields({ form, onChange }) {
  const isMultiAdult = form.cover_type === "Couple" || form.cover_type === "Family";

  function set(field, value) {
    onChange({ ...form, [field]: value });
  }

  return (
    <div className="form-grid">
      <label className="field">
        <span>Customer name</span>
        <input
          type="text"
          value={form.customer_name}
          onChange={(e) => set("customer_name", e.target.value)}
          placeholder="e.g. Jane Smith"
        />
      </label>

      <label className="field">
        <span>Cover type</span>
        <select
          value={form.cover_type}
          onChange={(e) => set("cover_type", e.target.value)}
        >
          <option value="Single">Single</option>
          <option value="Couple">Couple</option>
          <option value="Family">Family</option>
        </select>
      </label>

      <fieldset className="applicant-block">
        <legend>Applicant 1</legend>
        <label className="field">
          <span>Age (18–100)</span>
          <input
            type="number"
            min="18"
            max="100"
            value={form.applicant1_age}
            onChange={(e) => set("applicant1_age", e.target.value)}
          />
        </label>
        <label className="field">
          <span>Hospital cover history</span>
          <select
            value={form.applicant1_cover_history}
            onChange={(e) => set("applicant1_cover_history", e.target.value)}
          >
            <option value="">Select…</option>
            {HISTORY_OPTIONS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </label>
      </fieldset>

      {isMultiAdult && (
        <fieldset className="applicant-block">
          <legend>Applicant 2</legend>
          <label className="field">
            <span>Age (18–100)</span>
            <input
              type="number"
              min="18"
              max="100"
              value={form.applicant2_age ?? ""}
              onChange={(e) => set("applicant2_age", e.target.value)}
            />
          </label>
          <label className="field">
            <span>Hospital cover history</span>
            <select
              value={form.applicant2_cover_history ?? ""}
              onChange={(e) => set("applicant2_cover_history", e.target.value)}
            >
              <option value="">Select…</option>
              {HISTORY_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </label>
        </fieldset>
      )}

      {form.cover_type === "Family" && (
        <p className="hint">
          Family cover automatically adds a $30/month upgrade fee — children
          aren't entered individually.
        </p>
      )}

      <label className="field">
        <span>Hospital cover level</span>
        <select
          value={form.hospital_cover}
          onChange={(e) => set("hospital_cover", e.target.value)}
        >
          {HOSPITAL_OPTIONS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Extras cover level</span>
        <select
          value={form.extras_cover}
          onChange={(e) => set("extras_cover", e.target.value)}
        >
          {EXTRAS_OPTIONS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Payment frequency</span>
        <select
          value={form.payment_frequency}
          onChange={(e) => set("payment_frequency", e.target.value)}
        >
          <option value="Monthly">Monthly</option>
          <option value="Yearly">Yearly</option>
        </select>
      </label>

      {form.payment_frequency === "Yearly" && (
        <label className="field">
          <span>Annual-payment discount % (0–10)</span>
          <input
            type="number"
            min="0"
            max="10"
            step="0.5"
            value={form.annual_discount ?? 0}
            onChange={(e) => set("annual_discount", e.target.value)}
          />
        </label>
      )}

      <label className="field field--wide">
        <span>Notes (optional)</span>
        <textarea
          rows={3}
          value={form.notes ?? ""}
          onChange={(e) => set("notes", e.target.value)}
        />
      </label>
    </div>
  );
}
