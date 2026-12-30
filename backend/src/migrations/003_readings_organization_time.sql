-- Analytics primarily filters telemetry by organization and time range.
ALTER TABLE readings ADD INDEX idx_readings_org_time (organizationId, recordedAt);
