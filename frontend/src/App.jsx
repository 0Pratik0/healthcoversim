import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import QuoteList from "./pages/QuoteList";
import QuoteForm from "./pages/QuoteForm";
import QuoteDetail from "./pages/QuoteDetail";
import QuoteEdit from "./pages/QuoteEdit";

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="app-title">HealthCoverSim</Link>
        <span className="app-subtitle">Private Health Insurance Quote Simulator</span>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<QuoteList />} />
          <Route path="/new" element={<QuoteForm />} />
          <Route path="/quotes/:id" element={<QuoteDetail />} />
          <Route path="/quotes/:id/edit" element={<QuoteEdit />} />
        </Routes>
      </main>

      <footer className="app-footer">
        This is a learning simulator only. It is not financial advice.
      </footer>
    </div>
  );
}
