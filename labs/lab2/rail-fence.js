const messageInput = document.getElementById("message");
const inputDisplay = document.getElementById("input-display");
const cipherOutput = document.getElementById("output");
const outputLabel = document.getElementById("output-label");
const stepsLabel = document.getElementById("steps-label");
const stepsOutput = document.getElementById("steps-output");
const statusMessage = document.getElementById("status");

function encryptRailFence(text) {
  const characters = Array.from(text);
  const firstRail = characters.filter((character, index) => index % 2 === 0);
  const secondRail = characters.filter((character, index) => index % 2 === 1);
  return firstRail.join("") + secondRail.join("");
}

function decryptRailFence(text) {
  const characters = Array.from(text);
  const firstRailLength = Math.ceil(characters.length / 2);
  const firstRail = characters.slice(0, firstRailLength);
  const secondRail = characters.slice(firstRailLength);
  const plaintext = [];

  for (let index = 0; index < firstRailLength; index += 1) {
    plaintext.push(firstRail[index]);
    if (index < secondRail.length) plaintext.push(secondRail[index]);
  }

  return plaintext.join("");
}

function visibleCharacter(character) {
  if (character === " ") return "␠";
  if (character === "\n") return "↵";
  if (character === "\t") return "⇥";
  return character;
}

function createCell(content, className, title) {
  const cell = document.createElement("span");
  cell.className = className;
  cell.textContent = content;
  if (title) cell.title = title;
  return cell;
}

function renderRailArrangement(plaintext) {
  const characters = Array.from(plaintext);
  const indexes = document.getElementById("rail-indexes");
  const top = document.getElementById("rail-top");
  const bottom = document.getElementById("rail-bottom");
  indexes.replaceChildren();
  top.replaceChildren();
  bottom.replaceChildren();

  if (characters.length === 0) {
    indexes.append(createCell("No characters to arrange.", "empty-state"));
    top.append(createCell("", "empty-state"));
    return;
  }

  characters.forEach((character, index) => {
    indexes.append(createCell(String(index), "rail-cell rail-index"));

    if (index % 2 === 0) {
      top.append(createCell(visibleCharacter(character), "rail-cell top", character));
      bottom.append(createCell("", "rail-cell empty"));
    } else {
      top.append(createCell("", "rail-cell empty"));
      bottom.append(createCell(visibleCharacter(character), "rail-cell bottom", character));
    }
  });
}

function runCipher(mode) {
  const input = messageInput.value;
  const decrypting = mode === "decrypt";
  const result = decrypting ? decryptRailFence(input) : encryptRailFence(input);
  const plaintext = decrypting ? result : input;
  const characters = Array.from(input);
  const firstRailLength = Math.ceil(characters.length / 2);
  const firstRail = decrypting ? characters.slice(0, firstRailLength).join("") : characters.filter((_, index) => index % 2 === 0).join("");
  const secondRail = decrypting ? characters.slice(firstRailLength).join("") : characters.filter((_, index) => index % 2 === 1).join("");

  inputDisplay.textContent = input || "(empty)";
  cipherOutput.textContent = result || "(empty)";
  outputLabel.textContent = decrypting ? "Decrypted output" : "Encrypted output";
  stepsLabel.textContent = decrypting ? "Decryption steps" : "Encryption steps";
  renderRailArrangement(plaintext);

  if (decrypting) {
    const interleaved = Array.from(result, (character) => visibleCharacter(character)).join(" + ");
    stepsOutput.textContent = `Rail 1 (first half): ${firstRail || "(empty)"}\nRail 2 (second half): ${secondRail || "(empty)"}\nInterleave: ${interleaved || "(empty)"} = ${result || "(empty)"}`;
  } else {
    stepsOutput.textContent = `Rail 1 (even positions): ${firstRail || "(empty)"}\nRail 2 (odd positions): ${secondRail || "(empty)"}\nCiphertext = Rail 1 + Rail 2 = ${result || "(empty)"}`;
  }

  statusMessage.textContent = decrypting ? "Decryption complete." : "Encryption complete.";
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
  cipherOutput.textContent = "—";
  outputLabel.textContent = "Output";
  stepsLabel.textContent = "Cipher steps";
  stepsOutput.textContent = "The row contents and operation will be shown here.";
  document.getElementById("rail-indexes").replaceChildren(createCell("Positions will appear here.", "empty-state"));
  document.getElementById("rail-top").replaceChildren(createCell("Characters will appear here.", "empty-state"));
  document.getElementById("rail-bottom").replaceChildren();
  statusMessage.textContent = "";
  messageInput.focus();
});