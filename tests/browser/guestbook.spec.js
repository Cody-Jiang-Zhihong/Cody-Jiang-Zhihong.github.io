import {test,expect} from '@playwright/test';
test('guestbook at the lectern accepts an optional private signature and keeps it out of the public leaves',async({page,isMobile},info)=>{
  test.setTimeout(65000);
  const sent=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/book*',async route=>{
    const r=route.request(),post=r.method()==='POST';
    if(post)sent.push(r.postDataJSON());
    await route.fulfill({headers:{'access-control-allow-origin':'*'},json:post?{received:true}:{entries:[],more:false}});
  });
  await page.goto('/#hall');
  await expect(page.locator('.is-visible .world')).toBeVisible();
  const book=page.locator('#guestbook');
  const lectern=page.getByRole('button',{name:'Open the guestbook'});
  await expect(lectern).toBeInViewport({ratio:.84});
  if(process.env.VIEWS)await page.waitForTimeout(1300);
  if(process.env.VIEWS)await page.screenshot({path:'../hall-'+info.project.name+'.jpg',quality:85,scale:'css'});
  if(isMobile)await lectern.tap();else await lectern.click();
  await expect(book).toBeVisible();
  await expect(book.locator('.ink-welcome')).toContainText('JiJi');
  if(process.env.VIEWS){await page.waitForTimeout(800);await page.screenshot({path:'../folio-'+info.project.name+'.jpg',quality:85,scale:'css'})}
  expect(await book.evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(1);
  const submit=book.locator('.seal-entry');
  await submit.click();
  await expect(book.getByRole('alert')).toContainText('signature');
  expect(sent.length).toBe(0);
  await book.getByLabel('Signature').fill('JiJi');
  await submit.click();
  await expect(book.locator('.received')).toContainText('private');
  expect(sent).toHaveLength(1);expect(sent[0]).toMatchObject({name:'JiJi',note:'',consent:false});
  await expect(book.locator('.inscription')).toHaveCount(0);
  await book.getByRole('button',{name:'Close guestbook'}).click();
  await expect(book).toBeHidden();
  await page.keyboard.press('b');
  await expect(book).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(book).toBeHidden();
  expect(errors).toEqual([]);
});
