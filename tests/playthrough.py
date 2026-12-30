"""Plays several career days with an automated barista and fails on any page error.

Setup: npm install && pip install playwright && playwright install chromium
Run:   python3 tests/playthrough.py [days]
"""
import mimetypes, os, re, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAYS = int(sys.argv[1]) if len(sys.argv) > 1 else 4


def route(r):
    """Serve the page and its CDN files from disk, so the test needs no network."""
    url = r.request.url
    if "cdn.jsdelivr.net/npm/" in url:
        path = os.path.join(ROOT, "node_modules", re.sub(r"@(\d[\d.]*)/", "/", url.split("/npm/")[1], count=1))
        if os.path.exists(path):
            return r.fulfill(path=path, content_type=mimetypes.guess_type(path)[0] or "text/plain", headers={"access-control-allow-origin": "*"})
        return r.fulfill(status=404)
    if url.startswith("http://game.test/"):
        return r.fulfill(path=os.path.join(ROOT, "index.html"), content_type="text/html")
    return r.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", route)
    page.goto("http://game.test/")
    page.wait_for_function("window.PetalCloud && !document.querySelector('#loading').classList.contains('on')", timeout=120000)
    page.evaluate(open(os.path.join(ROOT, "tests", "bot.js")).read())
    page.evaluate("G.manual = true")  # the bot steps time itself, faster than real time
    page.click("#m-new")
    for day in range(1, DAYS + 1):
        page.click("#dc-go")
        page.evaluate("runBot(700)")
        mode, served, lost = page.evaluate("[G.mode, G.day.served, G.day.lost]")
        print(f"day {day}: served {served}, lost {lost}")
        if mode != "summary" or not served:
            errors.append(f"day {day} did not finish (mode {mode}, served {served})")
            break
        page.click("#s-shop")
        if page.locator("#aw").is_visible():
            page.click("#aw")
        page.click("#st-go")
    browser.close()

if errors:
    sys.exit("FAILED\n" + "\n".join(errors))
print("OK")
