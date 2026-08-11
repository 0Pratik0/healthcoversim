import React from "react";

const money = (n) =>
  n === null || n === undefined
    ? "—"
    : n.toLocaleString("en-AU", { style: "currency", currency: "AUD" });

/**
 * Renders the full plain-English breakdown for a quote 
 * monthly premium, yearly before/after discount, hospital/extras split,
 * each applicant's LHC loading, family fee, warnings, and the required
 * LHC statement.
 */
export default function ExplanationSheet({ breakdown }) {
  const isYearly = breakdown.paymentFrequency === "Yearly";

  return (
    <div className="explanation-sheet">
      {breakdown.warnings.length > 0 && (
        <div className="warning-box">
          {breakdown.warnings.map((w, i) => (
            <p key={i}>⚠ {w}</p>
          ))}
        </div>
      )}

      <div className="premium-summary">
        <div className="premium-summary__item">
          <span className="label">Monthly premium</span>
          <span className="value">{money(breakdown.monthlyPremium)}</span>
        </div>
        <div className="premium-summary__item">
          <span className="label">Yearly premium (before discount)</span>
          <span className="value">{money(breakdown.yearlyBeforeDiscount)}</span>
        </div>
        {isYearly && (
          <div className="premium-summary__item premium-summary__item--highlight">
            <span className="label">
              Yearly premium after {breakdown.annualDiscountPct}% discount
            </span>
            <span className="value">{money(breakdown.yearlyAfterDiscount)}</span>
          </div>
        )}
      </div>

      <table className="breakdown-table">
        <tbody>
          <tr>
            <td>Hospital cover ({breakdown.hospitalCover})</td>
            <td>{money(breakdown.hospitalTotal)} / month</td>
          </tr>
          <tr>
            <td>Extras cover ({breakdown.extrasCover})</td>
            <td>{money(breakdown.extrasTotal)} / month</td>
          </tr>
          {breakdown.coverType === "Family" && (
            <tr>
              <td>Family upgrade fee</td>
              <td>{money(breakdown.familyFee)} / month</td>
            </tr>
          )}
        </tbody>
      </table>

      <h4>Lifetime Health Cover (LHC) loading</h4>
      <table className="breakdown-table">
        <thead>
          <tr>
            <th>Applicant</th>
            <th>Age</th>
            <th>Cover history</th>
            <th>LHC loading</th>
            <th>Hospital premium</th>
          </tr>
        </thead>
        <tbody>
          {breakdown.applicants.map((a) => (
            <tr key={a.label}>
              <td>{a.label}</td>
              <td>{a.age}</td>
              <td>{a.coverHistory}</td>
              <td>{a.loadingPct}%</td>
              <td>{money(a.hospitalPremium)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="lhc-statement">{breakdown.lhcStatement}</p>

      <div className="how-calculated">
        <h4>How this quote was calculated</h4>
        <p>
          Each applicant's hospital premium is their tier price plus their
          own LHC loading (0% if they've had cover before, if the tier is
          None, or if their history is unknown; otherwise (age − 30) × 2%
          for ages over 30). These are added together for the hospital
          total. Extras cover is priced per adult with no loading and added
          separately.
          {breakdown.coverType === "Family" &&
            " Because this is Family cover, a flat $30/month upgrade fee is added on top to cover dependent children under the one policy."}
          {" "}
          The monthly premium is hospital total + extras total
          {breakdown.coverType === "Family" ? " + family fee" : ""}. The
          yearly premium before discount is simply monthly × 12.
          {isYearly
            ? ` Since this quote is paid Yearly, the ${breakdown.annualDiscountPct}% annual-payment discount is then applied to that yearly figure.`
            : " Since this quote is paid Monthly, no annual-payment discount applies."}
        </p>
      </div>
    </div>
  );
}
