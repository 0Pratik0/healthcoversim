import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import QuoteFormFields from "../components/QuoteFormFields";
import { validateQuote } from "../validate";
import { api } from "../api";

const EMPTY_FORM = {
  customer_name: "",
  cover_type: "Single",
  applicant1_age: "",
  applicant1_cover_history: "",
  applicant2_age: "",
  applicant2_cover_history: "",
  hospital_cover: "Basic",
  extras_cover: "None",
  payment_frequency: "Monthly",
  annual_discount: 0,
  notes: "",
};

export default function QuoteForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = validateQuote(form);
    if (clientErrors.length) {
      setErrors(clientErrors);
      return;
    }
    setErrors([]);
    setSubmitting(true);
    try {
      const { quote } = await api.create(form);
      navigate(`/quotes/${quote.id}`);
    } catch (e) {
      setErrors(e.fieldErrors || [e.message]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2>New quote</h2>
      <form onSubmit={handleSubmit}>
        <QuoteFormFields form={form} onChange={setForm} />

        {errors.length > 0 && (
          <div className="error-box">
            <p><strong>Please fix the following before calculating:</strong></p>
            <ul>
              {errors.map((err, i) => <li key={i}>{err}</li>)}
            </ul>
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Saving…" : "Save quote & view breakdown"}
        </button>
      </form>
    </div>
  );
}
