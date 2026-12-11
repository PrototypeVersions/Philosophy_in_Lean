"""Exercise real UI flows. Uses Playwright's Chromium or ATLAS_CHROMIUM."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=ROOT / "dist"))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as pw, TemporaryDirectory() as temp:
            browser = pw.chromium.launch(executable_path=os.getenv("ATLAS_CHROMIUM"), args=["--no-sandbox"])
            page = browser.new_page()
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.goto(url)
            search = page.get_by_role("searchbox")
            search.fill("Frankfurt")
            expect(page.locator(".indexrow")).to_have_count(2)
            search.fill("unmatched-term")
            expect(page.get_by_text("No entries match these filters.")).to_be_visible()
            page.get_by_role("button", name="Clear filters").click()
            page.get_by_role("link", name="Read the argument").click()
            route = page.locator("#route-standby")
            expect(route.get_by_text("The conclusion follows.")).to_be_visible()
            route.get_by_role("checkbox").first.uncheck()
            expect(route.get_by_text("A counterexample is possible.")).to_be_visible()
            for name in ("responsible", "blocked", "pap"):
                page.locator(f"#claim-{name} select").first.select_option("accept")
            page.get_by_role("link",name="My workspace").click()
            expect(page.get_by_text("These selections conflict under this reading.")).to_be_visible()
            page.reload()
            expect(page.get_by_text("These selections conflict under this reading.")).to_be_visible()
            page.get_by_label("My position on Responsibility requires an alternative.").select_option("suspend")
            expect(page.get_by_text("These selections have a common valuation.")).to_be_visible()
            page.get_by_label("New map").fill("Seminar map")
            page.get_by_role("button",name="Create map").click()
            page.get_by_label("Statement", exact=True).fill("A first premise")
            page.get_by_role("button",name="Add statement").click()
            form = page.locator("form").filter(has=page.get_by_role("button",name="Add statement"))
            form.get_by_label("Role",exact=True).select_option("Conclusion")
            form.get_by_label("Statement",exact=True).fill("A proposed conclusion")
            form.get_by_role("checkbox").check()
            form.get_by_role("button",name="Add statement").click()
            expect(page.get_by_text("Connected statements (1)")).to_be_visible()
            with page.expect_download() as dl:
                page.get_by_role("button",name="Download private backup").click()
            file = Path(temp) / "backup.json"
            dl.value.save_as(file)
            backup = json.loads(file.read_text())
            assert len(backup["maps"][0]["nodes"][1]["from"]) == 1
            page.evaluate("localStorage.clear()")
            page.reload()
            page.once("dialog", lambda d: d.accept())
            page.get_by_label("Restore from JSON").set_input_files(file)
            expect(page.get_by_text("Workspace restored.")).to_be_visible()
            expect(page.get_by_text("A proposed conclusion",exact=True)).to_be_visible()
            page.goto(url+"#fitch/restricted")
            expect(page.get_by_text("A knowable truth can remain unknown.")).to_be_visible()
            page.get_by_role("link", name="Argument index").click()
            page.get_by_role("link",name="Editorial",exact=True).click()
            target = "fixed-history@v1/claim/bridge"
            payload = [{"number":123,"title":"The inference","body":"Atlas target: "+target,"user":{"login":"writer"},"state":"open","comments":1}]
            page.route("https://api.github.com/**", lambda route: route.fulfill(json=(
                [{"id":124,"user":{"login":"respondent"},"body":"An alternative reading."}]
                if "/comments" in route.request.url else payload)))
            page.get_by_role("button", name="Load discussions").click()
            expect(page.get_by_text(target)).to_be_visible()
            with page.expect_download() as packet:
                page.get_by_role("button", name="Download review packet").click()
            packet.value.save_as(Path(temp)/"review.md")
            assert "An alternative reading." in (Path(temp)/"review.md").read_text()
            page.set_viewport_size({"width":390,"height":844})
            page.goto(url+"#/entry/fixed-history/v1/route/ability")
            expect(page.locator("#route-ability")).to_be_in_viewport()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.goto((ROOT/"dist/index.html").as_uri()+"#/entry/representation/v1")
            expect(page.get_by_role("heading",name="A paradox of representation")).to_be_visible()
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
    print("Browser checks passed.")


if __name__ == "__main__":
    run()
