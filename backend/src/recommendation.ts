import {Body,Controller,Get,Injectable,Patch,Param,Query,Req} from '@nestjs/common';
import {ApiBearerAuth,ApiTags} from '@nestjs/swagger';
import {InjectRepository} from '@nestjs/typeorm';
import {Between,LessThanOrEqual,MoreThan,MoreThanOrEqual,Repository} from 'typeorm';
import {Farm,Reading,Recommendation,Rule,Zone} from './entities';
import {Protected} from './auth';
import {RecommendationStatusDto} from './resource-dto';

@Injectable()
export class RecommendationService {
  constructor(@InjectRepository(Recommendation) private recommendations:Repository<Recommendation>,@InjectRepository(Rule) private rules:Repository<Rule>,@InjectRepository(Zone) private zones:Repository<Zone>,@InjectRepository(Farm) private farms:Repository<Farm>){ }
  async evaluate(reading:Reading){
    const rules=await this.rules.find({where:{organizationId:reading.organizationId,enabled:true}});
    const zone=await this.zones.findOneBy({id:reading.zoneId,organizationId:reading.organizationId});
    const farm=zone?await this.farms.findOneBy({id:zone.farmId,organizationId:reading.organizationId}):null;
    for(const rule of rules){
      const value=Number((reading as any)[rule.metric]); const threshold=Number(rule.threshold);
      const hit=rule.operator==='<'?value<threshold:rule.operator==='>'?value>threshold:value===threshold;
      if(!hit)continue;
      const key=`${reading.organizationId}:${reading.zoneId}:${rule.id}`;
      const active=await this.recommendations.findOne({where:{deduplicationKey:key,status:'NEW'}});
      if(active)continue;
      const cooldownStart=new Date(Date.now()-Number(rule.cooldownMinutes||0)*60000);
      const recent=await this.recommendations.findOne({where:{deduplicationKey:key,generatedAt:MoreThan(cooldownStart)}});
      if(recent)continue;
      const priority=rule.severity==='CRITICAL'?'CRITICAL':rule.severity==='WARNING'?'HIGH':'MEDIUM';
      const action=this.actionFor(rule.metric);
      await this.recommendations.save({organizationId:reading.organizationId,farmId:farm?.id||null,zoneId:reading.zoneId,deviceId:reading.deviceId,ruleId:rule.id,priority,title:`${zone?.name||'Zone'} — ${rule.name}`,reason:`${rule.metric} is ${value}, which is ${rule.operator} the configured threshold of ${threshold}.`,suggestedAction:action,supportingMeasurements:{soilMoisture:Number(reading.soilMoisture),airTemperature:Number(reading.airTemperature),airHumidity:Number(reading.airHumidity),waterFlow:Number(reading.waterFlow),reservoirLevel:Number(reading.reservoirLevel),observed:value,threshold},status:'NEW',deduplicationKey:key,resolvedAt:null});
    }
  }
  private actionFor(metric:string){const actions:any={soilMoisture:'Inspect the irrigation system and consider watering this zone, then recheck soil moisture.',airTemperature:'Inspect heat stress indicators and review shade or irrigation conditions.',airHumidity:'Inspect ventilation and crop humidity conditions.',waterFlow:'Inspect pipes, valves and possible leaks before changing irrigation settings.',reservoirLevel:'Check the reservoir level and refill planning for this zone.'};return actions[metric]||'Inspect the affected zone and verify the sensor reading.';}
}

@ApiTags('recommendations') @ApiBearerAuth() @Controller('v1/recommendations')
 export class RecommendationController {
 constructor(@InjectRepository(Recommendation) private repo:Repository<Recommendation>){ }
 @Get() @Protected() list(@Req() req:any,@Query('status') status?:string,@Query('priority') priority?:string,@Query('zoneId') zoneId?:string,@Query('farmId') farmId?:string,@Query('from') from?:string,@Query('to') to?:string){
   // Platform administrators operate across tenants; managers/operators remain tenant-scoped.
   const where:any = req.user.role === 'ADMIN' ? {} : {organizationId:req.user.organizationId};
   if(status)where.status=status;if(priority)where.priority=priority;if(zoneId)where.zoneId=zoneId;if(farmId)where.farmId=farmId;
   const start=from?new Date(from):undefined;const end=to?new Date(`${to}T23:59:59`):undefined;
   if(start&&end)where.generatedAt=Between(start,end);else if(start)where.generatedAt=MoreThanOrEqual(start);else if(end)where.generatedAt=LessThanOrEqual(end);
   return this.repo.find({where,order:{generatedAt:'DESC'},take:200});
 }
 @Patch(':id/status') @Protected() async status(@Param('id') id:string,@Body() body:RecommendationStatusDto,@Req() req:any){const item=await this.repo.findOneBy({id,organizationId:req.user.organizationId});if(!item)return null;return this.repo.manager.transaction(async manager=>{item.status=body.status;if(body.status==='COMPLETED'||body.status==='DISMISSED')item.resolvedAt=new Date();return manager.getRepository(Recommendation).save(item);});}
}
