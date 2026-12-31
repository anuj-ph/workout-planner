"""Exercise the bundled app offline at phone sizes."""
from pathlib import Path

from playwright.sync_api import sync_playwright


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 360, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("http://localhost/**", lambda route: route.fulfill(
        path="app/src/main/assets/index.html", content_type="text/html"))
    page.goto("http://localhost/")
    page.set_default_timeout(4000)

    def click(text):
        page.get_by_text(text, exact=True).first.click()

    assert page.title() == "Yet Another Workout Trainer"
    for width in (320, 412, 360):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    page.locator(".sets button").first.click()
    page.reload()
    assert page.locator(".done").count() == 1
    click("History")
    page.locator(".card").click()
    click("Edit workout")
    click("Save workout")
    assert page.locator(".done").count() == 1

    page.get_by_label("Next week").click()
    click("+ Plan workout")
    page.get_by_label("Workout name").fill("Pull")
    page.get_by_label("Exercise", exact=True).fill("Row")
    page.get_by_label("Sets", exact=True).fill("1")
    click("Save workout")
    assert page.locator("h1").inner_text() == "Pull"
    page.locator(".sets button").click()
    assert page.get_by_text("✓ Workout complete").is_visible()
    page.locator(".sets button").click()
    assert page.locator(".done").count() == 0
    click("Edit workout")
    click("Delete workout")
    click("Yes, delete")
    page.reload()
    page.get_by_label("Next week").click()
    assert page.locator("h1").inner_text() == "Rest day"
    click("Today")
    assert page.locator(".done").count() == 1
    # Verify picker search, cancellation, multi-select and all offline guides.
    page.get_by_label("Next week").click()
    click("+ Plan workout")
    page.get_by_label("Workout name").fill("Machine day")
    click("+ Add exercise")
    picker = page.get_by_role("dialog")
    assert not errors, errors
    picker.wait_for()
    picks = picker.locator(".option:not([hidden]) .pick")
    assert picker.locator("#count").inner_text() == "695 exercises"
    assert picks.count() == 695
    assert picker.locator("#more").count() == 0
    assert picker.locator("figure svg").count() == 0
    page.wait_for_function("document.querySelector('.pick img').naturalWidth > 0")
    loaded = picker.locator(".pick img[src]").count()
    assert 0 < loaded < 36, loaded
    print(f"First viewport requested {loaded} thumbnails for 695 rows.")
    assert not picks.last.locator("img").get_attribute("src")
    # Simulate the reduced WebView area with the keyboard up, then restored.
    picks.first.click()
    picker.locator("summary").first.click()
    for width, height in [(320, 295), (640, 240), (360, 720)]:
        page.set_viewport_size({"width": width, "height": height})
        for edge in ("bottom", "top"):
            picker.locator("#results").evaluate(
                "(list, edge) => list.scrollTop = edge === 'bottom' ? list.scrollHeight : 0", edge)
            for control in picker.locator("input, .link, #apply").all():
                assert control.evaluate("""el => {
                    const r = el.getBoundingClientRect()
                    return r.top >= 0 && r.bottom <= innerHeight &&
                        r.left >= 0 && r.right <= innerWidth &&
                        document.elementFromPoint(r.x + r.width/2, r.y + r.height/2) === el
                }""")
    picker.locator("summary").first.click()
    picks.first.click()
    # Jump directly to the last row without any intervening button clicks.
    picks.last.scroll_into_view_if_needed()
    page.wait_for_function("Array.from(document.querySelectorAll('.pick img')).at(-1).naturalWidth > 0")
    picks.last.click()
    assert picker.get_by_text("1 selected").is_visible()
    picks.last.click()
    names = picks.evaluate_all("buttons => buttons.map(b => b.getAttribute('aria-label'))")
    assert len(names) == len(set(names)) == 695
    assert 'Step Ups (8" Step)' in names
    for letter, expected in {"A": 23, "B": 65, "C": 53, "D": 74}.items():
        assert sum(name.startswith(letter) for name in names) == expected
    assert {"Ab Roller", "Ab Roller Swiss Ball", "Bent Over Barbell Row 1&1/2",
            "Dumbbell Shoulder Press 1&1/2", "Dumbbell Shoulder Press",
            "Dynamic Calf Stretch", "Dynamic Chest Stretch"} <= set(names)
    assert names[-1] == "Zottman Curl"
    # Check every guide without mounting them all in the live picker.
    assert page.evaluate("""() => {
        const preview = document.createElement('div')
        return library.every((_,i) => {
            preview.innerHTML = guideBody(i)
            const poses = preview.querySelectorAll('figure svg')
            return poses.length === 2 && poses[0].innerHTML !== poses[1].innerHTML &&
                !/undefined|NaN/.test(preview.innerHTML) && preview.querySelectorAll('li').length === 2
        })
    }""")
    for option in picker.locator(".option").all()[::45]:
        option.locator("summary").click()
        option.locator("figure").last.wait_for(state="visible")
        assert option.locator("li").count() == 2
        assert option.locator("figure svg").first.inner_html() != option.locator("figure svg").last.inner_html()
        option.locator("summary").click()
    first = picker.locator(".option").first
    first.locator("summary").click()
    first.get_by_text("Enlarge diagrams").click()
    assert first.locator(".poses.large svg").first.bounding_box()["width"] > 200
    assert picker.evaluate("(node) => node.scrollWidth <= node.clientWidth")
    first.get_by_text("Side by side").click()
    first.locator("summary").click()
    picks.first.click()
    picker.get_by_text("Cancel").click()
    assert page.locator("article section").count() == 1
    click("+ Add exercise")
    assert picker.locator("#apply").is_disabled()
    search = picker.get_by_role("searchbox")
    page.evaluate("window.savedRow = document.querySelector('.option')")
    search.fill("no-such-exercise-123")
    assert picks.count() == 0
    search.fill("")
    assert page.evaluate("window.savedRow === document.querySelector('.option')")
    for query, expected in [("wide grip", 11), ("worlds greatest", 1),
                            ("YBell", 3), ("Zercher", 1), ("Zottman", 1),
                            ("wrist roller", 1), ("hamstrings", 54),
                            ("assisted trx", 2), ("alternating hang clean", 1),
                            ("air bike", 1), ("dumbbell swiss ball", 15),
                            ("barbell", 44), ("bench press", 18)]:
        search.fill(query)
        assert picker.locator("#count").inner_text() == f"{expected} of 695", query
    search.fill("glutes abduction")
    assert picks.count() == 1
    picks.first.click()
    search.fill("Triceps Pushdown V-bar")
    picks.first.click()
    assert picker.get_by_text("2 selected").is_visible()
    search.fill("")
    letters = picker.get_by_label("First letter")
    letters.select_option("S")
    assert picker.locator("#count").inner_text() == "156 of 695"
    assert picks.count() == 156
    assert picker.locator("h3:visible").all_inner_texts() == ["S"]
    search.fill("seated cable row wide hammer")
    assert picks.count() == 1
    picks.first.click()
    letters.select_option("")
    search.fill("Dynamic chest")
    picks.first.click()
    search.fill("Step Ups")
    picker.get_by_role("button", name='Step Ups (8" Step)', exact=True).click()
    search.fill("dumbbell shoulder press")
    picker.get_by_role("button", name="Dumbbell Shoulder Press 1&1/2", exact=True).click()
    assert picker.get_by_text("6 selected").is_visible()
    picker.get_by_text("Add to workout").click()
    assert page.locator("article section").count() == 6
    click("Save workout")
    assert page.locator(".card details").count() == 6
    assert page.get_by_text("Dumbbell Shoulder Press 1&1/2", exact=True).is_visible()
    page.locator("summary").first.click()
    page.locator(".sets button").first.click()
    assert page.locator("details[open]").count() == 1
    page.reload()
    page.get_by_label("Next week").click()
    assert page.locator(".done").count() == 1
    click("Edit workout")
    click("+ Add exercise")
    assert page.locator("article section").count() == 6
    assert picker.get_by_text("Recent exercises").is_visible()
    assert picker.locator('.pick[aria-pressed="true"]').count() == 0
    search.fill("Zottman")
    assert picks.count() == 1
    search.fill("")
    assert picks.count() == 695
    assert picker.locator("#count").inner_text() == "695 exercises"
    assert picker.evaluate("(node) => node.scrollWidth <= node.clientWidth")
    audit = page.evaluate(Path("tests/illustrations.js").read_text())
    assert not audit["issues"], audit["issues"]
    # Catch a return to generic standing thumbnails or collapsed movement families.
    assert audit["pairs"] >= 393 and audit["previews"] >= 355, audit
    print("Offline illustration audit", audit)
    assert not errors, errors
    browser.close()
    print("Phone layout, set tracking, history, edits and date isolation passed.")
