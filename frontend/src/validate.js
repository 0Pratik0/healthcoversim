// validate.js
// Mirrors backend/calculateQuote.js's validateQuote() rules so the form
// can show errors instantly, without waiting on a round trip. The
// backend re-validates everything anyway — never trust the client.

export function validateQuote(form) {
  const errors = [];

  if (!form.customer_name || !form.customer_name.trim()) {
    errors.push("Customer name is required.");
  }
  if (!["Single", "Couple", "Family"].includes(form.cover_type)) {
    errors.push("Cover type is required.");
  }
  if (!["None", "Basic", "Bronze", "Silver", "Gold"].includes(form.hospital_cover)) {
    errors.push("Hospital cover level is required.");
  }
  if (!["None", "Basic", "Standard", "Premium"].includes(form.extras_cover)) {
    errors.push("Extras cover level is required.");
  }

  if (!isValidAge(form.applicant1_age)) {
    errors.push("Applicant 1 age must be a whole number between 18 and 100.");
  }
  if (!["Yes", "No", "Not sure"].includes(form.applicant1_cover_history)) {
    errors.push("Applicant 1 hospital cover history is required.");
  }

  const isMultiAdult = form.cover_type === "Couple" || form.cover_type === "Family";
  if (isMultiAdult) {
    if (form.applicant2_age === "" || form.applicant2_age === null || form.applicant2_age === undefined) {
      errors.push("Applicant 2 age is required for Couple/Family cover.");
    } else if (!isValidAge(form.applicant2_age)) {
      errors.push("Applicant 2 age must be a whole number between 18 and 100.");
    }
    if (!["Yes", "No", "Not sure"].includes(form.applicant2_cover_history)) {
      errors.push("Applicant 2 hospital cover history is required for Couple/Family cover.");
    }
  }

  if (!["Monthly", "Yearly"].includes(form.payment_frequency)) {
    errors.push("Payment frequency is required.");
  }
  if (form.payment_frequency === "Yearly") {
    const d = Number(form.annual_discount);
    if (Number.isNaN(d) || d < 0 || d > 10) {
      errors.push("Annual discount must be between 0% and 10%.");
    }
  }

  return errors;
}

function isValidAge(age) {
  const n = Number(age);
  return Number.isFinite(n) && Number.isInteger(n) && n >= 18 && n <= 100;
}
