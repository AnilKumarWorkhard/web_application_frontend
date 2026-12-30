import { CONTRACT_SAMPLES, getContractCatalog, validatePayload } from "./contract-validator.js";

let activeScenario = "travel";
const input = document.querySelector("#payload");

function renderReport(result) {
  const report = document.querySelector("#report");
  report.innerHTML = "";
  const groups = [
    ["Required fields", error => error.startsWith("Missing required")],
    ["Types and constraints", error => error.includes("must be")],
    ["Unknown properties", error => error.startsWith("Unexpected property")],
    ["Private context", error => error.startsWith("Privacy policy")]
  ];

  for (const [label, matches] of groups) {
    const failures = result.errors.filter(matches);
    const card = document.createElement("div");
    card.className = "check " + (failures.length ? "fail" : "pass");
    const heading = document.createElement("b");
    heading.textContent = (failures.length ? "✕ BLOCK · " : "✓ PASS · ") + label;
    const detail = document.createElement("div");
    detail.textContent = failures.length ? failures.join(" ") : "Check passed.";
    card.append(heading, detail);
    report.append(card);
  }

  const otherErrors = result.errors.filter(error => !groups.some(([, matches]) => matches(error)));
  for (const error of otherErrors) {
    const card = document.createElement("div");
    card.className = "check fail";
    card.textContent = error;
    report.append(card);
  }
}

function chooseScenario(key) {
  activeScenario = key;
  input.value = JSON.stringify(CONTRACT_SAMPLES[key].payload, null, 2);
  document.querySelectorAll(".scenario").forEach(button => {
    button.classList.toggle("active", button.dataset.case === key);
  });
  document.querySelector("#validation").textContent = "Ready to validate.";
  document.querySelector("#validation").className = "result";
  document.querySelector("#report").textContent = "Run a test to see the validation results.";
}

function validateCurrentPayload() {
  const result = validatePayload(input.value);
  const box = document.querySelector("#validation");
  box.textContent = result.ok
    ? "Contract passed · payload matches the request contract."
    : "Contract rejected · " + result.errors.length + " blocking issue(s).";
  box.className = "result " + (result.ok ? "" : "fail");
  renderReport(result);
  return result;
}

document.querySelectorAll(".scenario").forEach(button => {
  button.addEventListener("click", () => chooseScenario(button.dataset.case));
});
document.querySelector("#validate").addEventListener("click", validateCurrentPayload);
document.querySelector("#reset").addEventListener("click", () => chooseScenario(activeScenario));
chooseScenario("travel");

export const App = {
  page: {
    getContractCatalog,
    validateContract(args) {
      return validatePayload(args.payload);
    }
  }
};
