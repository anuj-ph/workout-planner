from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch()
 t=b.new_page(viewport={'width':360,'height':800})
 t.set_default_timeout(2000)
 t.on('pageerror',lambda e: print(e))
 t.route('http://localhost/**',lambda r:r.fulfill(path='app/src/main/assets/index.html',content_type='text/html'))
 t.goto('http://localhost/')
 click=lambda s:t.get_by_text(s,exact=True).first.click()
 t.locator('.sets button').first.click()
 t.reload()
 assert t.locator('.done').count()==1
 click('History')
 t.locator('.card').click()
 click('Edit workout')
 click('Save workout')
 assert t.locator('.done').count()==1
 t.locator('[aria-label="Next week"]').click()
 click('+ Plan workout')
 for i,s in enumerate(['Pull','Row']): t.locator('input').nth(i).fill(s)
 click('Save workout')
 assert t.locator('h1').inner_text()=='Pull'
 click('Edit workout')
 click('Delete workout')
 click('Yes, delete')
 click('Today')
 assert t.locator('.done').count()==1
 print('Passed')
