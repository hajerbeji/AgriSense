import { Controller, Get, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Device, Farm, Reading, Zone } from './entities';
import { Protected } from './auth';

@ApiTags('analytics') @ApiBearerAuth() @Controller('v1/analytics/extended')
export class ExtendedAnalyticsController {
  constructor(@InjectRepository(Reading) private readings:Repository<Reading>, @InjectRepository(Device) private devices:Repository<Device>, @InjectRepository(Zone) private zones:Repository<Zone>, @InjectRepository(Farm) private farms:Repository<Farm>) {}

  @Get('readings') @Protected() async readingsList(@Req() req:any,@Query('from') from?:string,@Query('to') to?:string,@Query('deviceId') deviceId?:string,@Query('zoneId') zoneId?:string,@Query('page') page='1',@Query('limit') limit='100',@Query('farmId') farmId?:string) {
    const start=from?new Date(from):new Date(Date.now()-7*86400000); const end=to?new Date(to):new Date(); const take=Math.min(Math.max(Number(limit)||100,1),500); const skip=(Math.max(Number(page)||1,1)-1)*take; const where:any={organizationId:req.user.organizationId,recordedAt:Between(start,end)}; if(deviceId)where.deviceId=deviceId;if(zoneId)where.zoneId=zoneId;if(farmId){const zones=await this.zones.find({where:{farmId,organizationId:req.user.organizationId},select:['id']});where.zoneId=zones.length?zones.map(z=>z.id):'__no_matching_zone__';} const [items,total]=await this.readings.findAndCount({where,order:{recordedAt:'ASC'},skip,take}); return {items,total,page:Number(page)||1,limit:take,from:start,to:end};
  }
  @Get('summary') @Protected() async summary(@Req() req:any,@Query('from') from?:string,@Query('to') to?:string,@Query('zoneId') zoneId?:string){
    const start=from?new Date(from):new Date(Date.now()-86400000);const end=to?new Date(to):new Date();const where:any={organizationId:req.user.organizationId,recordedAt:Between(start,end)};if(zoneId)where.zoneId=zoneId;const rows=await this.readings.find({where});const flow=rows.reduce((s,r)=>s+Number(r.waterFlow),0);const baseline=rows.length*15;const actual=flow;const average=(field:string)=>rows.length?Number((rows.reduce((s,r)=>s+Number((r as any)[field]),0)/rows.length).toFixed(2)):0;return {period:{from:start,to:end},measurements:rows.length,waterConsumption:{value:Number(flow.toFixed(2)),unit:'L/min-sample-sum',formula:'sum(flow readings)',assumption:'Each reading represents the configured simulator interval; convert to litres over time for physical billing.'},resourceEfficiency:{baseline,actual,savingEstimatePercent:baseline?Number(((baseline-actual)/baseline*100).toFixed(2)):0,unit:'percent',isMeasured:false,formula:'(baseline - actual) / baseline * 100',assumptions:'Baseline is 15 flow units per stored reading and is a synthetic comparison only.'},averages:{soilMoisture:average('soilMoisture'),airTemperature:average('airTemperature'),airHumidity:average('airHumidity'),waterFlow:average('waterFlow'),reservoirLevel:average('reservoirLevel')}};
  }
  @Get('filters') @Protected() async filters(@Req() req:any){return {farms:await this.farms.find({where:{organizationId:req.user.organizationId,active:true}}),zones:await this.zones.find({where:{organizationId:req.user.organizationId,active:true}}),devices:await this.devices.find({where:{organizationId:req.user.organizationId}})};}
}
