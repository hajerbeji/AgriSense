import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from './app.service';
import { SmartFarmMapComponent } from './smart-farm-map.component';
import { Router } from '@angular/router';

@Component({ selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule, SmartFarmMapComponent], templateUrl: './app.component.html' })
export class AppComponent implements OnInit, OnDestroy {
  api = inject(ApiService); router = inject(Router); Math = Math;
  email = 'manager@agrisense.local'; password = 'Demo123!'; view = 'overview'; modal = '';
  loading = false; error = ''; success = ''; data: any; analytics: any;
  recommendationItems: any[] = []; recommendationPriority = 'ALL'; recommendationStatus = 'ALL'; recommendationsError = '';
  mapFarms: any[] = []; farms: any[] = []; zones: any[] = []; crops: any[] = []; devices: any[] = [];
  rules: any[] = []; incidents: any[] = []; readings: any[] = []; users: any[] = []; organizations: any[] = [];
  audit: any[] = []; history: any[] = []; selected: any; selectedMapZone: any; selectedDevice: any; timer?: number; streamAbort?: AbortController; streamRetry?: number;
  farmDraft: any = { name: '', location: '', latitude: null, longitude: null };
  zoneDraft: any = { name: '', crop: '', cropId: '', areaHectares: 0, farmId: '' };
  deviceDraft: any = { name: '', serialNumber: '', zoneId: '' };
  ruleDraft: any = { name: '', metric: 'soilMoisture', operator: '<', threshold: 32, severity: 'WARNING', cooldownMinutes: 15 };
  userDraft: any = { name: '', email: '', password: '', role: 'OPERATOR', organizationId: '' };
  orgName = ''; cropName = ''; cropVariety = ''; from = ''; to = ''; zoneId = ''; analyticsFarmId = ''; analyticsDeviceId = ''; analyticsPage = 1; analyticsPageSize = 50; analyticsTotal = 0; auditSearch = '';
  deviceSearch = ''; deviceZoneFilter = ''; deviceStatusFilter = 'ALL'; incidentStatusFilter = 'ALL'; incidentSeverityFilter = 'ALL'; incidentFrom = ''; incidentTo = '';
  nav = [{ id: 'overview', label: 'Dashboard', icon: '⌂' }, { id: 'organizations', label: 'Organizations', icon: '◈' }, { id: 'farms', label: 'Farms & zones', icon: '▦' }, { id: 'crops', label: 'Crops catalogue', icon: '♧' }, { id: 'devices', label: 'Devices', icon: '◌' }, { id: 'monitoring', label: 'Live monitoring', icon: '◉' }, { id: 'incidents', label: 'Alerts & incidents', icon: '⚑' }, { id: 'rules', label: 'Rules configuration', icon: '⚙' }, { id: 'recommendations', label: 'Recommendations', icon: '✦' }, { id: 'analytics', label: 'Analytics & reports', icon: '⌁' }, { id: 'admin', label: 'Users & roles', icon: '♙' }, { id: 'audit', label: 'Audit logs', icon: '◫' }, { id: 'settings', label: 'Settings', icon: '☼' }];
  titles: any = { overview: 'Dashboard', organizations: 'Organizations', farms: 'Farms & zones', crops: 'Crops catalogue', devices: 'Device management', monitoring: 'Live monitoring', incidents: 'Alerts & incidents', rules: 'Rules configuration', recommendations: 'Recommendations', analytics: 'Analytics & reports', admin: 'Users & roles', audit: 'Audit logs', settings: 'Settings' };
  metrics = [{ key: 'soilMoisture', label: 'Soil moisture', unit: '%' }, { key: 'airTemperature', label: 'Air temperature', unit: '°C' }, { key: 'airHumidity', label: 'Air humidity', unit: '%' }, { key: 'waterFlow', label: 'Water flow', unit: 'L/min' }, { key: 'reservoirLevel', label: 'Reservoir level', unit: '%' }];
  get user() { return this.api.user; } get canManage() { return ['ADMIN', 'MANAGER'].includes(this.user?.role); } get isAdmin() { return this.user?.role === 'ADMIN'; }
  get visibleNav() { const role = this.user?.role; return this.nav.filter(n => role === 'ADMIN' || (role === 'MANAGER' ? !['organizations', 'crops', 'audit'].includes(n.id) : !['organizations', 'crops', 'admin', 'audit', 'rules'].includes(n.id))); }
  get filteredAudit() { const q = this.auditSearch.toLowerCase(); return this.audit.filter(a => !q || `${a.action} ${a.resource} ${a.userId}`.toLowerCase().includes(q)); }
  get filteredDevices() { const q = this.deviceSearch.toLowerCase(); return this.devices.filter(d => (!q || `${d.name} ${d.serialNumber}`.toLowerCase().includes(q)) && (!this.deviceZoneFilter || d.zoneId === this.deviceZoneFilter) && (this.deviceStatusFilter === 'ALL' || (this.deviceStatusFilter === 'ARCHIVED' ? !d.active : d.status === this.deviceStatusFilter && d.active))); }
  get filteredIncidents() { return this.incidents.filter(i => (this.incidentStatusFilter === 'ALL' || i.status === this.incidentStatusFilter) && (this.incidentSeverityFilter === 'ALL' || i.severity === this.incidentSeverityFilter) && (!this.incidentFrom || new Date(i.createdAt) >= new Date(this.incidentFrom)) && (!this.incidentTo || new Date(i.createdAt) <= new Date(`${this.incidentTo}T23:59:59`))); }
  get filteredReadings() { return this.readings.filter(r => !this.zoneId || r.zoneId === this.zoneId); }
  get criticalIncidents() { return this.incidents.filter(i => i.severity === 'CRITICAL').length; }
  get highIncidents() { return this.incidents.filter(i => i.severity === 'HIGH' || i.severity === 'WARNING').length; }
  get mediumIncidents() { return this.incidents.filter(i => i.severity === 'MEDIUM').length; }
  get lowIncidents() { return this.incidents.filter(i => i.severity === 'LOW' || i.severity === 'INFO').length; }
  get newRecommendations() { return this.recommendationItems.filter(r => r.status === 'NEW').length; }
  get criticalRecommendations() { return this.recommendationItems.filter(r => r.priority === 'CRITICAL').length; }
  get highRecommendations() { return this.recommendationItems.filter(r => r.priority === 'HIGH').length; }
  get completedRecommendations() { return this.recommendationItems.filter(r => r.status === 'COMPLETED').length; }
  chartPoints(metric: string) { const source = this.filteredReadings; const rows = source.length > 24 ? source.filter((_, i) => i % Math.ceil(source.length / 24) === 0).slice(0, 24) : source; if (!rows.length) return ''; const values = rows.map(r => Number(r[metric]) || 0); const max = metric === 'airTemperature' ? 50 : metric === 'waterFlow' ? Math.max(30, ...values) * 1.1 : 100; return values.map((v, i) => `${10 + i * Math.max(0, 740 / Math.max(values.length - 1, 1))} ${205 - (Math.min(v, max) / max) * 180}`).join(' '); }
  chartSeries(metric: string) { const source = this.filteredReadings; const rows = source.length > 24 ? source.filter((_, i) => i % Math.ceil(source.length / 24) === 0).slice(0, 24) : source; if (!rows.length) return []; const max = metric === 'airTemperature' ? 50 : metric === 'waterFlow' ? Math.max(30, ...rows.map(r => Number(r[metric]) || 0)) * 1.1 : 100; return rows.map((r, i) => { const value = Number(r[metric]) || 0; return { x: 10 + i * Math.max(0, 740 / Math.max(rows.length - 1, 1)), y: 205 - (Math.min(value, max) / max) * 180, value, date: new Date(r.recordedAt).toLocaleString() }; }); }
  severityGradient() { const total = this.incidents.length || 1; const c = this.criticalIncidents / total * 100; const h = this.highIncidents / total * 100; const m = this.mediumIncidents / total * 100; return `conic-gradient(#dc2626 0 ${c}%, #f59e0b ${c}% ${c + h}%, #facc15 ${c + h}% ${c + h + m}%, #22c55e ${c + h + m}% 100%)`; }
  ngOnInit() { const initial = location.pathname.slice(1); if (initial && this.titles[initial]) this.view = initial; if (this.api.token$.value) { this.refresh(); this.startLiveStream(); } this.api.token$.subscribe(t => { if (t) { this.refresh(); this.startLiveStream(); } }); }
  ngOnDestroy() { if (this.timer) clearInterval(this.timer); if (this.streamRetry) clearTimeout(this.streamRetry); this.streamAbort?.abort(); }
  async login() { try { await this.api.login(this.email, this.password); this.refresh(); this.startLiveStream(); } catch { this.error = 'Unable to sign in. Check your credentials.'; } }
  forgotPassword() { this.notice('Password reset instructions will be sent to your email when email delivery is configured.'); }
  logout() { this.api.logout(); }
  refresh() { if (this.loading) return; this.loading = true; this.api.dashboard().subscribe({ next: x => this.data = x, error: () => this.error = 'Dashboard unavailable.', complete: () => this.loading = false }); this.recommendationsError = ''; this.api.recommendations({ priority: this.recommendationPriority === 'ALL' ? undefined : this.recommendationPriority, status: this.recommendationStatus === 'ALL' ? undefined : this.recommendationStatus }).subscribe({ next: x => { this.recommendationItems = Array.isArray(x) ? x : []; }, error: () => { this.recommendationItems = []; this.recommendationsError = 'Recommendations could not be loaded. Please refresh.'; } }); this.api.smartMap().subscribe(x => this.mapFarms = x); this.api.rules().subscribe(x => this.rules = x); this.api.incidents().subscribe(x => this.incidents = x); this.api.readings().subscribe(x => this.readings = x); this.api.resources('farms').subscribe(x => this.farms = x); this.api.resources('zones').subscribe(x => this.zones = x); this.api.resources('crops').subscribe(x => this.crops = x); this.api.resources('devices').subscribe(x => this.devices = x.map((d: any) => ({ ...d, latestReading: d.latestReading ? Object.fromEntries(Object.entries(d.latestReading).map(([k, v]: any) => [k, typeof v === 'number' ? Number(v.toFixed(3)) : v])) : d.latestReading }))); this.api.analyticsReadings({ from: this.from || undefined, to: this.to || undefined, zoneId: this.zoneId || undefined, farmId: this.analyticsFarmId || undefined, deviceId: this.analyticsDeviceId || undefined, page: this.analyticsPage, limit: this.analyticsPageSize }).subscribe(x => { this.readings = x.items || []; this.analyticsTotal = x.total || 0; }); this.api.analyticsSummary({ from: this.from || undefined, to: this.to || undefined, zoneId: this.zoneId || undefined }).subscribe(x => this.analytics = x); if (this.user?.role === 'ADMIN' || this.user?.role === 'MANAGER') this.api.users().subscribe(x => this.users = x); if (this.isAdmin) { this.api.organizations().subscribe(x => this.organizations = x); this.api.audit().subscribe(x => this.audit = x); } if (!this.timer) this.timer = window.setInterval(() => this.refresh(), 30000); }
  changeAnalyticsPage(delta: number) { const max = Math.max(1, Math.ceil(this.analyticsTotal / this.analyticsPageSize)); this.analyticsPage = Math.min(max, Math.max(1, this.analyticsPage + delta)); this.refresh(); }
  startLiveStream() { this.streamAbort?.abort(); if (this.streamRetry) clearTimeout(this.streamRetry); this.streamAbort = this.api.dashboardStream(data => { this.data = data; }, () => { this.streamRetry = window.setTimeout(() => this.startLiveStream(), 5000); }); }
  notice(message: string) { this.success = message; window.setTimeout(() => this.success = '', 3500); }
  openModal(name: string, item?: any) { this.modal = name; if (name === 'farm') this.farmDraft = item ? { ...item } : { name: '', location: '', latitude: null, longitude: null }; if (name === 'zone') this.zoneDraft = item ? { ...item } : { name: '', crop: '', cropId: '', areaHectares: 0, farmId: this.farms[0]?.id || '' }; if (name === 'device') this.deviceDraft = item ? { name: item.name, serialNumber: item.serialNumber, zoneId: item.zoneId, id: item.id } : { name: '', serialNumber: '', zoneId: '' }; if (name === 'rule') this.ruleDraft = item ? { ...item } : { name: '', metric: 'soilMoisture', operator: '<', threshold: 32, severity: 'WARNING', cooldownMinutes: 15 }; if (name === 'user') this.userDraft = item ? { ...item, password: '' } : { name: '', email: '', password: '', role: 'OPERATOR', organizationId: this.organizations[0]?.id || '' }; }
  closeModal() { this.modal = ''; }
  saveFarm() { const id = this.farmDraft.id; const call = id ? this.api.updateFarm(id, this.farmDraft) : this.api.createFarm(this.farmDraft); call.subscribe(() => { this.notice('Farm saved.'); this.closeModal(); this.refresh(); }); }
  archiveFarm(f: any) { if (confirm(`Archive ${f.name}? It will be hidden from active operations but retained in history.`)) this.api.updateFarm(f.id, { active: false }).subscribe(() => { this.notice('Farm archived.'); this.refresh(); }); }
  saveZone() { const id = this.zoneDraft.id; const call = id ? this.api.updateZone(id, this.zoneDraft) : this.api.createZone(this.zoneDraft); call.subscribe(() => { this.notice('Zone saved.'); this.closeModal(); this.refresh(); }); }
  archiveZone(z: any) { if (confirm(`Archive ${z.name}?`)) this.api.updateZone(z.id, { active: false }).subscribe(() => { this.notice('Zone archived.'); this.refresh(); }); }
  saveDevice() { const id = this.deviceDraft.id; const call = id ? this.api.updateDevice(id, this.deviceDraft) : this.api.createDevice(this.deviceDraft); call.subscribe(() => { this.notice('Sensor saved.'); this.closeModal(); this.refresh(); }); }
  toggleDevice(d: any) { this.api.updateDevice(d.id, { active: !d.active }).subscribe(() => { this.notice(d.active ? 'Sensor disabled.' : 'Sensor activated.'); this.refresh(); }); }
  selectDevice(d: any) { this.selectedDevice = d; this.view = 'monitoring'; }
  saveRule() { const id = this.ruleDraft.id; const call = id ? this.api.updateRule(id, this.ruleDraft) : this.api.createRule(this.ruleDraft); call.subscribe(() => { this.notice('Rule saved.'); this.closeModal(); this.refresh(); }); }
  updateRecommendation(item: any, status: string) { this.api.updateRecommendationStatus(item.id, status).subscribe(() => { this.notice('Recommendation status updated.'); this.refresh(); }); }
  setStatus(i: any, status: string) { this.api.updateIncident(i.id, status).subscribe(() => { this.notice('Incident updated.'); this.refresh(); }); }
  assign(i: any, userId: string) { if (userId) this.api.assignIncident(i.id, userId).subscribe(() => { this.notice('Incident assigned.'); this.refresh(); }); }
  openIncident(i: any) { this.selected = i; this.api.incidentHistory(i.id).subscribe(x => this.history = x); }
  saveUser() { const id = this.userDraft.id; const call = id ? this.api.updateUser(id, this.userDraft) : this.api.createUser(this.userDraft); call.subscribe(() => { this.notice('User account saved.'); this.closeModal(); this.refresh(); }); }
  toggleUser(u: any) { this.api.updateUser(u.id, { active: !u.active }).subscribe(() => { this.notice('Account status updated.'); this.refresh(); }); }
  createOrganization() { this.api.createOrganization({ name: this.orgName }).subscribe(() => { this.orgName = ''; this.notice('Organization created.'); this.refresh(); }); }
  createCrop() { this.api.createCrop({ name: this.cropName, variety: this.cropVariety }).subscribe(() => { this.cropName = ''; this.cropVariety = ''; this.notice('Crop created.'); this.refresh(); }); }
  navigate(next: string) { this.view = next; this.router.navigateByUrl(`/${next}`); }
  selectMapZone(z: any) { this.selectedMapZone = z; this.navigate('monitoring'); }
  zonesFor(id: string) { return this.zones.filter(z => z.farmId === id).length; }
  bar(v: any) { return Math.min(100, Math.max(4, Number(v) || 0)); }
  downloadCsv() { this.api.exportCsv().subscribe(csv => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'agrisense-readings.csv'; a.click(); URL.revokeObjectURL(a.href); }); }
  getZoneName(zoneId: string) { return this.zones.find(z => z.id === zoneId)?.name || 'Unknown zone'; }
  getFarmName(zoneId: string) { const zone = this.zones.find(z => z.id === zoneId); return this.farms.find(f => f.id === zone?.farmId)?.name || 'Unknown farm'; }
  getDeviceLabel(deviceId: string) { const device = this.devices.find(d => d.id === deviceId); return device ? `${device.name} · ${device.serialNumber}` : 'Unknown sensor'; }
}
