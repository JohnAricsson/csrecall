"""
Phase 1/4 Safety Net: End-to-End Playwright tests + Visual Regression check
against Phase 0 reference screenshots in .perf-baseline/screenshots/.
"""
import sys
import time
import json
import pathlib
import subprocess
import urllib.request
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
BASELINE_DIR = ROOT / ".perf-baseline" / "screenshots"
CURRENT_DIR = ROOT / ".perf-baseline" / "current"
CURRENT_DIR.mkdir(parents=True, exist_ok=True)

PORT = 3215
BASE_URL = f"http://127.0.0.1:{PORT}"


def wait_ready():
    for _ in range(45):
        try:
            with urllib.request.urlopen(BASE_URL, timeout=2) as r:
                if r.status == 200:
                    return
        except Exception:
            time.sleep(0.3)
    raise RuntimeError("Next server did not start in time")


def compare_screenshots(ref_path: pathlib.Path, cur_path: pathlib.Path) -> float:
    """Return percentage of pixels with significant channel diff (>20/255)."""
    ref = Image.open(ref_path).convert("RGB")
    cur = Image.open(cur_path).convert("RGB")
    if ref.size != cur.size:
        return 100.0
    diff = ImageChops.difference(ref, cur)
    pixels = list(diff.getdata())
    changed = sum(1 for r, g, b in pixels if max(r, g, b) > 20)
    return round((changed / len(pixels)) * 100.0, 2)


