import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
mkdirSync("src", { recursive: true });
const encoded = readFileSync("src/cards.data.gz.b64", "utf8").trim();
const cards = JSON.parse(gunzipSync(Buffer.from(encoded, "base64")).toString("utf8"));
if (cards.length !== 150 || cards.some(card => card.items?.length !== 5)) throw new Error("The challenge deck must contain 150 cards with 5 prompts each.");
writeFileSync("src/cards.json", JSON.stringify(cards));
console.log(`Prepared ${cards.length} challenge cards (${cards.length * 5} prompts).`);
