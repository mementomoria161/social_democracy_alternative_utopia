"""Lokaler Entwicklungsserver für das Spiel (out/html) ohne Browser-Cache.

python -m http.server schickt nur Last-Modified; Browser halten game.css, game.js und game.json dann
heuristisch eine Weile im Cache und zeigen nach einem Build den alten Stand (Dez. 2026: neuer
Hintergrund und Lageleiste fehlten im normalen Browser). Dieser Server schickt Cache-Control: no-store.

Aufruf: python -I tools/serve.py [port] [verzeichnis]   (Standard: 8765, out/html)
"""
import functools
import http.server
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    directory = sys.argv[2] if len(sys.argv) > 2 else "out/html"
    handler = functools.partial(NoCacheHandler, directory=directory)
    with http.server.ThreadingHTTPServer(("", port), handler) as httpd:
        print(f"Spiel unter http://localhost:{port} (ohne Cache, Verzeichnis {directory})", flush=True)
        httpd.serve_forever()


if __name__ == "__main__":
    main()
