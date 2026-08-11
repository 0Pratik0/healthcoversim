import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import QuoteFormFields from "../components/QuoteFormFields";
import { validateQuote } from "../validate";
import { api } from "../api";

export default function QuoteEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    api
      .get(id)
      .then(({ quote }) => setForm(quote))
      .catch((e) => setLoadError(e.message));
  }, [id]);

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
      await api.update(id, form);
      navigate(`/quotes/${id}`);
    } catch (e) {
      setErrors(e.fieldErrors || [e.message]);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) return <p className="error-text">Error: {loadError}</p>;
  if (!form) return <p>Loading…</p>;

  return (
    <div>
      <h2>Edit quote #{id}</h2>
      <form onSubmit={handleSubmit}>
        <QuoteFormFields form={form} onChange={setForm} />

        {errors.length > 0 && (
          <div className="error-box">
            <p><strong>Please fix the following before saving:</strong></p>
            <ul>
              {errors.map((err, i) => <li key={i}>{err}</li>)}
            </ul>
          </div>
        )}

        <div className="button-row">
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? "Saving…" : "Save changes"}
          </button>
          <Link className="btn" to={`/quotes/${id}`}>Cancel</Link>
        </div>
      </form>
    </div>
  );
}
