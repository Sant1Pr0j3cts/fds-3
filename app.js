/*
  Configuración: cambia XX por tu número de transferencia.
  Administración: abre index.html#admin
  Nota: localStorage guarda los cambios solo en este navegador/origen.
*/
const TRANSFER_NUMBER = "XX";
const STORAGE_KEY = "tablero-numeros-tachados-v1";

const grid = document.getElementById("numberGrid");
const adminPanel = document.getElementById("adminPanel");
const routeTag = document.getElementById("routeTag");
const numberInput = document.getElementById("numberInput");
const feedback = document.getElementById("feedback");
const availableCount = document.getElementById("availableCount");
const markedCount = document.getElementById("markedCount");

function readMarkedNumbers() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return new Set();
    return new Set(saved.filter((value) => Number.isInteger(value) && value >= 0 && value <= 99));
  } catch {
    return new Set();
  }
}

let markedNumbers = readMarkedNumbers();

function isAdmin() {
  return location.hash.toLowerCase() === "#admin";
}

function formatNumber(number) {
  return String(number).padStart(2, "0");
}

function persistNumbers() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...markedNumbers].sort((a, b) => a - b)));
    return true;
  } catch {
    feedback.textContent = "No se pudieron guardar los cambios en este navegador.";
    return false;
  }
}

function changeNumber(number, mark) {
  if (!Number.isInteger(number) || number < 0 || number > 99) {
    feedback.textContent = "Ingresa un número válido entre 00 y 99.";
    return;
  }

  const previous = new Set(markedNumbers);
  if (mark) markedNumbers.add(number);
  else markedNumbers.delete(number);

  if (!persistNumbers()) {
    markedNumbers = previous;
    return;
  }

  numberInput.value = formatNumber(number);
  feedback.textContent = `Número ${formatNumber(number)} ${mark ? "tachado" : "liberado"}.`;
  render();
}

function getEnteredNumber() {
  const value = numberInput.value.trim();
  if (!/^\d{1,2}$/.test(value)) {
    feedback.textContent = "Ingresa uno o dos dígitos (00 a 99).";
    return null;
  }
  return Number(value);
}

function render() {
  const adminMode = isAdmin();
  adminPanel.hidden = !adminMode;
  routeTag.textContent = adminMode ? "Modo edición" : "Vista pública";
  grid.replaceChildren();

  const fragment = document.createDocumentFragment();
  for (let number = 0; number < 100; number++) {
    const marked = markedNumbers.has(number);
    const cell = document.createElement(adminMode ? "button" : "div");
    cell.className = `number${marked ? " marked" : ""}`;
    cell.textContent = formatNumber(number);
    cell.setAttribute("aria-label", `Número ${formatNumber(number)}, ${marked ? "tachado" : "disponible"}`);

    if (adminMode) {
      cell.type = "button";
      cell.setAttribute("aria-pressed", String(marked));
      cell.title = marked ? "Haz clic para liberar" : "Haz clic para tachar";
      cell.addEventListener("click", () => changeNumber(number, !markedNumbers.has(number)));
    }
    fragment.appendChild(cell);
  }
  grid.appendChild(fragment);

  markedCount.textContent = String(markedNumbers.size);
  availableCount.textContent = String(100 - markedNumbers.size);
}

document.getElementById("transferNumber").textContent = TRANSFER_NUMBER;

document.getElementById("editForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const number = getEnteredNumber();
  if (number !== null) changeNumber(number, true);
});

document.getElementById("unmarkButton").addEventListener("click", () => {
  const number = getEnteredNumber();
  if (number !== null) changeNumber(number, false);
});

window.addEventListener("hashchange", () => {
  feedback.textContent = "";
  render();
});

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    markedNumbers = readMarkedNumbers();
    render();
  }
});

render();
