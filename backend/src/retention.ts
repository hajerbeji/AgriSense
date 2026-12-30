import {Injectable,OnModuleInit,Logger} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {LessThan,Repository} from 'typeorm';
import {Reading} from './entities';
@Injectable() export class RetentionService implements OnModuleInit {private logger=new Logger('Retention');constructor(@InjectRepository(Reading) private readings:Repository<Reading>){}onModuleInit(){setInterval(()=>this.purge(),24*60*60*1000);this.purge();}async purge(){const days=Math.max(1,Number(process.env.TELEMETRY_RETENTION_DAYS||365));const cutoff=new Date(Date.now()-days*86400000);const result=await this.readings.delete({recordedAt:LessThan(cutoff)});if(result.affected)this.logger.log(JSON.stringify({action:'telemetry_retention',deleted:result.affected,retentionDays:days}));}}
