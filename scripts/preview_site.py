"""Preview the course site locally, with videos you can seek.

`mkdocs serve` doesn't answer HTTP range requests, so browsers can't scrub
through the lesson videos. This script rebuilds the site whenever a file in
docs/, overrides/ or mkdocs.yml changes, and serves it with range support.
Refresh the page to see a change.

    python scripts/preview_site.py            # http://127.0.0.1:8471
    python scripts/preview_site.py --port 9000
"""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
import tempfile
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WATCH = [ROOT / "docs", ROOT / "overrides", ROOT / "mkdocs.yml"]


def snapshot() -> dict:
    files = {}
    for target in WATCH:
        paths = [target] if target.is_file() else target.rglob("*")
        for p in paths:
            if p.is_file():
                files[p] = p.stat().st_mtime
    return files


def build(site_dir: Path) -> None:
    started = time.time()
    result = subprocess.run([sys.executable, "-m", "mkdocs", "build", "-q", "-d", str(site_dir)],
                            cwd=ROOT, capture_output=True, text=True)
    status = "built" if result.returncode == 0 else "BUILD FAILED"
    print(f"[{time.strftime('%H:%M:%S')}] {status} in {time.time() - started:.1f} s", flush=True)
    if result.returncode:
        print(result.stderr[-2000:], flush=True)


def watch(site_dir: Path) -> None:
    last = snapshot()
    while True:
        time.sleep(1)
        now = snapshot()
        if now != last:
            last = now
            build(site_dir)


class RangeHandler(SimpleHTTPRequestHandler):
    """Static files, plus `Range: bytes=start-end` so video players can seek."""

    def send_head(self):
        match = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range", ""))
        path = Path(self.translate_path(self.path))
        if not match or not path.is_file():
            return super().send_head()
        size = path.stat().st_size
        start = int(match[1]) if match[1] else max(size - int(match[2] or 0), 0)
        end = min(int(match[2]), size - 1) if match[1] and match[2] else size - 1
        if start >= size:
            self.send_error(416, "Range not satisfiable")
            return None
        f = open(path, "rb")
        f.seek(start)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        self._remaining = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        remaining = getattr(self, "_remaining", None)
        if remaining is None:
            return super().copyfile(source, outputfile)
        while remaining > 0:
            chunk = source.read(min(64 * 1024, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--port", type=int, default=8471)
    args = parser.parse_args()
    site_dir = Path(tempfile.mkdtemp(prefix="course-site-"))
    build(site_dir)
    threading.Thread(target=watch, args=(site_dir,), daemon=True).start()
    handler = partial(RangeHandler, directory=str(site_dir))
    print(f"Serving http://127.0.0.1:{args.port}  (Ctrl+C to stop)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), handler).serve_forever()


if __name__ == "__main__":
    os.environ.setdefault("NO_MKDOCS_2_WARNING", "1")
    main()
