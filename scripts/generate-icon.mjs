import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const root = path.resolve(import.meta.dirname, "..");
const size = 256;
const png = new PNG({ width: size, height: size });

function fillRect(x, y, width, height, color) {
  for (let row = y; row < y + height; row += 1) {
    for (let column = x; column < x + width; column += 1) {
      const offset = (row * size + column) * 4;
      png.data[offset] = color[0];
      png.data[offset + 1] = color[1];
      png.data[offset + 2] = color[2];
      png.data[offset + 3] = color[3] ?? 255;
    }
  }
}

fillRect(0, 0, size, size, [0, 0, 0, 255]);
fillRect(8, 8, 240, 4, [51, 53, 54, 255]);
fillRect(8, 244, 240, 4, [51, 53, 54, 255]);
fillRect(8, 8, 4, 240, [51, 53, 54, 255]);
fillRect(244, 8, 4, 240, [51, 53, 54, 255]);

const neutral = [191, 191, 191, 255];
fillRect(54, 54, 148, 18, neutral);
fillRect(54, 184, 148, 18, neutral);
fillRect(54, 72, 18, 112, neutral);
fillRect(184, 72, 18, 112, neutral);

fillRect(184, 184, 18, 18, [72, 160, 199, 255]);
fillRect(119, 119, 18, 18, [72, 160, 199, 255]);

const outputPath = path.join(root, "assets", "icon.png");
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, PNG.sync.write(png));
console.log(`Wrote ${path.relative(root, outputPath)} (${size}x${size}).`);
