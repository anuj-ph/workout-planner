"""Shared set-up: serve the app's own files and open them in headless Chrome."""
import functools, http.server, os, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'app/src/main/assets'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

def serve():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ASSETS)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/index.html'

def open_app(p, width=412, height=915, **kw):
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME') or None,
                                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    page = browser.new_page(viewport={'width': width, 'height': height}, **kw)
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and 'favicon' not in m.location.get('url', '') and page.errors.append(m.text))
    page.goto(serve())
    return page

def open_guide(page, name):
    page.evaluate("n=>{closeAllModals();openGuideModal({name:n,paused:true})}", name)
    page.wait_for_function("activeThreeStage&&activeThreeStage.characterRoot&&document.querySelector('.three-loader').hidden", timeout=40000)
