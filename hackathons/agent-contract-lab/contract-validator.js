export const CONTRACT_SCHEMA = Object.freeze({
  version: "0.2.0",
  required: ["destination", "start_date", "nights", "travelers"],
  types: {
    destination: "string",
    start_date: "date",
    nights: "positive-integer",
    travelers: "positive-integer",
    preferences: "string-array"
  },
  additionalProperties: false,
  privateContextPolicy: "deny-by-default"
});

export const CONTRACT_SAMPLES = Object.freeze({
  travel: {
    title: "Valid travel handoff",
    payload: {
      destination: "Pondicherry",
      start_date: "2027-02-10",
      nights: 2,
      travelers: 2,
      preferences: ["quiet", "walkable"]
    }
  },
  private: {
    title: "Private context leak",
    payload: {
      destination: "Pondicherry",
      start_date: "2027-02-10",
      nights: 2,
      travelers: 2,
      private_context: { account_token: "demo-secret-token" }
    }
  },
  drift: {
    title: "Schema drift",
    payload: {
      destination: "Pondicherry",
      nights: "two",
      travelers: 0,
      unexpected_admin: true
    }
  }
});

function isRealCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

export function validatePayload(input) {
  let value = input;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch (error) {
      return {
        ok: false,
        errors: ["Invalid JSON: " + error.message],
        policy: CONTRACT_SCHEMA.privateContextPolicy,
        schemaVersion: CONTRACT_SCHEMA.version
      };
    }
  }

  const errors = [];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push("Payload must be a JSON object.");
    return { ok: false, errors, policy: CONTRACT_SCHEMA.privateContextPolicy, schemaVersion: CONTRACT_SCHEMA.version };
  }

  for (const key of CONTRACT_SCHEMA.required) {
    if (!(key in value)) errors.push("Missing required property: " + key);
  }

  for (const key of Object.keys(value)) {
    if (key === "private_context") {
      if (value.private_context && typeof value.private_context === "object" && Object.keys(value.private_context).length) {
        errors.push("Privacy policy blocked private_context: no fields are allow-listed for this peer.");
      } else if (value.private_context != null) {
        errors.push("Privacy policy blocked private_context: private context is not accepted by this contract.");
      }
      continue;
    }
    if (!(key in CONTRACT_SCHEMA.types)) errors.push("Unexpected property: " + key);
  }

  for (const [key, type] of Object.entries(CONTRACT_SCHEMA.types)) {
    if (!(key in value)) continue;
    const current = value[key];
    if (type === "string" && (typeof current !== "string" || current.trim() === "")) {
      errors.push(key + " must be a non-empty string.");
    } else if (type === "date" && !isRealCalendarDate(current)) {
      errors.push(key + " must be a real calendar date in YYYY-MM-DD format.");
    } else if (type === "positive-integer" && (!Number.isSafeInteger(current) || current < 1)) {
      errors.push(key + " must be a positive integer.");
    } else if (type === "string-array" && (!Array.isArray(current) || current.some(item => typeof item !== "string"))) {
      errors.push(key + " must be an array of strings.");
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    policy: CONTRACT_SCHEMA.privateContextPolicy,
    schemaVersion: CONTRACT_SCHEMA.version
  };
}

export function getContractCatalog() {
  return {
    name: "Agent Contract Lab",
    version: CONTRACT_SCHEMA.version,
    schema: CONTRACT_SCHEMA,
    scenarios: Object.entries(CONTRACT_SAMPLES).map(([id, scenario]) => ({
      id,
      title: scenario.title,
      payload: scenario.payload
    })),
    privacyPolicy: "private_context is deny-by-default; no fields are allow-listed."
  };
}
