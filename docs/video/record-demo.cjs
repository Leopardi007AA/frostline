/* Role D demo recording. Real app, real weather/map; only GPS is browser-emulated.
 * NODE_PATH=/path/to/node_modules node docs/video/record-demo.cjs
 * Output: docs/video/raw/*.webm, recording.json and screenshots. No real calls/shares.
 */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs = require('fs'), path = require('path');
const out = __dirname, shots = path.join(out, '..', 'screenshots');
fs.mkdirSync(path.join(out, 'raw'), { recursive: true }); fs.mkdirSync(shots, { recursive: true });
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: path.join(out, 'raw'), size: { width: 1280, height: 720 } }, serviceWorkers: 'block', geolocation: { latitude: 45.4642, longitude: 9.1900, accuracy: 30 }, permissions: ['geolocation'], reducedMotion: 'reduce' });
  await context.addInitScript(() => localStorage.setItem('frost:loc', JSON.stringify({ lat: 45.4642, lon: 9.1900, name: 'Milano (Italy)' })));
  const page = await context.newPage(), events = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const video = page.video(), videoEpoch = Date.now();
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:3000', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.Frost?.state.weather != null, { timeout: 30000 });
  await page.locator('[data-tab="respond"]').click();
  await page.locator('#rsNear').click();
  await page.waitForFunction(() => /mapped places found|Could not load|Map library unavailable/.test(document.getElementById('rsNotice').textContent) || /Could not load/.test(document.getElementById('rsHelpList').textContent), { timeout: 45000 });
  const placesText = await page.locator('#rsHelpList').innerText();
  if (/Could not load/.test(placesText)) throw new Error('Live map lookup failed: ' + placesText);
  console.log('Live browser weather and places ready.');
  await page.evaluate(() => {
    const n = document.createElement('div'); n.id = 'demoLabel'; n.textContent = 'BROWSER DEMO | EMULATED GPS | AI NARRATION | NO REAL CALLS';
    Object.assign(n.style, { position: 'fixed', left: '0', right: '0', top: '0', zIndex: '2000', background: '#06121f', color: '#5cd6ff', font: 'bold 12px system-ui', textAlign: 'center', padding: '7px', borderBottom: '1px solid #5cd6ff' }); document.body.appendChild(n);
    document.getElementById('rsNotice').textContent = '';
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  const start = Date.now();
  const at = async (t, label, fn) => { await page.waitForTimeout(Math.max(0, start + t * 1000 - Date.now())); await fn(); events.push({ seconds: (Date.now() - start) / 1000, label }); console.log('Demo:', label); };
  const view = async selector => page.locator(selector).evaluate(e => { const top = e.getBoundingClientRect().top + window.scrollY; window.scrollTo({ top: Math.max(0, top - 80), behavior: 'instant' }); });
  await at(1, 'Emergency number selector (never click Call)', async () => { await page.locator('#rsNum').selectOption('118'); });
  await at(7.5, 'SOS warning and controls', async () => { await page.locator('#rsSosBtn').evaluate(e => window.scrollTo({ top: e.closest('.card').offsetTop - 60, behavior: 'instant' })); await page.locator('#rsFlash').uncheck(); await page.locator('#rsSound').uncheck(); await page.locator('#rsVibrate').uncheck(); });
  await at(13.0, 'Steady-light SOS, no flashing', async () => { await page.locator('#rsSosBtn').click(); await page.screenshot({ path: path.join(shots, 'D_live_sos.png') }); });
  await at(14.7, 'Stop SOS immediately', async () => { await page.locator('#rsStop').click(); });
  await at(18.6, 'Generate status using emulated demonstration GPS', async () => { await view('#rsOk'); await page.locator('#rsOk').click(); await page.waitForFunction(() => document.getElementById('rsMsg').value.startsWith("I'm OK")); });
  await at(22, 'Status: separately labeled Radar weather', async () => { await view('#rsMsg'); await page.locator('#rsMsg').evaluate(e => { e.style.height = '310px'; }); await page.screenshot({ path: path.join(shots, 'D_live_status.png') }); });
  await at(28, 'Copy status without sending', async () => { await view('#rsShareRow'); await page.locator('#rsCopy').click(); });
  await at(32.2, 'Live mapped places and distances', async () => { await view('#rsMap'); await page.screenshot({ path: path.join(shots, 'D_live_map.png') }); });
  await at(37.1, 'Mapped availability caveat and list', async () => { await view('#rsHelpList'); });
  await at(42, 'Fictional neighbor: dated local check', async () => { await view('#rsNbName'); await page.locator('#rsNbName').fill('Demo neighbor'); await page.locator('#rsNbAdd').click(); await page.locator('#rsNbList input').check(); });
  await at(45.1, 'Generate report for selected Radar location', async () => { await view('#rsBrief'); await page.locator('#rsBrief').click(); await page.locator('#rsBriefTxt').evaluate(e => { e.style.height = '390px'; }); await view('#rsBriefTxt'); });
  await at(49.8, 'Report includes only matching mapped results', async () => { await page.locator('#rsBriefTxt').evaluate(e => { e.scrollTop = e.scrollHeight; }); await page.screenshot({ path: path.join(shots, 'D_live_brief.png') }); });
  await at(52.5, 'Educational tool, not emergency dispatch', async () => { await page.locator('#rsBriefCopy').click(); });
  await at(57, 'Final report hold', async () => { await page.locator('#rsBriefTxt').evaluate(e => { e.scrollTop = 0; }); });
  await page.waitForTimeout(Math.max(0, start + 60000 - Date.now()));
  const data = { durationTarget: 60, leadSeconds: (start - videoEpoch) / 1000, events, errors, gps: 'Browser-emulated public Milan center, not hardware GPS', weather: 'Real Open-Meteo HTTP in browser', places: 'Real regional Overpass HTTP in browser', speech: 'AI Charon demonstration voice, not D personal voice', sos: 'Steady light; 1.7-second shot; no audio/vibration recorded', firstPlacesText: placesText.slice(0, 1500) };
  await context.close(); data.rawVideo = await video.path(); fs.writeFileSync(path.join(out, 'recording.json'), JSON.stringify(data, null, 2) + '\n');
  await browser.close(); console.log('Recording saved:', data.rawVideo);
})().catch(e => { console.error(e); process.exit(1); });
