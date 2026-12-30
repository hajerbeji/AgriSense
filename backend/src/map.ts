import { Controller, Get, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device, Farm, Reading, Zone } from './entities';
import { Protected } from './auth';

@ApiTags('smart-farm-map') @ApiBearerAuth() @Controller('v1/map')
export class SmartFarmMapController {
  constructor(
    @InjectRepository(Farm) private farms: Repository<Farm>,
    @InjectRepository(Zone) private zones: Repository<Zone>,
    @InjectRepository(Device) private devices: Repository<Device>,
    @InjectRepository(Reading) private readings: Repository<Reading>,
  ) {}

  @Get() @Protected() async map(@Req() req:any) {
    const organizationId = req.user.organizationId;
    const [farms, zones, devices] = await Promise.all([
      this.farms.find({where:{organizationId,active:true},order:{name:'ASC'}}),
      this.zones.find({where:{organizationId,active:true},order:{name:'ASC'}}),
      this.devices.find({where:{organizationId,active:true},order:{name:'ASC'}}),
    ]);
    const readingRows = await this.readings.find({where:{organizationId},order:{recordedAt:'DESC'},take:500});
    const latest = new Map<string, Reading>();
    for (const reading of readingRows) if (!latest.has(reading.deviceId)) latest.set(reading.deviceId, reading);
    const zonePayload = zones.map(zone => {
      const zoneDevices = devices.filter(device => device.zoneId === zone.id);
      const zoneReadings = zoneDevices.map(device => latest.get(device.id)).filter(Boolean) as Reading[];
      const moisture = zoneReadings.length ? zoneReadings.reduce((sum, reading) => sum + Number(reading.soilMoisture), 0) / zoneReadings.length : null;
      const state = moisture === null ? 'NO_DATA' : moisture < 32 ? 'IRRIGATION_NEEDED' : moisture < 40 ? 'WARNING' : 'NORMAL';
      return { ...zone, state, currentSoilMoisture: moisture === null ? null : Number(moisture.toFixed(1)), sensorCount: zoneDevices.length, onlineSensors: zoneDevices.filter(device => device.status === 'ONLINE').length, devices: zoneDevices.map(device => ({...device, latestReading: latest.get(device.id) || device.latestReading})) };
    });
    return farms.map(farm => ({...farm, zones: zonePayload.filter(zone => zone.farmId === farm.id)}));
  }
}
