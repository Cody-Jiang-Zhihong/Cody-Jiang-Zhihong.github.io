import { test, expect } from '@playwright/test';
import { content } from '../../castle/content.js';

test('professional timeline, archive and miniature bench work in both views',async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#study/about');
  await page.locator('#detail-links a[href="#study/experience"]').click();
  await expect(page.locator('#mobile-nav a[aria-current]')).toHaveText('Experience');
  const career = content.details.experience.sections;
  for (const root of ['#detail-sections','#experience-record']) {
    if (root === '#experience-record') await page.goto('/read.html#experience');
    const entries = page.locator(root+' .career-entry');
    await expect(entries.locator('h4')).toHaveText(career.map(s=>s.heading));
    await expect(entries.locator('.career-role')).toHaveText(career.map(s=>s.position));
    await expect(entries.locator('.career-dates')).toHaveText(career.map(s=>s.dates));
    expect(await page.locator(root).evaluate(el=>el.scrollWidth<=el.clientWidth)).toBeTruthy();
    await page.screenshot({path:`.preview/${testInfo.project.name}-${root.slice(1)}.png`});
  }
  await expect(page.locator('#voyager')).toContainText('190 combinations');
  for (const selector of ['#craft','#detail-body']) {
    if (selector === '#detail-body') {
      await page.goto('/#study/about');
      await page.locator('#detail-links a[href="#workshop/craft"]').click();
    }
    for (const detail of ['Ultramarines','Adeptus Custodes','Kill Team','Scout Squad','Plague Marines']) {
      await expect(page.locator(selector)).toContainText(detail);
    }
  }
  for(const url of ['/#study/cv','/read.html#resume']) {
    await page.goto(url);
    const archive = page.locator('.resume-archive');
    await expect(archive.locator('a').first()).toBeHidden();
    await archive.locator('summary').click();
    await expect(archive.locator('a')).toHaveCount(5);
    await expect(archive.locator('a').last()).toBeVisible();
    const profile = page.locator('a[href*="Engineering-Dec2026"]').first();
    const response = await page.request.get(await profile.getAttribute('href'));
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toBe('application/pdf');
    expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
