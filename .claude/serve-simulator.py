# Serves crisis-layer/ at http://127.0.0.1:5181 for the "crisis-simulator" preview.
# The start page "/" opens the new simulator (draft/). The old simulator, which runs
# the live game's text, stays at /index.html, so the draft page's link to it still works.
import functools
import http.server
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "crisis-layer")


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Make the browser check for a newer file on every load, so edits show on reload.
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def _to_draft(self):
        if self.path == "/" or self.path.startswith("/?"):
            # A redirect keeps the address bar's #settings, since browsers carry the fragment over.
            self.send_response(302)
            self.send_header("Location", "/draft/" + self.path[1:])
            self.end_headers()
            return True
        return False

    def do_GET(self):
        if not self._to_draft():
            super().do_GET()

    def do_HEAD(self):
        if not self._to_draft():
            super().do_HEAD()


http.server.ThreadingHTTPServer(
    ("127.0.0.1", 5181), functools.partial(Handler, directory=ROOT)
).serve_forever()
