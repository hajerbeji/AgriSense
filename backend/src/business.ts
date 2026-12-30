export function thresholdHit(value:number, operator:'<'|'>'|'=', threshold:number){return operator==='<'?value<threshold:operator==='>'?value>threshold:value===threshold;}
export function cooldownOpen(lastCreated:Date|undefined, now:Date, minutes:number){return !lastCreated || now.getTime()-lastCreated.getTime()>=minutes*60000;}
export function waterConsumption(flow:number, minutes:number){return Math.max(0,flow)*Math.max(0,minutes);}
export function resourceEfficiency(baseline:number, actual:number){return baseline<=0?0:Number(((baseline-actual)/baseline*100).toFixed(2));}
export function advisoryPriority(soilMoisture:number){return soilMoisture<32?'High':soilMoisture<45?'Medium':'Normal';}
export function tenantAllowed(resourceOrg:string, userOrg:string){return resourceOrg===userOrg;}
