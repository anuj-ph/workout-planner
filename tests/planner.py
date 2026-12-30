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
    assert not errors, errors
    browser.close()
    print("Phone layout, set tracking, history, edits and date isolation passed.")
