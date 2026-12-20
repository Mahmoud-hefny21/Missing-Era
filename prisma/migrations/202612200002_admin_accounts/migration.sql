BEGIN;
ALTER TABLE "User" RENAME COLUMN "email" TO "username";
ALTER INDEX "User_email_key" RENAME TO "User_username_key";
UPDATE "User" SET username=lower(btrim(username)) WHERE username<>lower(btrim(username));
ALTER TABLE "User" ADD COLUMN "lastLoginAt" timestamp(3), ADD COLUMN "deletedAt" timestamp(3),
 ADD COLUMN "recoveryHashes" text[] NOT NULL DEFAULT ARRAY[]::text[],
 ADD CONSTRAINT "username_normalized" CHECK(username=lower(btrim(username)) AND username<>''),
 ADD CONSTRAINT "founder_access" CHECK(username NOT IN ('mahmoud.founder@missingera.com','rozan.cofounder@missingera.com','ismail.cofounder@missingera.com') OR role='SUPER_ADMIN');
CREATE TABLE "AdminSession"(
 digest text PRIMARY KEY,
 "userId" text NOT NULL REFERENCES "User"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 version integer NOT NULL, "expiresAt" timestamp(3) NOT NULL, "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "AdminSession_userId_idx" ON "AdminSession"("userId");
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");

-- The runtime never gets general UPDATE on the encrypted factor column.
CREATE FUNCTION staff_factor(target text, expected integer, ciphertext text, actor text, actor_version integer)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
 IF ciphertext IS NULL THEN
   IF NOT EXISTS (SELECT 1 FROM "User" WHERE id=actor AND version=actor_version AND "isActive" AND "deletedAt" IS NULL AND role='SUPER_ADMIN' AND factor IS NOT NULL)
   THEN RETURN false; END IF;
   UPDATE "User" SET factor=NULL WHERE id=target AND version=expected AND "deletedAt" IS NULL;
 ELSE
   UPDATE "User" SET factor=ciphertext WHERE id=target AND version=expected AND factor IS NULL AND "isActive" AND "deletedAt" IS NULL;
 END IF;
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION staff_factor(text,integer,text,text,integer) FROM PUBLIC;
DO $$
BEGIN
 EXECUTE format('ALTER FUNCTION staff_factor(text,integer,text,text,integer) SET search_path=pg_catalog,%I,pg_temp',current_schema());
 IF current_schema()='public' AND EXISTS(SELECT 1 FROM pg_roles WHERE rolname='missing_era_runtime') THEN
  GRANT EXECUTE ON FUNCTION staff_factor(text,integer,text,text,integer) TO missing_era_runtime;
  GRANT SELECT,INSERT,DELETE,UPDATE("expiresAt") ON "AdminSession" TO missing_era_runtime;
  GRANT UPDATE("lastLoginAt","deletedAt","recoveryHashes") ON "User" TO missing_era_runtime;
 END IF;
END $$;
COMMIT;