// Operator-only local logical recovery drill. Restore always targets fresh in-memory PostgreSQL.
require("dotenv/config");
const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto"),
  assert = require("node:assert/strict");
const { PrismaClient } = require("@prisma/client");
const tables = [
  "User",
  "Project",
  "Service",
  "Founder",
  "Inquiry",
  "SiteSetting",
  "ActivityLog",
  "Bucket",
];
const dir = process.env.SNAPSHOT_DIR;
const key = Buffer.from(process.env.RECOVERY_KEY || "", "base64");
const select = (name) =>
  "SELECT COALESCE(jsonb_agg(to_jsonb(t) ORDER BY " +
  (name === "Bucket" ? "key" : "id") +
  "),'[]'::jsonb) AS rows FROM public." +
  '"' +
  name +
  '" t';
async function snapshot() {
  const client = new PrismaClient({
    datasourceUrl: process.env.DIRECT_URL,
    errorFormat: "minimal",
  });
  try {
    const data = await client.$transaction(
      async (tx) => {
        await tx.$executeRaw`SET TRANSACTION READ ONLY`;
        const tablesData = {};
        for (const name of tables) {
          // Only the fixed identifiers above are used in snapshot SQL.
          tablesData[name] = (await tx.$queryRawUnsafe(select(name)))[0].rows;
        }
        return tablesData;
      },
      { isolationLevel: "RepeatableRead", timeout: 60000 },
    );
    const root = "prisma/migrations";
    const ddl = fs
      .readdirSync(root)
      .filter((d) => /^\d+_/.test(d))
      .sort()
      .map((d) => fs.readFileSync(path.join(root, d, "migration.sql"), "utf8"));
    const nonce = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, nonce);
    const body = Buffer.concat([
      cipher.update(JSON.stringify({ ddl, data })),
      cipher.final(),
    ]);
    const file = path.join(dir, "snapshot-" + Date.now() + ".enc");
    fs.writeFileSync(file, Buffer.concat([nonce, cipher.getAuthTag(), body]), {
      flag: "wx",
    });
    console.log(
      "Encrypted application snapshot written",
      tables.length,
      "tables",
    );
  } finally {
    await client.$disconnect();
  }
}
async function restore() {
  const {
    PGlite,
  } = require("../.local/recovery/node_modules/@electric-sql/pglite");
  const file = fs
    .readdirSync(dir)
    .filter((n) => /^snapshot-\d+\.enc$/.test(n))
    .sort()
    .at(-1);
  const bytes = fs.readFileSync(path.join(dir, file));
  const dec = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    bytes.subarray(0, 12),
  );
  dec.setAuthTag(bytes.subarray(12, 28));
  const { data, ddl } = JSON.parse(
    Buffer.concat([dec.update(bytes.subarray(28)), dec.final()]).toString(),
  );
  const local = new PGlite();
  try {
    for (const migration of ddl) await local.exec(migration);
    let total = 0;
    for (const name of tables) {
      await local.query(
        'INSERT INTO public."' +
          name +
          '" SELECT * FROM jsonb_populate_recordset(NULL::public."' +
          name +
          '",$1::jsonb)',
        [JSON.stringify(data[name])],
      );
      const rows = (await local.query(select(name))).rows[0].rows;
      assert.deepStrictEqual(rows, data[name]);
      total += rows.length;
    }
    console.log(
      "Restore verified",
      file,
      ddl.length,
      "migrations",
      tables.length,
      "tables",
      total,
      "rows",
    );
  } finally {
    await local.close();
  }
}
async function main() {
  assert.equal(key.length, 32);
  if (process.argv[2] === "snapshot") await snapshot();
  else if (process.argv[2] === "restore") await restore();
  else throw Error();
}
main().catch((e) => {
  console.error("Recovery operation failed", e.name, e.code || "");
  process.exitCode = 1;
});
