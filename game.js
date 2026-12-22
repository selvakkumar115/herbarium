// G0838 Herbarium Theodolite
// Phase 01: Basic project setup (no gameplay implemented yet)

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

function init() {
  if (!canvas || !ctx) {
    console.error("Canvas or 2D context not available.");
    return;
  }

  ctx.fillStyle = "#0f1712";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#7ea88b";
  ctx.font = "20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("G0838 Herbarium Theodolite — Ready", canvas.width / 2, canvas.height / 2);
}

window.addEventListener("DOMContentLoaded", init);
