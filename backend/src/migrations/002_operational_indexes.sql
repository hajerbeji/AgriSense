-- Operational indexes and the optional crop foreign key.
ALTER TABLE readings ADD INDEX idx_readings_zone_time (zoneId, recordedAt);
ALTER TABLE rules ADD INDEX idx_rules_org_enabled (organizationId, enabled);
ALTER TABLE devices ADD INDEX idx_devices_org_status (organizationId, status);
ALTER TABLE incidents ADD INDEX idx_incidents_zone_status (zoneId, status);
ALTER TABLE zones ADD CONSTRAINT fk_zones_crop FOREIGN KEY (cropId) REFERENCES crops(id);
