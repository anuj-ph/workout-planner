"""Exercise the bundled app offline at phone sizes."""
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
    picks = picker.locator(".pick")
    assert picks.count() == 21
    assert picker.locator("figure svg").count() == 42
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
    for option in picker.locator(".option").all():
        option.locator("summary").click()
        assert option.locator("figure").last.is_visible()
        assert option.locator("li").count() == 2
        assert option.locator("figure svg").first.inner_html() != option.locator("figure svg").last.inner_html()
        option.locator("summary").click()
    picks.first.click()
    picker.get_by_text("Cancel").click()
    assert page.locator("article section").count() == 1
    click("+ Add exercise")
    assert picker.locator("#apply").is_disabled()
    search = picker.get_by_role("searchbox")
    for query, expected in [("wide grip", 3), ("worlds greatest", 1),
                            ("YBell", 3), ("Zercher", 1), ("Zottman", 1),
                            ("wrist roller", 1), ("hamstrings", 3)]:
        search.fill(query)
        assert picks.count() == expected, query
    search.fill("glutes abduction")
    assert picks.count() == 1
    picks.first.click()
    search.fill("V-bar")
    picks.first.click()
    assert picker.get_by_text("2 selected").is_visible()
    search.fill("")
    for choice in picks.all():
        if choice.get_attribute("aria-pressed") == "false":
            choice.click()
    assert picker.get_by_text("21 selected").is_visible()
    picker.get_by_text("Add to workout").click()
    assert page.locator("article section").count() == 21
    click("Save workout")
    assert page.locator(".card details").count() == 21
    page.locator("summary").first.click()
    page.locator(".sets button").first.click()
    assert page.locator("details[open]").count() == 1
    page.reload()
    page.get_by_label("Next week").click()
    assert page.locator(".done").count() == 1
    click("Edit workout")
    click("+ Add exercise")
    assert page.locator("article section").count() == 21
    assert picker.get_by_text("Recent exercises").is_visible()
    assert picks.count() == 21
    assert picker.evaluate("(node) => node.scrollWidth <= node.clientWidth")
    assert not errors, errors
    browser.close()
    print("Phone layout, set tracking, history, edits and date isolation passed.")
