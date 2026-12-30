import {Controller,Get} from '@nestjs/common';
@Controller('health') export class HealthController { @Get() check(){return {status:'ok',service:'agrisense-api',timestamp:new Date().toISOString()};} }
