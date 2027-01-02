"""Plan, log, edit, back up and restore, as a person would."""
import json
from common import *
with sync_playwright() as p:
    page = open_app(p, 360, 800)
    page.set_default_timeout(4000)
    say = lambda s: page.get_by_text(s, exact=True).first.click()

    # Build a workout from the library, plus a custom exercise
    say('My Workouts'); page.locator('.wo-empty .primary').click()
    page.fill('#woTitleInput', 'Push day')
    page.click('#browseLibBtn')
    for n in ('Chest Press', "Child's Pose", 'Treadmill Walk'):
        page.get_by_label('Select ' + n, exact=True).click()
    page.click('#pDone')
    page.click('#addCustomBtn')
    page.locator('article section').last.locator('input').first.fill('Farmer Walk')
    assert page.locator('[data-unit]').all_inner_texts() == ['Reps', 'Seconds', 'Minutes', 'Reps']
    say('Save workout')
    assert page.locator('.wo-name').inner_text() == 'Push day'

    # Use it today and log a set
    page.evaluate("go('log')")
    page.locator('button', has_text='Push day').first.click()
    assert '2 × 30 sec' in page.locator('.ex-meta').nth(1).inner_text()
    assert '1 × 10 min' in page.locator('.ex-meta').nth(2).inner_text()
    page.locator('.sets button').first.click()
    page.reload(); page.evaluate("go('log')")
    assert page.locator('.sets .done').count() == 1

    # A custom exercise says it has no guide instead of showing the wrong one
    page.locator('.ex-meta').nth(3).click()
    assert 'no 3D guide' in page.locator('.modal').inner_text()
    assert page.evaluate('handleAndroidBack()') is True and page.locator('.modal').count() == 0

    # Editing keeps the logged set
    say('Edit'); say('Save workout')
    assert page.locator('.sets .done').count() == 1
    page.evaluate("go('history')")
    assert 'Push day' in page.locator('.card').inner_text()

    # Backup round trip, then an old v1.2.1 backup with exercise names from the former library
    before = page.evaluate('buildBackupPayload()')
    page.evaluate("t=>applyImportedBackup(parseAndValidateBackup(t),'replace')", before)
    assert json.loads(page.evaluate('buildBackupPayload()'))['data'] == json.loads(before)['data']
    old = json.dumps({'app': 'Workout Trainer', 'schemaVersion': 1, 'data': {'templates': [], 'favourites': ['Leg Press'], 'plans': {
        '2026-12-31': {'title': 'Old', 'items': [
            {'name': 'Barbell Back Squat', 'sets': 3, 'reps': 8, 'icon': 'squat', 'checked': [0, 1]},
            {'name': 'Seated Chest Press Machine', 'sets': 3, 'reps': 10, 'icon': 'bench', 'checked': [0]}]}}}})
    page.evaluate("t=>{applyImportedBackup(parseAndValidateBackup(t),'merge');openDay('2026-12-31')}", old)
    assert page.locator('.sets .done').count() == 3
    assert page.locator('.ex-icon img').count() == 1, 'old names should still find their guide'
    assert 'Barbell Back Squat,3,8,reps,2' in page.evaluate('buildLogsCSV()')

    # Library search and filters
    page.evaluate("favTab='all';screen='favourites';render()")
    page.fill('#libSearch', 'hamstring')
    assert page.locator('.az-row').count() >= 3
    page.click('#libClear'); page.locator('#libFilter button', has_text='Cardio').click()
    assert page.locator('.az-row').count() == 4
    assert page.evaluate("[...document.images].every(i=>!i.complete||i.naturalWidth>0)")
    assert not page.errors, page.errors
    print('Passed')
