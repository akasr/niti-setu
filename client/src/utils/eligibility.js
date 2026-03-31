// src/utils/eligibility.js
// Pure eligibility checking logic. No React dependencies.
// Takes a farmer profile object and a scheme definition,
// returns { eligible, proof[], reasons[] }.

/**
 * Check if a farmer profile meets a scheme's eligibility rules.
 *
 * @param {Object} profile - Farmer profile (age, landSize, income, booleans...)
 * @param {Object} scheme  - Scheme definition from data/schemes.js
 * @returns {{ eligible: boolean, proof: Array, reasons: Array }}
 */
export function checkEligibility(profile, scheme) {
  const proof = [];
  const reasons = [];
  let eligible = true;

  for (const rule of scheme.rules) {
    const val = profile[rule.field];

    // Boolean required=true  → field must be true
    if (rule.required === true && val !== true) {
      eligible = false;
      reasons.push({ label: rule.label, msg: rule.tip });

    // Boolean required=false → field must NOT be true (exclusion rule)
    } else if (rule.required === false && val === true) {
      eligible = false;
      reasons.push({ label: rule.label, msg: rule.tip });

    // Numeric min bound
    } else if (rule.min !== undefined && Number(val) < rule.min) {
      eligible = false;
      reasons.push({
        label: rule.label,
        msg: `Minimum ${rule.min} required — you entered ${val}`,
      });

    // Numeric max bound
    } else if (rule.max !== undefined && Number(val) > rule.max) {
      eligible = false;
      reasons.push({
        label: rule.label,
        msg: `Maximum ${rule.max} allowed — you entered ${val}`,
      });

    // Passed
    } else {
      proof.push({ label: rule.label, msg: rule.tip });
    }
  }

  return { eligible, proof, reasons };
}

/**
 * Run eligibility check against all schemes.
 *
 * @param {Object} profile
 * @param {Array}  schemes
 * @returns {Array} Array of { scheme, eligible, proof, reasons }
 */
export function checkAllSchemes(profile, schemes) {
  return schemes.map((scheme) => ({
    scheme,
    ...checkEligibility(profile, scheme),
  }));
}
