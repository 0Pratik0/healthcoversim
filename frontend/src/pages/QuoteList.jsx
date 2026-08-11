import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function QuoteList() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    load();
  }, []);

  function load() {
    setLoading(true);
    api
      .list()
      .then(setQuotes)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  async function handleDelete(id, name) {
    if (!confirm(`Delete the quote for "${name}"? This can't be undone.`)) return;
    try {
      await api.remove(id);
      setQuotes((qs) => qs.filter((q) => q.id !== id));
    } catch (e) {
      alert(e.message);
    }
  }

  if (loading) return <p>Loading quotes…</p>;
  if (error) return <p className="error-text">Error: {error}</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Quotes</h2>
        <Link className="btn btn--primary" to="/new">+ New quote</Link>
      </div>

      {quotes.length === 0 ? (
        <p>No quotes yet. Create your first one.</p>
      ) : (
        <table className="list-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Cover type</th>
              <th>Frequency</th>
              <th>Monthly premium</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.id}>
                <td>{q.customer_name}</td>
                <td>{q.cover_type}</td>
                <td>{q.payment_frequency}</td>
                <td>
                  {q.monthlyPremium.toLocaleString("en-AU", {
                    style: "currency",
                    currency: "AUD",
                  })}
                </td>
                <td>{q.created_at}</td>
                <td className="row-actions">
                  <Link to={`/quotes/${q.id}`}>View</Link>
                  <Link to={`/quotes/${q.id}/edit`}>Edit</Link>
                  <button
                    className="link-btn link-btn--danger"
                    onClick={() => handleDelete(q.id, q.customer_name)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
