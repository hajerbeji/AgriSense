const base=process.env.AGRISENSE_API||'http://localhost:3000/api';
const check=async(path,options={})=>{const res=await fetch(`${base}${path}`,options);if(!res.ok)throw new Error(`${path} returned ${res.status}`);return res;};
await check('/health');
const login=await check('/v1/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:process.env.AGRISENSE_EMAIL||'manager@agrisense.local',password:process.env.AGRISENSE_PASSWORD||'Demo123!'})});
const {accessToken}=await login.json();const auth={Authorization:`Bearer ${accessToken}`};
await check('/v1/dashboard',{headers:auth}); await check('/v1/rules',{headers:auth}); await check('/v1/incidents',{headers:auth}); await check('/v1/analytics/extended/summary',{headers:auth});
console.log(JSON.stringify({status:'ok',checked:['health','login','dashboard','rules','incidents','analytics'],base},null,2));
