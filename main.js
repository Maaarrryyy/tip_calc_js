const elements = {
  form: document.getElementById("calculator-form"),
  billInput: document.getElementById("bill-input"),
  customTipInput: document.getElementById("custom-tip-input"),
  peopleInput: document.getElementById("people-input"),
  peopleError: document.getElementById("people-error"),
  tipBtns: document.querySelectorAll(".tip-btn"),
  tipOutput: document.getElementById("tip-amount-output"),
  totalOutput: document.getElementById("total-amount-output"),
  resetBtn: document.getElementById("reset-btn"),
};

const state = {
  bill: 0,
  tipPercent: 0,
  people: 0,
};

const ACTIVE_BTN_CLASSES = ["bg-emerald-500", "text-zinc-900"];
const INACTIVE_BTN_CLASSES = ["bg-zinc-800", "text-white"];

function calculateTipAndTotal(bill, tipPercent, people) {
  if (people <= 0 || isNaN(people) || isNaN(bill) || bill < 0) {
    return { tipPerPerson: 0, totalPerPerson: 0 };
  }

  const totalTip = bill * (tipPercent / 100);
  const totalAmount = bill + totalTip;

  return {
    tipPerPerson: totalTip / people,
    totalPerPerson: totalAmount / people,
  };
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function render() {
  const { tipPerPerson, totalPerPerson } = calculateTipAndTotal(
    state.bill,
    state.tipPercent,
    state.people,
  );

  elements.tipOutput.textContent = formatCurrency(tipPerPerson);
  elements.totalOutput.textContent = formatCurrency(totalPerPerson);

  const isStateModified =
    state.bill > 0 ||
    state.tipPercent > 0 ||
    state.people > 0 ||
    elements.customTipInput.value !== "";

  elements.resetBtn.disabled = !isStateModified;

  if (isStateModified) {
    elements.resetBtn.classList.remove("opacity-30", "cursor-not-allowed");
    elements.resetBtn.classList.add("cursor-pointer");
  } else {
    elements.resetBtn.classList.add("opacity-30", "cursor-not-allowed");
    elements.resetBtn.classList.remove("cursor-pointer");
  }
}

// 5. Валидация и вспомогательные функции

function validatePeopleInput() {
  const rawValue = elements.peopleInput.value;
  const parsedValue = parseInt(rawValue, 10);

  if (rawValue !== "" && (isNaN(parsedValue) || parsedValue <= 0)) {
    elements.peopleError.classList.remove("hidden");
    elements.peopleInput.classList.add("border-red-500", "focus:ring-red-500");
    elements.peopleInput.classList.remove("focus:ring-emerald-500");
    elements.peopleInput.setAttribute("aria-invalid", "true");
    return false;
  }

  elements.peopleError.classList.add("hidden");
  elements.peopleInput.classList.remove("border-red-500", "focus:ring-red-500");
  elements.peopleInput.classList.add("focus:ring-emerald-500");
  elements.peopleInput.setAttribute("aria-invalid", "false");
  return true;
}

function clearActiveTipBtns() {
  elements.tipBtns.forEach((btn) => {
    btn.classList.remove(...ACTIVE_BTN_CLASSES);
    btn.classList.add(...INACTIVE_BTN_CLASSES);
  });
}

function handleBillInput(e) {
  const value = parseFloat(e.target.value);
  state.bill = !isNaN(value) && value >= 0 ? value : 0;
  render();
}

function handleTipButtonClick(e) {
  clearActiveTipBtns();

  const btn = e.currentTarget;
  btn.classList.remove(...INACTIVE_BTN_CLASSES);
  btn.classList.add(...ACTIVE_BTN_CLASSES);

  elements.customTipInput.value = "";
  state.tipPercent = parseFloat(btn.dataset.tip) || 0;
  render();
}

function handleCustomTipInput(e) {
  clearActiveTipBtns();

  const value = parseFloat(e.target.value);
  state.tipPercent = !isNaN(value) && value >= 0 ? value : 0;
  render();
}

function handlePeopleInput(e) {
  const isValid = validatePeopleInput();
  const value = parseInt(e.target.value, 10);

  state.people = isValid && !isNaN(value) && value > 0 ? value : 0;
  render();
}

function handleReset() {
  state.bill = 0;
  state.tipPercent = 0;
  state.people = 0;

  elements.billInput.value = "";
  elements.customTipInput.value = "";
  elements.peopleInput.value = "";

  clearActiveTipBtns();
  validatePeopleInput();

  render();
}

function init() {
  elements.billInput.addEventListener("input", handleBillInput);

  elements.tipBtns.forEach((btn) => {
    btn.addEventListener("click", handleTipButtonClick);
  });

  elements.customTipInput.addEventListener("input", handleCustomTipInput);
  elements.peopleInput.addEventListener("input", handlePeopleInput);
  elements.resetBtn.addEventListener("click", handleReset);

  elements.form.addEventListener("submit", (e) => e.preventDefault());

  render();
}

document.addEventListener("DOMContentLoaded", init);
