"""Optional: python onboarding_browser.py (Playwright + Chromium)."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH"))
    page = browser.new_page(offline=True, viewport={"width": 390, "height": 844})
    network, errors = [], []
    page.on("request", lambda r: network.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path(__file__).with_name("index.html").resolve().as_uri())

    status = page.get_by_role("status")
    expect(status).to_contain_text("No common shift")
    page.get_by_role("button", name="Common fit").click()
    expect(status).to_contain_text("Common shift found")
    page.get_by_role("button", name="Touching only").click()
    expect(status).to_contain_text("Borderline")
    page.get_by_label("Radial allowance (mm)").fill("0.2")
    page.get_by_role("button", name="Check fit").click()
    expect(status).to_contain_text("No common shift")

    start = page.get_by_role("button", name="Start blank")
    expect(start).to_have_count(1, timeout=1500)
    start.focus()
    page.keyboard.press("Enter")
    row = page.locator("#rows tr")
    expect(row).to_have_count(1)
    first = page.get_by_role("textbox", name="A X shift in mm")
    expect(first).to_be_focused()
    for field in row.get_by_role("textbox").all():
        expect(field).to_have_value("")
    expect(page.get_by_label("Radial allowance (mm)")).to_have_value("0")
    expect(status).to_contain_text("Enter your measurements")
    expect(page.locator("#plot")).to_contain_text("Waiting for fit check")

    for label, value in (("X shift", "0.4"), ("Y shift", "-0.25"),
                         ("hole diameter", "6"), ("peg diameter", "4")):
        page.get_by_role("textbox", name=f"A {label} in mm").fill(value)
    page.get_by_role("button", name="Check fit").click()
    expect(status).to_contain_text("Common shift found")
    expect(status).to_contain_text("move X 0.4 mm, Y -0.25 mm")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "mobile page overflow"
    assert not network, network
    assert not errors, errors
    browser.close()
