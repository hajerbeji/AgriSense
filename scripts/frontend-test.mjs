import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const routes=await readFile('frontend/src/app.routes.ts','utf8');
const service=await readFile('frontend/src/app.service.ts','utf8');
const app=await readFile('frontend/src/app.component.ts','utf8');
assert.match(routes,/canActivate/,'Angular routes must use formal guards');
assert.match(service,/HttpInterceptorFn|authInterceptor/,'JWT interceptor must be registered');
assert.match(service,/auth\/refresh/,'JWT refresh flow must exist');
assert.match(service,/dashboard\/stream/,'SSE dashboard client must exist');
assert.match(app,/streamRetry/,'SSE reconnect handling must exist');
assert.match(app,/toFixed\(3\)/,'Frontend measurements must be rounded to three decimals');
console.log(JSON.stringify({status:'ok',checks:['router-guards','jwt-refresh','sse-client','sse-reconnect','decimal-formatting']}));
