import {Body,Controller,Get,Post,Param,Req} from '@nestjs/common';
import {ApiBearerAuth,ApiTags} from '@nestjs/swagger';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {AuditLog,Incident,IncidentHistory} from './entities';
import {IncidentCommentDto} from './resource-dto';
import {Protected} from './auth';
@ApiTags('incidents') @ApiBearerAuth() @Controller('v1/incidents') export class IncidentHistoryController {constructor(@InjectRepository(AuditLog) private audit:Repository<AuditLog>,@InjectRepository(Incident) private incidents:Repository<Incident>,@InjectRepository(IncidentHistory) private historyRepo:Repository<IncidentHistory>){} @Get(':id/history') @Protected() async history(@Param('id') id:string,@Req() req:any){const incident=await this.incidents.findOneBy({id,organizationId:req.user.organizationId});if(!incident)return [];return this.historyRepo.find({where:{organizationId:req.user.organizationId,incidentId:id},order:{createdAt:'ASC'}});} @Post(':id/comments') @Protected() async comment(@Param('id') id:string,@Body() body:IncidentCommentDto,@Req() req:any){const incident=await this.incidents.findOneBy({id,organizationId:req.user.organizationId});if(!incident)return null;return this.historyRepo.save({incidentId:id,organizationId:req.user.organizationId,userId:req.user.sub,fromStatus:incident.status,toStatus:incident.status,comment:body.comment});}}
