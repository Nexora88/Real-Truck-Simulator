import { chromium, devices } from 'playwright';

const baseURL = 'http://127.0.0.1:4173';
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
});
const failures = [];

async function smoke(name, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  page.on('pageerror', error => failures.push(`${name}: ${error.message}`));

  const mapResponsePromise = page.waitForResponse(
    response => response.url().endsWith('/assets/turkey-roads.json'),
    { timeout: 60000 }
  );
  const assetResponsePromise = page.waitForResponse(
    response => response.url().endsWith('/assets/semi-truck.glb'),
    { timeout: 60000 }
  );

  await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  await page.locator('#game canvas').waitFor({ state: 'attached', timeout: 30000 });

  const [mapResponse, assetResponse] = await Promise.all([mapResponsePromise, assetResponsePromise]);
  if (!mapResponse.ok()) throw new Error(`${name}: Turkey OSM map returned ${mapResponse.status()}`);
  if (!assetResponse.ok()) throw new Error(`${name}: GLB request returned ${assetResponse.status()}`);

  await page.locator('#map-attribution').waitFor({ state: 'visible', timeout: 30000 });

  // The model-load toast is transient and may appear before the user presses Start.
  // Assert the actual state transition instead of waiting for an already-expired toast.
  await page.locator('#start').click({ noWaitAfter: true });
  await page.locator('#intro').waitFor({ state: 'hidden', timeout: 10000 });

  await page.locator('#camera').click({ noWaitAfter: true });
  await page.waitForFunction(
    () => document.body.classList.contains('cockpit-active'),
    { timeout: 5000 }
  );
  await page.locator('#camera').click({ noWaitAfter: true });
  await page.locator('[data-c="gas"]').waitFor({ state: 'visible', timeout: 5000 });

  if (failures.length) throw new Error(failures.join('\\n'));
  console.log(`PASS ${name}: WebGL canvas, local CC0 GLB, OSM data, start flow, cockpit and driving controls`);
  await context.close();
}

try {
  await smoke('desktop-1365x768', { viewport: { width: 1365, height: 768 } });
  await smoke('android-pixel-7-emulation', {
    ...devices['Pixel 7'],
    isMobile: true,
    hasTouch: true
  });
} finally {
  await browser.close();
}
