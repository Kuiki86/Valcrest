"""Optional real Chromium smoke test. Run from repository root with Python Playwright."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parent
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
url = f"http://127.0.0.1:{server.server_port}/prototype.html"
try:
    with sync_playwright() as p:
        opts = {"headless": True}
        if os.environ.get("CHROME"):
            opts["executable_path"] = os.environ["CHROME"]
        browser = p.chromium.launch(**opts)
        page = browser.new_page(viewport={"width": 390, "height": 844})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(url)
        expect(page.locator("#detail-title")).to_contain_text("Hydroklinge")
        for label in ["Einordnen", "Forschung beginnen", "Forschungsnachweis (Demo)", "Balance und Simulation (Demo)", "Qualitätsprüfung (Demo)"]:
            page.get_by_role("button", name=label, exact=True).click()
        expect(page.locator("#quality")).to_contain_text("100/100")
        page.get_by_role("button", name="Beispielvorschlag zur Demo-Warteschlange").click()
        page.get_by_role("button", name="Entwicklerprüfung (Demo)").click()
        page.get_by_role("button", name="Beispiel genehmigen").click()
        expect(page.locator("#review-list")).to_contain_text("approved")
        page.get_by_role("button", name="Meine Entdeckungen").click()
        page.get_by_role("button", name="Resonanzfeld (Beispiel)", exact=False).click()
        page.get_by_role("button", name="Beispielvorschlag zur Demo-Warteschlange").click()
        page.get_by_role("button", name="Entwicklerprüfung (Demo)").click()
        page.get_by_role("button", name="Konzept zur Entwicklung annehmen").click()
        expect(page.locator("#review-list")).to_contain_text("weiterhin nicht spielbar")
        page.get_by_role("button", name="Meine Entdeckungen").click()
        page.get_by_role("button", name="Neue Entdeckung").click()
        page.locator("#name").fill("<img src=x>")
        page.locator("#kind").select_option("core")
        page.locator("#school").select_option("water")
        page.locator("#idea").fill("Testidee")
        page.get_by_text("Wirkungsprofil ergänzen (Demo-Register)").click()
        page.locator("#trigger").select_option("cast")
        page.locator("#target").select_option("enemy")
        page.locator("#operation").select_option("force:push")
        page.locator("#context").select_option("combat")
        page.locator("#counter").select_option("block")
        page.get_by_role("button", name="Entwurf speichern").click()
        expect(page.locator("#detail-title")).to_have_text("<img src=x>")
        expect(page.locator("#detail-title img")).to_have_count(0)
        expect(page.locator("#quality")).to_contain_text("Noch keine belastbare")
        expect(page.locator("#questions")).to_contain_text("Kosten aus Vergleichsfähigkeiten")
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "mobile overflow"
        page.set_viewport_size({"width": 1280, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "desktop overflow"
        assert not errors, errors
        browser.close()
        print("Discovery Chromium smoke passed")
finally:
    server.shutdown()
    server.server_close()
