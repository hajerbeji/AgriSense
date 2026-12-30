import {ExtendedAnalyticsController} from './analytics-extended';

describe('Extended analytics',()=>{
  const rows:any[]=[{soilMoisture:40,airTemperature:25,airHumidity:60,waterFlow:10,reservoirLevel:80,deviceId:'d',zoneId:'z'},{soilMoisture:20,airTemperature:30,airHumidity:50,waterFlow:20,reservoirLevel:40,deviceId:'d',zoneId:'z'}];
  const readings:any={find:jest.fn().mockResolvedValue(rows),findAndCount:jest.fn().mockResolvedValue([rows,2])};
  const controller=new ExtendedAnalyticsController(readings,{find:jest.fn()} as any,{find:jest.fn()} as any,{find:jest.fn()} as any);
  test('returns paginated readings with tenant filter',async()=>{const result=await controller.readingsList({user:{organizationId:'org'}} as any,undefined,undefined,undefined,undefined,'2','1');expect(result.total).toBe(2);expect(result.page).toBe(2);expect(readings.findAndCount).toHaveBeenCalled();});
  test('calculates real measurement averages and explicit estimate metadata',async()=>{const result=await controller.summary({user:{organizationId:'org'}} as any);expect(result.measurements).toBe(2);expect(result.averages.soilMoisture).toBe(30);expect(result.resourceEfficiency.isMeasured).toBe(false);expect(result.resourceEfficiency.formula).toContain('baseline');});
});