def run():
    proc = subprocess.Popen(
        ["cmd", "/c", f"npx --no-install next start -p {PORT}"],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    results = {"e2e": [], "visual": []}
    failed = False

    def check(name: str, condition: bool, detail: str = ""):
        nonlocal failed
        status = "PASS" if condition else "FAIL"
        if not condition:
            failed = True
        results["e2e"].append({"name": name, "status": status, "detail": detail})
        print(f"[{status}] {name}" + (f" ({detail})" if detail else ""))

    try:
        wait_ready()
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                headless=True,
            )
            ctx = browser.new_context(device_scale_factor=1)
            page = ctx.new_page()

            console_errors = []
            page.on("pageerror", lambda err: console_errors.append(str(err)))

            # 1. Home page (1280px)
            page.set_viewport_size({"width": 1280, "height": 800})
            page.goto(BASE_URL + "/", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.screenshot(path=str(CURRENT_DIR / "home-1280.png"), full_page=False)

            body = page.locator("body").inner_text()
            check("Home renders hero headline", "CS Concepts Made Visual" in body)
            check("Home renders Barqix 200 Offline Pack", "200" in body or "২০০" in body)
            wa_links = page.locator("a[href*='wa.me/8801618620213']").count()
            check("Home + Footer WhatsApp links present", wa_links >= 2, f"count={wa_links}")
            check("Quest Map renders LVL 01 & LVL 12", "LVL 01" in body and "LVL 12" in body)

            # Algorithm Race interaction
            race_sec = page.locator("#algorithm-race")
            check("Algorithm Race widget visible", race_sec.count() == 1)

            # 4-Bit Binary Lab interaction
            warmup_sec = page.locator("#daily-warmup")
            check("Daily Warmup & Binary Lab visible", warmup_sec.count() == 1)

            # Ctrl+K Command Palette
            page.keyboard.press("Control+k")
            page.wait_for_timeout(200)
            search_input = page.locator("input[placeholder*='Search'], input[aria-label*='Search']").first
            check("Ctrl+K opens Command Palette", search_input.is_visible())
            page.keyboard.press("Escape")
            page.wait_for_timeout(150)

            # Dark Mode toggle + reload persistence
            theme_btn = page.locator("button[aria-label*='dark mode'], button[aria-label*='light mode']").first
            theme_btn.click()
            page.wait_for_timeout(250)
            is_dark = page.evaluate("() => document.documentElement.classList.contains('dark')")
            check("Dark mode toggles html.dark", is_dark)
            page.reload(wait_until="networkidle")
            still_dark = page.evaluate("() => document.documentElement.classList.contains('dark')")
            check("Dark mode persists across reload", still_dark)
            # Reset back to light mode for remaining screenshots
            page.locator("button[aria-label*='light mode']").first.click()
            page.wait_for_timeout(200)

            # 2. Home mobile (360px)
            page.set_viewport_size({"width": 360, "height": 800})
            page.goto(BASE_URL + "/", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.screenshot(path=str(CURRENT_DIR / "home-360.png"), full_page=False)
            overflow_360 = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
            check("Home 360px has zero horizontal overflow", not overflow_360)

            # 3. Login page (1280px)
            page.set_viewport_size({"width": 1280, "height": 800})
            page.goto(BASE_URL + "/login", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.screenshot(path=str(CURRENT_DIR / "login-1280.png"), full_page=False)
            login_text = page.locator("body").inner_text()
            check("Login shows CSRECALL LAB & updated headline", "CSRECALL LAB" in login_text and "CS CONCEPTS MADE VISUAL" in login_text)
            check("Login shows Google Sign-In & Guest link", "Continue with Google" in login_text and "Continue as guest" in login_text)

            # Toggle to Create Account
            page.get_by_role("button", name="Create Account").first.click()
            page.wait_for_timeout(200)
            check("Create Account tab shows Full Name field", page.locator("#auth-name").is_visible())

            # 4. Chapter 1 (guest accessible)
            page.goto(BASE_URL + "/chapter/chapter-1", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.screenshot(path=str(CURRENT_DIR / "chapter1-learn-1280.png"), full_page=False)
            ch1_text = page.locator("body").inner_text()
            check("Chapter 1 loads for guest in Learn mode", "CH 01" in ch1_text and "TOPIC 01" in ch1_text)
            check("Chapter 1 has A-/A+ and Focus controls", page.locator("button[aria-label='Increase font size']").is_visible() and page.get_by_role("button", name="Focus").is_visible())

            # Test Focus Mode toggle
            page.get_by_role("button", name="Focus").click()
            page.wait_for_timeout(150)
            check("Focus Mode toggles to Exit Focus", page.get_by_role("button", name="Exit Focus").is_visible())
            page.get_by_role("button", name="Exit Focus").click()

            # 5. Chapter 3 (guest locked)
            page.goto(BASE_URL + "/chapter/chapter-3", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.screenshot(path=str(CURRENT_DIR / "chapter3-locked-1280.png"), full_page=False)
            ch3_text = page.locator("body").inner_text()
            check("Chapter 3 is locked for guest", "Level 3 is Locked" in ch3_text and "Sign In to Unlock" in ch3_text)

            check("Zero uncaught page errors across flows", len(console_errors) == 0, "; ".join(console_errors))

            browser.close()

        # Visual regression comparison (allow small tolerance for animated elements like bomb/marquee)
        visual_pairs = [
            ("home-1280.png", 6.0),
            ("home-360.png", 6.0),
            ("login-1280.png", 6.0),
            ("chapter1-learn-1280.png", 3.0),
            ("chapter3-locked-1280.png", 3.0),
        ]
        for fname, max_pct in visual_pairs:
            ref_p = BASELINE_DIR / fname
            cur_p = CURRENT_DIR / fname
            if ref_p.exists() and cur_p.exists():
                diff_pct = compare_screenshots(ref_p, cur_p)
                ok = diff_pct <= max_pct
                if not ok:
                    failed = True
                results["visual"].append({"file": fname, "diffPct": diff_pct, "maxPct": max_pct, "status": "PASS" if ok else "FAIL"})
                print(f"[{'PASS' if ok else 'FAIL'}] Visual {fname}: {diff_pct}% changed (limit {max_pct}%)")

    finally:
        subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    (ROOT / ".perf-baseline" / "e2e-report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    run()
