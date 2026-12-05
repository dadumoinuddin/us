// Encrypts private/content.json into js/locked.js using the unlock code.
// Usage:  node tools/lock.mjs 1432
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const code = process.argv[2];
if (!/^\d{4}$/.test(code || "")) { console.error("Pass a 4-digit code: node tools/lock.mjs 1234"); process.exit(1); }

const ITER = 150000;
const plain = new TextEncoder().encode(JSON.stringify(JSON.parse(readFileSync("private/content.json", "utf8"))));
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
const b64 = (u) => Buffer.from(u).toString("base64");

writeFileSync("js/locked.js", `window.LOCKED={n:${ITER},s:"${b64(salt)}",i:"${b64(iv)}",d:"${b64(data)}"};\n`);
console.log("js/locked.js written (" + data.length + " bytes)");

// bump ?v= on every asset link so browsers fetch the new files right away
const html = readFileSync("index.html", "utf8").replace(/\?v=\d+/g, "?v=" + Date.now());
writeFileSync("index.html", html);
console.log("index.html cache tags bumped");
