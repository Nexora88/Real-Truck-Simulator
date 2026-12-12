import { chromium, devices } from 'playwright';

const baseURL = 'http://127.0.0.1:4173';
const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const failures = [];

async function smoke(name, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  page.on('pageerror', error => failures.push(`${name}: ${error.message}`));
  const mapResponse = page.waitForResponse(response => response.url().endsWith('/assets/turkey-roads.json'), { timeout: 45000 });
  const assetResponse = page.waitForResponse(
    response => response.url().endsWith('/assets/semi-truck.glb'),
    { timeout: 45000 }
  );
  await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  await page.locator('#game canvas').waitFor({ state: 'attached', timeout: 20000 });
  const map = await mapResponse;
  if (!map.ok()) throw new Error(`${name}: Turkey OSM map returned ${map.status()}`);
  const response = await assetResponse;
  if (!response.ok()) throw new Error(`${name}: GLB request returned ${response.status()}`);
  await page.locator('#map-attribution').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#start').click();
  await page.waitForFunction(
    () => document.querySelector('#toast')?.textContent.includes('Gerçek 3D tır modeli yüklendi'),
    { timeout: 20000 }
  );
  await page.locator('#camera').click();
  if (!(await page.locator('body').evaluate(el => el.classList.contains('cockpit-active')))) {
    throw new Error(`${name}: cockpit mode did not activate`);
  }
  await page.locator('#camera').click();
  await page.locator('[data-c="gas"]').waitFor({ state: 'visible' });
  console.log(`PASS ${name}: WebGL canvas, local CC0 GLB, start flow, cockpit and driving controls`);
  await context.close();
}

try {
  await smoke('desktop-1365x768', { viewport: { width: 1365, height: 768 } });
  await smoke('android-pixel-7-emulation', {
    ...devices['Pixel 7'],
    isMobile: true,
    hasTouch: true
  });
  if (failures.length) throw new Error(failures.join('\n'));
} finally {
  await browser.close();
}
