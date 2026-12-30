import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({selector:'app-smart-farm-map',standalone:true,imports:[CommonModule],templateUrl:'./smart-farm-map.component.html'})
export class SmartFarmMapComponent {
  @Input() farms:any[]=[]; @Output() zoneSelected=new EventEmitter<any>(); selectedFarm:any;
  ngOnChanges(){if(!this.selectedFarm&&this.farms.length)this.selectedFarm=this.farms[0];if(this.selectedFarm&&!this.farms.some(f=>f.id===this.selectedFarm.id))this.selectedFarm=this.farms[0];}
  visibleZones(f:any){return (f?.zones||[]).slice(0,8);} pinX(i:number){return 18+(i%3)*30;} pinY(i:number){return 23+Math.floor(i/3)*32;}
  zoneX(z:any){return 18+((z?.name?.length||1)*13)%66;} zoneY(z:any){return 23+((z?.name?.charCodeAt(0)||1)*7)%58;}
  zoneClass(state:string){return state==='IRRIGATION_NEEDED'?'critical':state==='WARNING'?'warning':'normal';}
  stateLabel(state:string){return state==='IRRIGATION_NEEDED'?'Irrigate':state==='WARNING'?'Watch':'Normal';}
}
