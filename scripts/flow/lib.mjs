// Shared helpers for driving Google Flow in the flow-active Chrome (port 9333).
import puppeteer from 'puppeteer';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const human = (a = 400, b = 1100) => sleep(a + Math.random() * (b - a));

export async function flowPage() {
  const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${process.env.FLOW_PORT || 9333}`, defaultViewport: null });
  const pages = await browser.pages();
  // FLOW_PROJ=<project id part> picks that project's tab (another project can be open in the first tab)
  const page = (process.env.FLOW_PROJ && pages.find((p) => p.url().includes(process.env.FLOW_PROJ))) || pages.find((p) => /flow\.google|labs\.google/.test(p.url())) || pages[0];
  return { browser, page };
}

// Click the first visible element whose aria-label or text matches re.
export async function clickText(page, re, sel = 'button,[role=button],[role=menuitem],[role=option],[role=tab],li,div[role=radio]') {
  const ok = await page.evaluate((src, sel) => {
    const re = new RegExp(src, 'i');
    const els = [...document.querySelectorAll(sel)].filter((e) => e.offsetParent !== null);
    const el = els.find((e) => re.test(e.getAttribute('aria-label') || '') || re.test((e.innerText || '').trim()));
    if (el) { el.scrollIntoView({ block: 'center' }); el.click(); return true; }
    return false;
  }, re.source, sel);
  return ok;
}

// Short dump of visible controls, for building selectors.
export async function controls(page) {
  return page.evaluate(() => [...document.querySelectorAll('button,[role=button],[role=menuitem],[role=option],[role=tab],input,textarea')]
    .filter((e) => e.offsetParent !== null)
    .map((e) => `${e.tagName.toLowerCase()}${e.getAttribute('role') ? '[' + e.getAttribute('role') + ']' : ''} ${(e.getAttribute('aria-label') || e.innerText || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 60)}`)
    .filter((s) => s.length > 6));
}
