const fs = require("node:fs"),
  assert = require("node:assert/strict");
const { PrismaClient } = require("@prisma/client");
const env = require("dotenv").parse(
  fs.readFileSync(process.argv[2] === "stage" ? ".env.runtime-stage" : ".env"),
);
async function check(url) {
  const db = new PrismaClient({ datasourceUrl: url, errorFormat: "minimal" });
  try {
    const [result] =
      await db.$queryRaw`SELECT current_user='missing_era_runtime' AS expected,
 NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls) AS restricted,
 NOT EXISTS(SELECT 1 FROM pg_auth_members WHERE member=pg_roles.oid) AS no_memberships,
 NOT has_database_privilege(current_database(),'CREATE') AS no_schema_ddl,
 NOT has_schema_privilege('public','CREATE') AS no_table_ddl,
 NOT has_table_privilege('public._prisma_migrations','SELECT,INSERT,UPDATE,DELETE') AS no_migrations,
 NOT has_table_privilege('public."ActivityLog"','UPDATE,DELETE,TRUNCATE') AS append_only,
 NOT has_table_privilege('public."User"','DELETE,TRUNCATE') AS no_staff_deletion,
 has_function_privilege('public.staff_factor(text,integer,text,text,integer)','EXECUTE') AS scoped_enrollment,
 has_column_privilege('public."AdminSession"','expiresAt','UPDATE') AND NOT has_column_privilege('public."AdminSession"','userId','UPDATE') AS session_refresh,
 NOT has_column_privilege('public."User"','factor','UPDATE') AS no_factor_reset,
 NOT has_column_privilege('public."Inquiry"','email','UPDATE') AS no_recipient_change,
 NOT has_table_privilege('public."Inquiry"','DELETE,TRUNCATE') AS no_inquiry_deletion,
 NOT EXISTS(SELECT 1 FROM pg_tables WHERE schemaname LIKE 'qa_%' AND has_schema_privilege(schemaname,'USAGE') AND has_table_privilege(format('%I.%I',schemaname,tablename),'SELECT,INSERT,UPDATE,DELETE')) AS no_qa_access,
 has_column_privilege('public."User"','lastStep','UPDATE') AND has_column_privilege('public."Inquiry"','status','UPDATE') AND has_table_privilege('public."ActivityLog"','INSERT') AS expected_writes
 FROM pg_roles WHERE rolname=current_user`;
    for (const [check, value] of Object.entries(result)) {
      if (value !== true) throw Object.assign(Error(), { control: check });
    }
    const tables = [
      db.user,
      db.adminSession,
      db.project,
      db.service,
      db.founder,
      db.inquiry,
      db.siteSetting,
      db.activityLog,
      db.bucket,
    ];
    for (const model of tables) await model.count();
    console.log(
      Object.keys(result).length,
      "privilege checks and",
      tables.length,
      "read checks passed",
    );
  } finally {
    await db.$disconnect();
  }
}
async function main() {
  for (const url of [env.DATABASE_URL, env.DIRECT_URL]) await check(url);
}
main().catch((e) => {
  console.error("Runtime verification failed", e.control || e.code || e.name);
  process.exitCode = 1;
});
