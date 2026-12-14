"""Serve the studio at http://localhost:5173 with caching off and live reload: when any project
file changes, open pages update by themselves (a CSS change swaps the styles in place; anything
else reloads the page, keeping your settings, which live in the address).

    python serve.py          # serve
    python serve.py --open   # serve and open the studio in your default browser
    python serve.py 8080     # another port
"""
import functools
import http.server
import os
import socket
import socketserver
import sys
import threading
import time
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WATCH_EXT = {'.html', '.js', '.mjs', '.css', '.json', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'}

# Added to HTML pages this server sends, never to the files on disk (or exported wallpapers)
LIVE_RELOAD = b"""
<script>
/* live reload: added by serve.py, not part of the page */
(() => {
  const es = new EventSource('/__livereload');
  es.onmessage = (e) => {
    if (e.data === 'css') {
      for (const l of document.querySelectorAll('link[rel="stylesheet"]')) {
        const u = new URL(l.href);
        u.searchParams.set('v', Date.now());
        l.href = u.href;
      }
    } else {
      location.reload();
    }
  };
})();
</script>
"""


class Watcher:
    """Polls the project's files; `version` goes up and `kind` says what changed ('css' or 'reload')."""

    def __init__(self):
        self.version = 0
        self.kind = 'reload'
        self.lock = threading.Condition()
        self.snapshot = self.scan()
        threading.Thread(target=self.run, daemon=True).start()

    def scan(self):
        files = {}
        for dirpath, dirnames, filenames in os.walk(ROOT):
            dirnames[:] = [d for d in dirnames if not d.startswith('.') and d not in ('__pycache__', 'node_modules', 'vendor')]
            for name in filenames:
                if Path(name).suffix.lower() in WATCH_EXT:
                    path = os.path.join(dirpath, name)
                    try:
                        files[path] = os.stat(path).st_mtime_ns
                    except OSError:
                        pass
        return files

    def run(self):
        while True:
            time.sleep(0.4)
            now = self.scan()
            changed = {p for p in now.keys() | self.snapshot.keys() if now.get(p) != self.snapshot.get(p)}
            self.snapshot = now
            if changed:
                with self.lock:
                    self.version += 1
                    self.kind = 'css' if all(p.lower().endswith('.css') for p in changed) else 'reload'
                    self.lock.notify_all()


WATCHER = None


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    # Windows can map .js to text/plain in the registry, which browsers refuse for modules
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript',
        '.mjs': 'text/javascript',
        '.css': 'text/css',
        '.html': 'text/html',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.svg': 'image/svg+xml',
        '.webp': 'image/webp',
    }

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # keep the console quiet

    def do_GET(self):
        url_path = self.path.split('?')[0].split('#')[0]
        if url_path == '/__livereload':
            return self.live_reload_stream()
        path = Path(self.translate_path(self.path))
        if path.is_dir():
            if not url_path.endswith('/'):
                return super().do_GET()  # the base class redirects /folder to /folder/
            path = path / 'index.html'
        # Pages opened in a tab get the live-reload script; HTML read by fetch() (like the Liquid
        # Metal button's source) is served byte-for-byte.
        fetched = self.headers.get('Sec-Fetch-Dest', 'document') == 'empty'
        if path.suffix.lower() == '.html' and path.is_file() and not fetched:
            body = path.read_bytes()
            at = body.lower().rfind(b'</body>')
            body = body[:at] + LIVE_RELOAD + body[at:] if at >= 0 else body + LIVE_RELOAD
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()

    def live_reload_stream(self):
        """Server-sent events: one message per change, a heartbeat otherwise to notice closed tabs."""
        self.send_response(200)
        self.send_header('Content-Type', 'text/event-stream')
        self.send_header('Connection', 'keep-alive')
        self.end_headers()
        seen = WATCHER.version
        try:
            self.wfile.write(b'retry: 1000\n\n')
            self.wfile.flush()
            while True:
                with WATCHER.lock:
                    WATCHER.lock.wait(timeout=15)
                    version, kind = WATCHER.version, WATCHER.kind
                if version != seen:
                    seen = version
                    self.wfile.write(f'data: {kind}\n\n'.encode())
                else:
                    self.wfile.write(b': ping\n\n')
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            pass


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    # Off: on Windows it would let a second copy bind the same port instead of failing
    allow_reuse_address = False

    def server_bind(self):
        if hasattr(socket, 'SO_EXCLUSIVEADDRUSE'):  # Windows: refuse to share the port
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def main():
    global WATCHER
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    port = int(args[0]) if args else 5173
    url = f'http://localhost:{port}/'
    handler = functools.partial(NoCacheHandler, directory=str(ROOT))
    try:
        server = Server(('127.0.0.1', port), handler)
    except OSError:
        # Already running (e.g. a second double-click): just open it
        print(f'The studio is already running at {url}')
        if '--open' in sys.argv:
            webbrowser.open(url)
        return
    WATCHER = Watcher()
    print(f'ASCII Wallpaper Studio: {url}  (close this window to stop)')
    print('Live reload is on: saved changes show up in the open page by themselves.')
    if '--open' in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
