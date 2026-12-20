-- Apply as the migration operator after creating a dedicated login without memberships.
GRANT USAGE ON SCHEMA public TO missing_era_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON public."Project",public."Founder",public."Service" TO missing_era_runtime;
GRANT SELECT, INSERT ON public."ActivityLog" TO missing_era_runtime;
GRANT SELECT, INSERT, UPDATE ("value","updatedAt") ON public."SiteSetting" TO missing_era_runtime;
GRANT SELECT, INSERT, UPDATE ("status","confirmedMeetingAt","adminNotes","updatedAt") ON public."Inquiry" TO missing_era_runtime;
GRANT SELECT, INSERT, UPDATE ("hits"), DELETE ON public."Bucket" TO missing_era_runtime;
GRANT SELECT, INSERT ("id","createdAt","updatedAt","name","username","passwordHash","role","isActive","version"),
UPDATE ("name","username","passwordHash","role","isActive","version","lastStep","lastLoginAt","deletedAt","recoveryHashes","updatedAt") ON public."User" TO missing_era_runtime;

GRANT EXECUTE ON FUNCTION public.staff_factor(text,integer,text,text,integer) TO missing_era_runtime;
GRANT SELECT,INSERT,DELETE,UPDATE("expiresAt") ON public."AdminSession" TO missing_era_runtime;
