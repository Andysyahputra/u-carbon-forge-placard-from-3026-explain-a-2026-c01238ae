import {
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";

const entry = "This hexagonal steel Allen key, supplied with a flat-pack bookcase in 2026, was used to assemble it and then kept in a kitchen drawer for forty years in case the bookcase needed to be flat again.";

function validate(text: string): void {
  const count = Array.from(text).length;

  if (count < 1 || count > 280 || text.trim().length === 0) {
    throw new Error(`Expected 1-280 nonblank characters; got ${count}.`);
  }

  if (!/^[^.!?\r\n]+\.$/u.test(text)) {
    throw new Error(
      "Expected one sentence with one final period and no line breaks.",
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
    throw new Error("Written bytes do not match the exact entry.");
  }

  validate(actual.toString("utf8"));
} catch (error) {
  console.error(
    `Entry generation failed: ${
      error instanceof Error ? error.message : String(error)
    }`,
  );
  process.exitCode = 1;
}
