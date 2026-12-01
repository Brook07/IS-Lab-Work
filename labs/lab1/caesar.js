const messageInput = document.getElementById("message");
const keyInput = document.getElementById("key");
const inputDisplay = document.getElementById("input-display");
const rowsOutput = document.getElementById("shift-rows");
const cipherOutput = document.getElementById("output");
const outputLabel = document.getElementById("output-label");
const statusMessage = document.getElementById("status");

function shiftCaesar(text, shift) {
  const normalizedShift = ((shift % 26) + 26) % 26;

  return Array.from(text, (character) => {
    const characterCode = character.charCodeAt(0);
    const isUppercase = characterCode >= 65 && characterCode <= 90;
    const isLowercase = characterCode >= 97 && characterCode <= 122;

    if (!isUppercase && !isLowercase) {
      return character;
    }

    const alphabetValue = (characterCode & 31) - 1;
    const shiftedValue = (alphabetValue + normalizedShift) % 26;
    const alphabetStart = isUppercase ? 65 : 97;
    return String.fromCharCode(alphabetStart + shiftedValue);
  }).join("");
}

function visibleCharacter(character) {
  if (character === " ") return "space";
  if (character === "\n") return "newline";
  if (character === "\t") return "tab";
  return character;
}

function makeCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  return cell;
}

function renderShiftRows(text, shift) {
  rowsOutput.replaceChildren();

  if (text.length === 0) {
    const row = document.createElement("tr");
    const cell = makeCell("No characters to transform.");
    cell.colSpan = 4;
    cell.className = "empty-state";
    row.append(cell);
    rowsOutput.append(row);
    return;
  }

  for (const character of Array.from(text)) {
    const row = document.createElement("tr");
    const characterCode = character.charCodeAt(0);
    const isLetter = (characterCode >= 65 && characterCode <= 90) || (characterCode >= 97 && characterCode <= 122);

    row.append(makeCell(visibleCharacter(character)));

    if (isLetter) {
      const alphabetValue = (characterCode & 31) - 1;
      const shiftedValue = ((alphabetValue + shift) % 26 + 26) % 26;
      const alphabetStart = characterCode <= 90 ? 65 : 97;
      row.append(makeCell(String(alphabetValue)));
      row.append(makeCell(String(shiftedValue)));
      row.append(makeCell(String.fromCharCode(alphabetStart + shiftedValue)));
    } else {
      row.append(makeCell("unchanged"));
      row.append(makeCell("unchanged"));
      row.append(makeCell(visibleCharacter(character)));
      row.className = "unchanged-row";
    }

    rowsOutput.append(row);
  }
}

function runCipher(mode) {
  const key = Number(keyInput.value);

  if (keyInput.value.trim() === "" || !Number.isSafeInteger(key)) {
    statusMessage.textContent = "Enter a whole-number shift key.";
    keyInput.focus();
    return;
  }

  const input = messageInput.value;
  const shift = mode === "decrypt" ? -key : key;
  inputDisplay.textContent = input || "(empty)";
  cipherOutput.textContent = shiftCaesar(input, shift) || "(empty)";
  outputLabel.textContent = mode === "decrypt" ? "Decrypted output" : "Encrypted output";
  renderShiftRows(input, shift);
  statusMessage.textContent = mode === "decrypt" ? "Decryption complete." : "Encryption complete.";
}

async function copyOutput() {
  if (cipherOutput.textContent === "—" || cipherOutput.textContent === "(empty)") {
    statusMessage.textContent = "There is no output to copy.";
    return;
  }

  try {
    await navigator.clipboard.writeText(cipherOutput.textContent);
    statusMessage.textContent = "Output copied to clipboard.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(cipherOutput);
    selection.removeAllRanges();
    selection.addRange(range);
    const copied = document.execCommand("copy");
    selection.removeAllRanges();
    statusMessage.textContent = copied ? "Output copied to clipboard." : "Copy was not available in this browser.";
  }
}

document.getElementById("encrypt").addEventListener("click", () => runCipher("encrypt"));
document.getElementById("decrypt").addEventListener("click", () => runCipher("decrypt"));
document.getElementById("copy").addEventListener("click", copyOutput);
document.getElementById("clear").addEventListener("click", () => {
  messageInput.value = "";
  inputDisplay.textContent = "Your input will appear here.";
  rowsOutput.replaceChildren();
  cipherOutput.textContent = "—";
  outputLabel.textContent = "Output";
  statusMessage.textContent = "";
  messageInput.focus();
});