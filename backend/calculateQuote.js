// calculateQuote.js
// This is the ONLY place premium math happens. The detail page calls this
// every time it loads, using the raw inputs stored in SQLite. That way
// there's a single source of truth instead of storing a stale calculated
// number that could drift from the rules if they ever change.

const HOSPITAL_PRICES = {
  None: 0,
  Basic: 90,
  Bronze: 120,
  Silver: 160,
  Gold: 220,
};

const EXTRAS_PRICES = {
  None: 0,
  Basic: 25,
  Standard: 45,
  Premium: 70,
};

const LHC_STATEMENT =
  "Lifetime Health Cover loading applies only to hospital cover. It does not apply to extras cover.";

/**
 * Works out one applicant's LHC loading (as a decimal, e.g. 0.20 = 20%).
 * Rules (Section 6 of the spec):
 *  - No loading at all if hospital cover is "None" (nothing to load).
 *  - "Yes" (had cover before)  -> 0% loading.
 *  - "Not sure"                -> 0% loading, but flag a warning.
 *  - "No"                      -> (age - 30) * 2%, only if age > 30. Otherwise 0%.
 */
function calculateLoading(age, coverHistory, hospitalCover) {
  if (hospitalCover === "None") {
    return { loading: 0, warning: null };
  }

  if (coverHistory === "Yes") {
    return { loading: 0, warning: null };
  }

  if (coverHistory === "Not sure") {
    return { loading: 0, warning: "unknown-history" };
  }

  // coverHistory === "No"
  if (age > 30) {
    const loading = (age - 30) * 0.02;
    return { loading, warning: null };
  }
  return { loading: 0, warning: null };
}

/**
 * quote = the raw row from the database (or the raw form payload).
 * Returns a full breakdown object ready to render on the explanation sheet.
 */
function calculateQuote(quote) {
  const {
    cover_type,
    applicant1_age,
    applicant1_cover_history,
    applicant2_age,
    applicant2_cover_history,
    hospital_cover,
    extras_cover,
    payment_frequency,
    annual_discount,
  } = quote;

  const isMultiAdult = cover_type === "Couple" || cover_type === "Family";
  const adultCount = cover_type === "Single" ? 1 : 2;

  const hospitalTierPrice = HOSPITAL_PRICES[hospital_cover] ?? 0;
  const extrasTierPrice = EXTRAS_PRICES[extras_cover] ?? 0;

  const applicants = [];
  const warnings = [];

  // Applicant 1 always exists.
  const a1 = calculateLoading(
    Number(applicant1_age),
    applicant1_cover_history,
    hospital_cover
  );
  applicants.push({
    label: "Applicant 1",
    age: Number(applicant1_age),
    coverHistory: applicant1_cover_history,
    loadingPct: a1.loading * 100,
    hospitalPremium: hospitalTierPrice * (1 + a1.loading),
  });
  if (a1.warning === "unknown-history") {
    warnings.push(
      "Applicant 1: Cover history is unknown — LHC loading has not been applied. This quote may be inaccurate."
    );
  }

  // Applicant 2 only for Couple / Family.
  if (isMultiAdult) {
    const a2 = calculateLoading(
      Number(applicant2_age),
      applicant2_cover_history,
      hospital_cover
    );
    applicants.push({
      label: "Applicant 2",
      age: Number(applicant2_age),
      coverHistory: applicant2_cover_history,
      loadingPct: a2.loading * 100,
      hospitalPremium: hospitalTierPrice * (1 + a2.loading),
    });
    if (a2.warning === "unknown-history") {
      warnings.push(
        "Applicant 2: Cover history is unknown — LHC loading has not been applied. This quote may be inaccurate."
      );
    }
  }

  const hospitalTotal = applicants.reduce(
    (sum, a) => sum + a.hospitalPremium,
    0
  );
  const extrasTotal = extrasTierPrice * adultCount;
  const familyFee = cover_type === "Family" ? 30 : 0;

  const monthlyPremium = hospitalTotal + extrasTotal + familyFee;
  const yearlyBeforeDiscount = monthlyPremium * 12;

  const discountPct = Number(annual_discount) || 0;
  const isYearly = payment_frequency === "Yearly";
  const yearlyAfterDiscount = isYearly
    ? yearlyBeforeDiscount * (1 - discountPct / 100)
    : null;

  return {
    coverType: cover_type,
    adultCount,
    applicants,
    hospitalCover: hospital_cover,
    extrasCover: extras_cover,
    hospitalTierPrice,
    extrasTierPrice,
    hospitalTotal: round2(hospitalTotal),
    extrasTotal: round2(extrasTotal),
    familyFee,
    monthlyPremium: round2(monthlyPremium),
    yearlyBeforeDiscount: round2(yearlyBeforeDiscount),
    paymentFrequency: payment_frequency,
    annualDiscountPct: discountPct,
    yearlyAfterDiscount:
      yearlyAfterDiscount === null ? null : round2(yearlyAfterDiscount),
    warnings,
    lhcStatement: LHC_STATEMENT,
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Validates raw input before we let calculateQuote touch it.
 * Returns an array of error strings. Empty array = valid.
 * Used by BOTH the frontend (for instant feedback) and the backend
 * (because the API must never trust the client).
 */
function validateQuote(quote) {
  const errors = [];
  const {
    customer_name,
    cover_type,
    applicant1_age,
    applicant1_cover_history,
    applicant2_age,
    applicant2_cover_history,
    hospital_cover,
    extras_cover,
    payment_frequency,
    annual_discount,
  } = quote;

  if (!customer_name || !customer_name.trim()) {
    errors.push("Customer name is required.");
  }

  if (!["Single", "Couple", "Family"].includes(cover_type)) {
    errors.push("Cover type must be Single, Couple or Family.");
  }

  if (!["None", "Basic", "Bronze", "Silver", "Gold"].includes(hospital_cover)) {
    errors.push("Hospital cover level is required.");
  }

  if (!["None", "Basic", "Standard", "Premium"].includes(extras_cover)) {
    errors.push("Extras cover level is required.");
  }

  if (!isValidAge(applicant1_age)) {
    errors.push("Applicant 1 age must be between 18 and 100.");
  }
  if (!["Yes", "No", "Not sure"].includes(applicant1_cover_history)) {
    errors.push("Applicant 1 hospital cover history is required.");
  }

  const isMultiAdult = cover_type === "Couple" || cover_type === "Family";
  if (isMultiAdult) {
    if (applicant2_age === null || applicant2_age === undefined || applicant2_age === "") {
      errors.push("Applicant 2 age is required for Couple/Family cover.");
    } else if (!isValidAge(applicant2_age)) {
      errors.push("Applicant 2 age must be between 18 and 100.");
    }
    if (!["Yes", "No", "Not sure"].includes(applicant2_cover_history)) {
      errors.push(
        "Applicant 2 hospital cover history is required for Couple/Family cover."
      );
    }
  }

  if (!["Monthly", "Yearly"].includes(payment_frequency)) {
    errors.push("Payment frequency must be Monthly or Yearly.");
  }

  if (payment_frequency === "Yearly") {
    const d = Number(annual_discount);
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

module.exports = { calculateQuote, validateQuote, HOSPITAL_PRICES, EXTRAS_PRICES };
