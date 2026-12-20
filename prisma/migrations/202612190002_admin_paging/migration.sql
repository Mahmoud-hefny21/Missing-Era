CREATE INDEX "Inquiry_createdAt_id_idx" ON "Inquiry"("createdAt", "id");
CREATE INDEX "ActivityLog_entityType_entityId_createdAt_idx" ON "ActivityLog"("entityType", "entityId", "createdAt");