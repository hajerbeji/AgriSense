import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController, AuthService, JwtAuthGuard, RolesGuard } from './auth';
import { DashboardController, DashboardService, RuleController, IncidentController, AnalyticsController, AuditController, ResourceController } from './api';
import { SimulatorService, TelemetryController, TelemetryService } from './telemetry';
import { Crop, Device, Farm, Incident, IncidentHistory, Organization, Reading, Rule, Session, User, Zone, AuditLog, Recommendation } from './entities';
import { HealthController } from './health';
import { OfflineMonitor } from './offline-monitor';
import { AdminController } from './admin';
import { ExtendedAnalyticsController } from './analytics-extended';
import { IncidentHistoryController } from './incident-history';
import { RetentionService } from './retention';
import { SmartFarmMapController } from './map';
import { RecommendationController, RecommendationService } from './recommendation';

const databaseUrl = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : undefined;
const databaseConfig = {
  host: process.env.DB_HOST || databaseUrl?.hostname || 'mysql',
  port: Number(process.env.DB_PORT || databaseUrl?.port || 3306),
  username: process.env.DB_USER || (databaseUrl?.username ? decodeURIComponent(databaseUrl.username) : 'agrisense'),
  password: process.env.DB_PASSWORD || (databaseUrl?.password ? decodeURIComponent(databaseUrl.password) : 'agrisense_dev'),
  database: process.env.DB_NAME || databaseUrl?.pathname?.replace(/^\//, '') || 'agrisense'
};

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    JwtModule.register({ secret: process.env.JWT_SECRET || 'local-change-me', signOptions: { expiresIn: '15m' } }),
    TypeOrmModule.forRoot({ type: 'mysql', ...databaseConfig, extra: { allowPublicKeyRetrieval: process.env.NODE_ENV !== 'production' && process.env.DB_SSL !== 'true', ssl: process.env.DB_SSL === 'true' ? {} : undefined }, entities: [Organization, User, Farm, Zone, Crop, Device, Reading, Rule, Incident, IncidentHistory, AuditLog, Session, Recommendation], synchronize: process.env.TYPEORM_SYNCHRONIZE === 'true', retryAttempts: 20, retryDelay: 3000 }),
    TypeOrmModule.forFeature([Organization, User, Farm, Zone, Crop, Device, Reading, Rule, Incident, IncidentHistory, AuditLog, Session, Recommendation])
  ],
  controllers: [HealthController, AuthController, AdminController, DashboardController, RuleController, IncidentController, IncidentHistoryController, AnalyticsController, ExtendedAnalyticsController, AuditController, ResourceController, TelemetryController, SmartFarmMapController, RecommendationController],
  providers: [AuthService, JwtAuthGuard, RolesGuard, DashboardService, TelemetryService, SimulatorService, OfflineMonitor, RetentionService, RecommendationService]
})
export class AppModule implements OnModuleInit {
  constructor(private readonly sim: SimulatorService) {}
  onModuleInit() { this.sim.seedAndStart(); }
}
