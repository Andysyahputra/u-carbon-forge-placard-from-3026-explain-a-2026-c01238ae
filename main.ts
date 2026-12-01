import {
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";

const entry = "This hexagonal steel Allen key, supplied with a flat-pack bookcase in 2026, was used to assemble it and then kept in a kitchen drawer for forty years in case the bookcase needed to be flat again.";

const decoder = new TextDecoder("utf-8", { fatal: true });

function validate(text: string): void {
  const count = Array.from(text).length;

  if (count < 1 || count > 280 || text.trim().length === 0) {
    throw new Error(`Expected 1-280 nonblank characters; got ${count}.`);
  }

  // Reject control characters: a museum wall card is printable text only.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/u.test(text)) {
    throw new Error("Entry contains a control character.");
  }

  if (!/^[^.!?\r\n]+\.$/u.test(text)) {
    throw new Error(
      "Expected one sentence with one final period and no line breaks.",
    );
  }
}

function validateBytes(bytes: Buffer): void {
  // Strict UTF-8: a malformed sequence must fail loudly, never silently.
  const decoded = decoder.decode(bytes);
  validate(decoded);

  if (Buffer.byteLength(decoded, "utf8") !== bytes.length) {
    throw new Error(
      `Byte length mismatch: decoded text is ${Buffer.byteLength(decoded, "utf8")} bytes but file holds ${bytes.length}.`,
    );
  }
}

try {
  validate(entry);

  const path = "/output/entry.txt";
  const expected = Buffer.from(entry, "utf8");

  mkdirSync("/output", { recursive: true });
  writeFileSync(path, expected);

  const actual = readFileSync(path);

  if (!actual.equals(expected)) {
    throw new Error(
      `Written bytes do not match the exact entry: wrote ${actual.length} bytes, expected ${expected.length}.`,
    );
  }

  if (statSync(path).size !== expected.length) {
    throw new Error(
      `Output file size is ${statSync(path).size} bytes, expected ${expected.length}.`,
    );
  }

  validateBytes(actual);
} catch (error) {
  console.error(
    `Entry generation failed: ${
      error instanceof Error ? error.message : String(error)
    }`,
  );
  process.exitCode = 1;
}
