#!/usr/bin/env python3
"""Runs the app locally. Needs only Python 3.

  scripts/dev.py              http://localhost:8080, this computer only
  scripts/dev.py --open       also opens the browser
  scripts/dev.py --lan        other devices on the home network can open it too
  scripts/dev.py --port 8090  another port (progress is kept separately per address)
"""
import argparse
import socket
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ("index.html", "favicon.svg", "LICENSE", "src")  # the same files as on GitHub Pages


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".svg": "image/svg+xml",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if path == ROOT:
            path = ROOT / "index.html"
        inside = path.is_relative_to(ROOT) and path.relative_to(ROOT).parts[0] in PUBLIC
        if not inside or not path.is_file():
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # a reload always shows the latest code
        super().end_headers()

    def log_request(self, code="-", size="-"):
        pass  # only errors are worth printing


def lan_address():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("192.0.2.1", 9))  # picks a network interface, sends nothing
            return s.getsockname()[0]
        except OSError:
            return None


def main():
    parser = argparse.ArgumentParser(description="Runs the app locally.")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--lan", action="store_true", help="let other devices on the network connect")
    parser.add_argument("--open", action="store_true", help="open the browser")
    args = parser.parse_args()

    try:
        server = ThreadingHTTPServer(("" if args.lan else "127.0.0.1", args.port), Handler)
    except OSError as error:
        sys.exit(f"Cannot use port {args.port}: {error.strerror}. Try --port {args.port + 1}")

    url = f"http://localhost:{args.port}"
    print(f"Mathclass: {url}", flush=True)
    if args.lan and (address := lan_address()):
        print(f"Other devices: http://{address}:{args.port}", flush=True)
    print("Stop with Ctrl+C", flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()


if __name__ == "__main__":
    main()
