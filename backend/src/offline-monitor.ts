import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Device, Incident } from './entities';

/** Detects missing telemetry independently from the simulator so the rule also works with real ingestion. */
@Injectable()
export class OfflineMonitor implements OnModuleInit {
  constructor(@InjectRepository(Device) private devices: Repository<Device>, @InjectRepository(Incident) private incidents: Repository<Incident>) {}
  onModuleInit() { setInterval(() => this.scan(), 15000); }
  async scan() {
    const cutoff = new Date(Date.now() - Number(process.env.MISSING_READING_AFTER_MS || 30000));
    const devices = await this.devices.find({ where: { lastSeenAt: LessThan(cutoff) } });
    for (const device of devices) {
      if (device.status !== 'OFFLINE') { device.status = 'OFFLINE'; await this.devices.save(device); }
      const active = await this.incidents.findOne({ where: { deviceId: device.id, organizationId: device.organizationId, title: 'Missing sensor readings', status: 'OPEN' } });
      if (!active) await this.incidents.save({ title: 'Missing sensor readings', ruleId: 'system-missing-reading', deviceId: device.id, zoneId: device.zoneId, organizationId: device.organizationId, severity: 'CRITICAL', status: 'OPEN', reason: `No reading received since ${device.lastSeenAt?.toISOString() || 'never'}.`, measurement: { lastSeenAt: device.lastSeenAt?.toISOString() || null } } as any);
    }
  }
}
