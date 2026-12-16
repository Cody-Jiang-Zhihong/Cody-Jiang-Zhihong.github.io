import {test,expect} from '@playwright/test';
import {pieces} from '../../castle/keepsakes.js';

test('JiJi’s trail can be played in the hall, saved locally and read in Chinese',async({page,isMobile},info)=>{
  test.setTimeout(120000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const view=async name=>{
    if(!process.env.VIEWS)return;
    await page.waitForTimeout(900);
    await page.screenshot({path:'../'+name+'-'+info.project.name+'.jpg',quality:88,scale:'css'});
  };
  const choose=async locator=>isMobile?locator.tap():locator.click();
  await page.goto('/#hall');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  await view('first');
  await choose(page.locator('.is-visible [data-keepsake=keys]'));
  const book=page.locator('#trail-dialog');
  await expect(book).toBeVisible();
  await expect(book.locator('#trail-title')).toHaveText(pieces[0].name[0]);
  await view('keys');
  await choose(book.locator('#trail-language'));
  for(const [i,p] of pieces.entries()){
    await expect(book.locator('#trail-title')).toHaveText(p.name[1]);
    await expect(book.locator('#trail-toc b')).toHaveText(i+' / 10');
    await choose(book.locator(i===0?'.trail-art':'.trail-action'));
    await expect(book.locator('.trail-result')).toHaveText(p.result[1]);
    await expect(book.locator('#trail-toc b')).toHaveText((i+1)+' / 10');
    if(process.env.VIEWS&&['river','paint','supper'].includes(p.id))await view(p.id);
    if(i<pieces.length-1)await choose(book.locator('.trail-foot button').last());
  }
  await choose(book.locator('.trail-secret'));
  await expect(book.locator('#trail-title')).toHaveText('最安静的那颗星');
  await choose(book.locator('#trail-close'));
  await page.goto('/?trail#hall');
  await expect(book.locator('.earned')).toHaveCount(10);
  await view('list');
  await choose(book.locator('[data-story="1"]'));
  await choose(book.locator('.trail-seek'));
  await expect(book).not.toBeVisible();
  await expect(page.locator('.is-visible [data-keepsake=river].caption')).toBeVisible({timeout:20000});
  await view('room');
  await choose(page.locator('.is-visible [data-keepsake=river]'));
  await expect(book.locator('#trail-title')).toHaveText('两条江，一扇窗');
  expect(errors).toEqual([]);
});

test('trail deep links work without 3D and preserve access to the exhibits',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?trail=keys#hall');
  await expect(page.locator('#trail-title')).toHaveText(pieces[0].name[0]);
  await page.locator('.trail-extra a').click();
  await expect(page.locator('#detail-dialog')).toBeVisible({timeout:12000});
  await expect(page).toHaveURL(/\/#workshop\/jiji$/);
});
