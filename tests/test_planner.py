"""Plan, log, edit, back up and restore, as a person would."""
import json
from common import *
with sync_playwright() as p:
    page = open_app(p, 360, 800, locale='en-AU')
    page.set_default_timeout(4000)
    say = lambda s: page.get_by_text(s, exact=True).first.click()
    js = page.evaluate

    # Build a workout from the library, with a weight, plus his own exercise
    say('My Workouts'); page.locator('.wo-empty .primary').click()
    page.fill('#woTitleInput', 'Push day')
    page.click('#browseLibBtn')
    for n in ('Machine Chest Press', "Child's Pose", 'Treadmill Walking'):
        page.fill('#pSearch', n)
        page.get_by_label('Select ' + n, exact=True).click()
    page.click('#pDone')
    page.click('#browseLibBtn'); page.fill('#pSearch', 'Garden Walk'); page.locator('.own-btn').click()
    rows = page.locator('article section')
    assert page.locator('[data-unit]').all_inner_texts() == ['Reps', 'Seconds', 'Minutes', 'Reps']
    assert [rows.nth(i).locator('[data-kg]').is_visible() for i in range(4)] == [True, False, False, True]
    rows.nth(0).locator('input').nth(3).fill('42.5')
    say('Save workout')
    assert page.locator('.wo-name').inner_text() == 'Push day'

    # The three-dot menu: modify, copy, reorder, delete, and use today without losing logged sets
    def opt(w, what): page.get_by_label('Options for ' + w, exact=True).click(); page.locator('.modal button', has_text=what).first.click()
    names = lambda: page.locator('.wo-name').all_inner_texts()
    opt('Push day', 'Modify workout'); assert js('screen') == 'editTemplate' and page.locator('#woTitleInput').input_value() == 'Push day'; js("go('templates')")
    opt('Push day', 'Make a copy'); opt('Push day', 'Make a copy'); assert names() == ['Push day', 'Push day copy 2', 'Push day copy']
    opt('Push day copy', 'Move up'); assert names()[1] == 'Push day copy'
    for n in ('Push day copy', 'Push day copy 2'): opt(n, 'Delete workout'); page.locator('.modal .danger-btn').click()
    assert names() == ['Push day']; opt('Push day', 'Use today'); assert js('screen') == 'log' and js("current().title") == 'Push day'
    js("()=>{current().items[0].log[0]={r:5,w:5,done:true};go('templates')}"); opt('Push day', 'Use today'); say('Keep it'); assert js("count(plans[key(new Date())])") == 1
    js("()=>{delete plans[key(new Date())];persistAll()}")

    # Log it: the plan fills the empty boxes, typing overrides it, the next set follows
    js("go('log')"); page.locator('.wp-row').first.click()
    assert page.locator('.wp-count').inner_text() == '4 Exercises'
    say('Log Workout')
    first = page.locator('.tr-ex').first
    kg = lambda j: first.locator('[data-f=w]').nth(j)
    reps = lambda j: first.locator('[data-f=r]').nth(j)
    assert kg(0).get_attribute('placeholder') == '42.5' and first.locator('.tr-prev').first.inner_text() == '–'
    first.locator('.tr-tick').nth(0).click()
    assert kg(0).input_value() == '42.5' and reps(0).input_value() == '10' and page.locator('#restBar').is_visible()
    kg(1).fill('45,5'); reps(1).fill('8'); first.locator('.tr-tick').nth(1).click()
    first.locator('.tr-add').click()
    assert first.locator('.tr-set').count() == 4
    first.locator('.tr-note').click(); page.fill('textarea', 'Seat 4'); say('Save note')
    page.reload(); js("go('train')")
    assert page.locator('.tr-set.done').count() == 2 and kg(1).input_value() == '45.5' and first.locator('.tr-note').inner_text() == 'Seat 4'
    page.locator('.tr-add').nth(3).scroll_into_view_if_needed()
    own = page.locator('.tr-ex').nth(3); own.locator('.tr-tick').first.click()
    assert js("current().items[3].log[0]") == {'r': 10, 'w': None, 'done': True}, 'no weight is not zero weight'
    page.locator('.tr-finish').click(); assert 'not ticked' in page.locator('.modal').inner_text()
    page.locator('.modal .primary').click()
    assert js("screen") == 'log' and '3 of 10 sets done' in page.locator('.wp-done').inner_text()

    # Editing keeps what was logged
    js("openWorkoutMenu()"); say('Edit workout'); say('Save workout')
    assert js("count(current())") == 3 and js("current().items[0].note") == 'Seat 4'

    # Next week: last time's numbers come back, set by set, when the plan names no weight
    js("""()=>{const d=new Date();plans[key(move(d,-7))]=JSON.parse(JSON.stringify(plans[key(d)]));const x=plans[key(move(d,-7))].items[0]
      x.log=[{r:10,w:36,done:true},{r:9,w:43,done:true},null,null];x.sets=4;delete plans[key(d)];templates[0].items[0].weight=null;applyTemplateToSelectedDay(templates[0].id);startLogging()}""")
    assert first.locator('.tr-prev').all_inner_texts()[:3] == ['36kg x 10reps', '43kg x 9reps', '–']
    assert [kg(j).get_attribute('placeholder') for j in range(3)] == ['36', '43', '43']
    assert first.locator('.tr-note').inner_text() == 'Seat 4'
    first.locator('.tr-tick').nth(1).click()

    # Progress page: best, estimated 1RM, goal, added log
    first.locator('.tr-open').click()
    assert '9 x 43 kg' in page.locator('.pg-stats').inner_text() and page.locator('.pg-chart circle').count() == 2
    page.locator('.pg-seg button', has_text='1RM').click()
    assert '55.9 kg' in page.locator('.pg-stats').inner_text()
    page.locator('.pg-seg button', has_text='Weight').click()
    page.locator('.pg-stats button').click(); page.locator('.modal input').fill('60'); say('Save goal')
    assert '60 kg' in page.locator('.pg-stats').inner_text()
    say('Add Log'); page.locator('.modal [data-f=w]').fill('50'); page.locator('.modal [data-f=r]').fill('5'); page.locator('.modal').get_by_text('Save', exact=True).click()
    assert '5 x 50 kg' in page.locator('.pg-stats').inner_text() and page.locator('.pg-day').count() == 2
    assert js('handleAndroidBack()') is True and page.locator('.ex-page').count() == 0
    page.wait_for_timeout(100)
    assert page.locator('.tr-set.done').count() == 2, 'the added set shows on the logging screen'

    # Order, adding, discarding
    page.get_by_label('Change the order').click(); page.get_by_label('Move Garden Walk up').click(); say('Done'); page.wait_for_timeout(100)
    assert page.locator('.tr-open strong').nth(2).inner_text() == 'Garden Walk'
    say('+ Add Exercises'); page.fill('#pSearch', 'goblet squat'); page.locator('.az-check-btn').first.click(); page.click('#pDone')
    assert page.locator('.tr-ex').count() == 5
    say('Discard Workout'); page.locator('.modal .danger-btn').click()
    assert js("count(current())") == 0 and js("current().items.length") == 5

    # An exercise without a guide says so instead of showing the wrong one
    js("openExercise('Garden Walk')"); page.wait_for_selector('.no-guide'); assert 'your own exercise' in page.locator('.ex-body').inner_text(); js("popModal()")
    js("openExercise('Backward Traverse')"); page.wait_for_selector('.no-guide'); assert 'no 3D guide' in page.locator('.ex-body').inner_text(); js("popModal()")
    # A listed exercise shows its movement, its steps and the muscles it works; a near match says so
    js("openExercise('Barbell Back Squat')"); page.wait_for_function("activeThreeStage&&activeThreeStage._framePoints", timeout=60000)
    how = page.locator('.ex-body').inner_text(); assert 'Quads' in how and 'Open Exercises Dataset' in how and 'closest movement' not in how; js("popModal()")
    js("openExercise('Rucking')"); page.wait_for_selector('.ex-text .near-note'); how = page.locator('.ex-body').inner_text(); assert 'backpack' in how and 'barbell' not in how.lower(); js('popModal()')
    js("openExercise('BOSU Squat')"); page.wait_for_selector('.near-note'); assert 'closest movement' in page.locator('.ex-body').inner_text(); js("popModal()")
    missing = js("LIBRARY.filter(x=>!x.guide).length"); assert missing < 90, missing
    js("openExercise('Dragon Flag')"); page.wait_for_selector('.ex-text h3'); assert 'no 3D' in page.locator('.ex-body').inner_text() and page.locator('canvas').count() == 0; js('popModal()')

    # Backup round trip, then a backup from before weights, with older names
    js("units['garden walk']='min';persistAll()")
    before = js('buildBackupPayload()')
    js("t=>applyImportedBackup(parseAndValidateBackup(t),'replace')", before)
    assert json.loads(js('buildBackupPayload()'))['data'] == json.loads(before)['data']
    old = json.dumps({'app': 'Workout Trainer', 'schemaVersion': 1, 'data': {'templates': [], 'favourites': ['Leg Press', 'Bench Press'], 'plans': {
        '2025-12-31': {'title': 'Old', 'items': [
            {'name': 'Barbell Back Squat', 'sets': 3, 'reps': 8, 'icon': 'squat', 'checked': [0, 1]},
            {'name': 'Bench Press', 'sets': 3, 'reps': 10, 'checked': [0]}]}}}})
    js("t=>{applyImportedBackup(parseAndValidateBackup(t),'merge');openDay('2025-12-31')}", old)
    assert js("count(current())") == 3 and js("current().items[1].name") == js("favourites[1]") == 'Smith Machine Bench Press'
    assert '2025-12-31,Old,Barbell Back Squat,1,,8,reps,yes,' in js('buildLogsCSV()')
    # The same upgrade when the app itself is updated; a new "Bench Press" is then left alone
    js("t=>{localStorage.clear();const d=JSON.parse(t).data;localStorage.plans=JSON.stringify(d.plans);localStorage.favourites=JSON.stringify(d.favourites)}", old)
    page.reload(); assert js("plans['2025-12-31'].items[1].name") == 'Smith Machine Bench Press' and js("count(plans['2025-12-31'])") == 3
    js("plans['2025-12-31'].items.push(exercise('Bench Press'));persistAll()"); page.reload()
    assert js("plans['2025-12-31'].items[2].name") == 'Bench Press' and js("findExercise('Bench Press').id").startswith('press|')

    # Every exercise on his list can be found by name, and no guide or name is lost
    import csv, re
    listed = {r['simplified_name'] for r in csv.DictReader(open(ROOT / 'tools/exercises/names.csv', encoding='utf-8-sig'))}
    listed = {re.sub(r'\b(Crunch|Fly|Punch)e$', r'\1', n) for n in listed}  # spelling slips in the list
    lost = js("names=>names.filter(n=>!findEntry(n))", sorted(listed))
    assert not lost, lost
    assert js("LIBRARY.every(x=>findEntry(x.name)===x&&MUSCLE_GROUPS.includes(x.group)&&UNIT_LABEL[x.unit])")

    have = {f.stem for f in (ASSETS / 'thumbs').glob('*.webp')}; gone = [n for n in js("[...new Set(LIBRARY.map(thumbName))].filter(Boolean)") if n not in have]
    assert not gone, gone

    # Repeated names are one exercise: logs, goals, units and favourites under either name stay together
    js("""()=>{const log=(d,name,w,r)=>{plans[d]={title:'T',items:[{...exercise(name,3,r),log:Array.from({length:3},()=>({r,w,done:true}))}]}}
      log('2026-11-01','Bent-Over Row',40,10);log('2026-11-08','Barbell Row',45,10);log('2026-11-09','Diamond Push-Up',null,12)
      goals['bent-over row']={w:80};units['deadlift']='sec';favourites.push('Goblet Squat');persistAll()}"""); page.reload()
    assert js("findEntry('Bent-Over Row').name") == 'Barbell Row' and js("exerciseHistory('Barbell Row').length") == 2
    assert js("goals['barbell row'].w") == 80 and js("units['barbell deadlift']") == 'sec' and js("isFav('Dumbbell Goblet Squat')")
    assert js("LADDERS.every(l=>l.steps.every(n=>findEntry(n)&&findEntry(n).name===n))")

    # After a full session it offers more weight, or the next step; a swap keeps the sets and reps
    js("()=>{day=parseDate('2026-11-16');plans[key(day)]={title:'N',items:[exercise('Barbell Row',3,10),exercise('Diamond Push-Up',3,12)]};persistAll();go('train')}")
    tips = page.locator('.tr-next'); assert '47.5 kg' in tips.nth(0).inner_text() and 'Decline Push-Up' in tips.nth(1).inner_text(), tips.all_inner_texts()
    tips.nth(0).locator('button').click(); assert page.locator('.tr-ex').first.locator('[data-f=w]').first.get_attribute('placeholder') == '47.5'
    page.locator('.tr-next button', has_text='Switch').click()
    assert js("current().items.map(x=>[x.name,x.sets,x.reps])") == [['Barbell Row', 3, 10], ['Decline Push-Up', 3, 12]]
    page.get_by_label('Options for Barbell Row').click(); say('Swap for a variation')
    assert page.locator('.va-row').count() == 12; page.get_by_label('Use Pendlay Row instead').click()
    assert js("current().items[0].name") == 'Pendlay Row' and page.locator('.ex-page').count() == 0
    js("openExercise('Push-Up',{tab:'more'})"); assert page.locator('.va-row.here .va-step').inner_text() == '4'
    page.locator('.va-open', has_text='Knee Push-Up').first.click(); assert page.locator('.ex-page').count() == 2; js('closeAllModals()')

    # Library search and filters
    js("go('favourites');favTab='all';render()")
    heads = page.locator('.az-letter').all_inner_texts(); assert heads[:2] == ['Recent exercises', '0–9'], heads[:3]
    page.locator('.show-all').click(); assert f"{js('SHOWN'):,} " in page.locator('#libCount').inner_text(); page.locator('.show-all').click()
    page.fill('#libSearch', 'squat with chains'); assert page.locator('.az-row').count() == 0, 'left out of the list'
    js("()=>{plans['2026-1-1']={title:'C',items:[exercise('Squat with Chains')]}}"); page.fill('#libSearch', 'squat with chain'); assert page.locator('.az-row').count() == 1, 'but still found once used'
    assert js("LADDERS.every(l=>l.steps.every(n=>!findEntry(n).hidden))") and js("LIBRARY.every(x=>!(x.common&&x.hidden))")
    page.fill('#libSearch', 'pushup'); assert 'Push-Up' in page.locator('.az-title').first.inner_text()
    page.fill('#libSearch', 'squat barbell'); assert page.locator('.az-row').count() >= 10
    page.fill('#libSearch', 'hip adductor machine'); assert page.locator('.az-title').count() >= 1
    page.click('#libClear'); page.click('#libFilter'); page.locator('#libMuscle button', has_text='Chest').click(); neck = page.locator('.az-row').count()
    page.locator('#libKit button', has_text='Band').click(); assert neck >= 10 and page.locator('.az-row').count() < neck
    page.fill('#libSearch', 'row'); assert not page.locator('#libPanel').is_visible() and page.locator('#libFilter').inner_text() == 'Filters · 2'

    # With the keyboard up, at least five results show in the picker; ticks show on both rows of one exercise
    js("closeAllModals();openExercisePicker(()=>{})"); page.set_viewport_size({'width': 360, 'height': 480}); page.fill('#pSearch', 'row')
    assert js("[...document.querySelectorAll('#pList .az-row')].filter(r=>r.getBoundingClientRect().bottom<=innerHeight).length") >= 5
    page.click('#pClear'); page.locator('#pList .az-check-btn').first.click(); assert page.locator('#pDone').inner_text() == 'Add 1'
    page.set_viewport_size({'width': 360, 'height': 800}); js('closeAllModals()')

    # History: sets and best set; the calendar opens a day and Back returns to the list
    js("go('history')"); row = page.locator('.hs-row', has_text='Old'); assert '2 x Barbell Back Squat' in row.inner_text() and '8reps' in row.inner_text()
    assert '3 x Barbell Row' in page.locator('.hs-row', has_text='8 Nov').inner_text() and '45kg x 10reps' in page.locator('.hs-row', has_text='8 Nov').inner_text()
    page.click('#hsCal'); assert page.locator('.cal-grid button').count() == page.locator('.hs-row').count()
    page.get_by_label('8 November, T').click(); assert js('screen') == 'log' and js('key(day)') == '2026-11-8'
    assert js('handleAndroidBack()') and js('screen') == 'history'

    # Progress report: starting, latest and change; a chart for each workout; body weight, kept in the backup
    js('''()=>{setAll(plans,{});const U=(d,a,b,n)=>{plans[d]={title:'Upper Body',items:[['Seated Cable Row',a,10],['Machine Chest Press',b,10],['Push-Up',null,n]].map(([x,w,r])=>({...exercise(x,3,r),log:[{r,w,done:true},null,null]}))}}
      U('2026-9-11',23,29,8);U('2026-10-17',36,43,12);U('2026-10-27',29,29,10);U('2026-10-30',36,36,14);setAll(bodyWeight,{'2026-9-11':91});persistAll();go('report')}''')
    cells = lambda n: page.locator('.rp-table tbody tr', has_text=n).locator('td').evaluate_all('l=>l.map(x=>x.firstChild.textContent)')
    assert cells('Seated Cable Row') == ['23 kg', '36 kg', '+57%'] and cells('Push-Up') == ['8 reps', '14 reps', '+6 reps'] and cells('Body weight') == ['91 kg', '91 kg', '–']
    page.click('#rpWeigh'); page.locator('[data-w]').fill('87,8'); page.locator('.modal .primary').click(); assert cells('Body weight') == ['91 kg', '87.8 kg', '−3.2 kg']
    page.locator('[data-g="upper body"]').click(); assert page.locator('.rp-card').count() == 2 and 'Machine Chest Press (36 of 43 kg)' in page.locator('.rp-say').inner_text()
    page.locator('.rp-plot svg').first.focus(); page.keyboard.press('ArrowLeft'); assert page.locator('.rp-key').first.locator('strong').all_inner_texts() == ['29', '29']
    js("go('home')"); assert page.locator('.pb-row').count() == 3 and '10 x 43 kg' in page.locator('.pb-row', has_text='Machine Chest Press').inner_text() and '14 reps' in page.locator('.pb-row').first.inner_text()
    # The starting point can be the time before, so long before the latest workout, or any day
    js("()=>{reportTab='';go('report')}")
    def since(what): page.locator('.rp-start').click(); page.locator('.rp-pick', has_text=what).click()
    first = lambda n: page.locator('.rp-table tbody tr', has_text=n).locator('td').first.inner_text().split('\n')
    assert first('Seated Cable Row') == ['23 kg', '11 Sept']
    since('The time before'); assert first('Seated Cable Row') == ['29 kg', '27 Oct']
    since('1 week'); assert first('Seated Cable Row') == ['36 kg', '17 Oct'] and page.locator('.rp-table tbody tr', has_text='Push-Up').locator('td').last.inner_text() == '+2 reps'
    page.click('#rpFrom'); page.locator('.rp-date input').fill('2026-10-28'); assert first('Seated Cable Row') == ['29 kg', '27 Oct'] and '28 Oct' in page.locator('#rpFrom').inner_text()
    since('My first log')
    saved = js('buildBackupPayload()'); js("()=>{setAll(bodyWeight,{});persistAll()}"); js("t=>applyImportedBackup(parseAndValidateBackup(t),'merge')", saved); page.reload()
    assert sorted(js('bodyWeight').values()) == [87.8, 91]
    js("()=>{plans['2025-12-31']={title:'Old',items:[exercise('Push-Up')]};persistAll()}")
    assert js("[...document.images].every(i=>!i.complete||i.naturalWidth>0)")
    for s in ('home', 'templates', 'editTemplate', 'log', 'train', 'favourites', 'history', 'report', 'bests'):
        js("s=>{day=parseDate('2025-12-31');go(s)}", s)
        assert js("document.documentElement.scrollWidth<=innerWidth"), s + ' is wider than the screen'
    assert not page.errors, page.errors
    print('Passed')
