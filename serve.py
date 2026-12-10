"""twin 로컬 개발 서버.

    python serve.py          # http://localhost:8000
    python serve.py 8080     # 포트 바꾸기

GitHub Pages 와 똑같이 이 폴더의 HTML/CSS/JS 파일을 그대로 보여줘요.
- 캐시를 끄므로 파일을 고치고 새로고침하면 바로 반영돼요.
- Windows 에서 .js 가 text/plain 으로 나가 모듈이 안 열리는 문제를 막으려고 형식을 직접 지정해요.
"""

import functools
import http.server
import os
import sys
import webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = next((int(a) for a in sys.argv[1:] if a.isdigit()), 8000)


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".json": "application/json",
        ".html": "text/html; charset=utf-8",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("  %s\n" % (fmt % args))


def main():
    handler = functools.partial(Handler, directory=ROOT)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
        url = f"http://localhost:{PORT}"
        print(f"twin 이 켜졌어요: {url}  (끄려면 Ctrl + C)")
        if "--no-open" not in sys.argv:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n껐어요.")


if __name__ == "__main__":
    main()
