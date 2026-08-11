import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ExplanationSheet from "../components/ExplanationSheet";
import { api } from "../api";

export default function QuoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(id).then(setData).catch((e) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    if (!confirm(`Delete the quote for "${data.quote.customer_name}"?`)) return;
    try {
      await api.remove(id);
      navigate("/");
    } catch (e) {
      alert(e.message);
    }
  }

  if (error) return <p className="error-text">Error: {error}</p>;
  if (!data) return <p>Loading…</p>;

  const { quote, breakdown } = data;

  return (
    <div>
      <div className="page-header">
        <h2>{quote.customer_name} — {quote.cover_type} cover</h2>
        <div className="button-row">
          <Link className="btn" to={`/quotes/${id}/edit`}>Edit</Link>
          <button className="btn btn--danger" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      {quote.notes && <p className="notes"><em>Notes: {quote.notes}</em></p>}

      <ExplanationSheet breakdown={breakdown} />

      <p className="back-link"><Link to="/">← Back to all quotes</Link></p>
    </div>
  );
}
