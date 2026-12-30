import assert from 'node:assert/strict';

let playwright;
try { playwright=await import('playwright'); } catch { throw new Error('Browser E2E requires Playwright. Install it with: npm install -D playwright && npx playwright install chromium'); }
const url=process.env.AGRISENSE_UI||'http://localhost:4200';
const browser=await playwright.chromium.launch({headless:true});
try {
  const page=await browser.newPage({viewport:{width:Number(process.env.E2E_WIDTH||1280),height:900}});
  await page.goto(url,{waitUntil:'networkidle'});
  await page.screenshot({path:`artifacts/e2e-${process.env.E2E_WIDTH||1280}.png`,fullPage:true});
  assert.match(await page.title(),/AgriSense/i);
  console.log(JSON.stringify({status:'ok',url,viewport:process.env.E2E_WIDTH||1280,screenshot:`artifacts/e2e-${process.env.E2E_WIDTH||1280}.png`}));
} finally { await browser.close(); }
