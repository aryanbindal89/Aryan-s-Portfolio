// Renders public/og-image.png (1200×630) from an HTML card. Run: node scripts/og-image.mjs
import { chromium } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url))
const crest = await readFile(root + 'public/favicon.svg', 'utf8')
const html = `<!doctype html><html><body style="margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(circle at 78% 62%,#8B0000 0,#3a0a0e 28%,#0A0A0C 62%);font-family:Georgia,'Times New Roman',serif;color:#F5F5F5;position:relative">
<div style="position:absolute;right:120px;top:150px;width:330px;height:330px;border-radius:50%;background:#E63946;box-shadow:0 0 120px #E6394688"></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:150px;background:linear-gradient(transparent,#0A0A0C)"></div>
<div style="position:absolute;left:80px;top:70px;width:72px;height:72px">${crest.replace('<svg', '<svg width="72" height="72"')}</div>
<div style="position:absolute;left:80px;top:190px;letter-spacing:4px;font:600 18px monospace;color:#E63946">SYS.ONLINE // BEYOND THE CODE</div>
<div style="position:absolute;left:76px;top:230px;font-size:104px;line-height:1;letter-spacing:2px">ARYAN<br>AGRAWAL</div>
<div style="position:absolute;left:80px;top:470px;font:600 22px monospace;letter-spacing:5px;color:#C9A96E">FULL-STACK DEVELOPER | AI &amp; CYBERSECURITY</div>
<div style="position:absolute;right:70px;bottom:50px;width:84px;height:84px;border:4px solid #B22222;color:#E63946;font-size:56px;display:grid;place-items:center;transform:rotate(-6deg)">創</div>
</body></html>`
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1200, height: 630 } })
await p.setContent(html)
await p.screenshot({ path: root + 'public/og-image.png' })
await b.close()
console.log('wrote public/og-image.png')
