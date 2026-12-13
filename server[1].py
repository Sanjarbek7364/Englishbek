"""Englishbek preview server with private, browser-scoped support threads."""

import argparse
from contextlib import closing
from functools import partial
from http import HTTPStatus
from http.cookies import CookieError, SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import secrets
import sqlite3
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
COOKIE_NAME = "englishbek_chat"
ADMIN_KEY = os.environ.get("ENGLISHBEK_ADMIN_KEY", "")
THREAD_ID = re.compile(r"[0-9a-f]{64}")


def open_db(path):
    connection = sqlite3.connect(path, timeout=5)
    connection.row_factory = sqlite3.Row
    return connection


def load_messages(database, thread):
    with closing(open_db(database)) as db:
        rows = db.execute(
            "SELECT sender, body, created FROM messages WHERE thread = ? ORDER BY id DESC LIMIT 200", (thread,)
        ).fetchall()
    return [dict(row) for row in reversed(rows)]


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, database, **kwargs):
        self.database = database
        super().__init__(*args, directory=str(PUBLIC), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(HTTPStatus.NOT_FOUND)
        return None

    def json_response(self, payload, status=HTTPStatus.OK, new_cookie=None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if new_cookie:
            secure = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
            self.send_header("Set-Cookie", f"{COOKIE_NAME}={new_cookie}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000{secure}")
        self.end_headers()
        self.wfile.write(body)

    def chat_session(self):
        try:
            cookie = SimpleCookie(self.headers.get("Cookie", "")).get(COOKIE_NAME)
            if cookie and THREAD_ID.fullmatch(cookie.value):
                return cookie.value, None
        except CookieError:
            pass
        thread = secrets.token_hex(32)
        return thread, thread

    def is_admin(self):
        auth = self.headers.get("Authorization", "").encode("utf-8")
        return bool(ADMIN_KEY) and secrets.compare_digest(auth, f"Bearer {ADMIN_KEY}".encode("utf-8"))

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/chat":
            thread, new_cookie = self.chat_session()
            self.json_response({"messages": load_messages(self.database, thread)}, new_cookie=new_cookie)
            return
        if path == "/api/admin/threads":
            if not self.is_admin():
                self.json_response({"error": "Admin kaliti kerak."}, HTTPStatus.UNAUTHORIZED)
                return
            with closing(open_db(self.database)) as db:
                rows = db.execute(
                    "SELECT thread, MAX(created) AS updated, COUNT(*) AS count FROM messages GROUP BY thread ORDER BY updated DESC LIMIT 100"
                ).fetchall()
            self.json_response({"threads": [dict(row) for row in rows]})
            return
        prefix = "/api/admin/threads/"
        if path.startswith(prefix):
            thread = path[len(prefix):]
            if not self.is_admin():
                self.json_response({"error": "Admin kaliti kerak."}, HTTPStatus.UNAUTHORIZED)
            elif THREAD_ID.fullmatch(thread):
                self.json_response({"messages": load_messages(self.database, thread)})
            else:
                self.json_response({"error": "Chat topilmadi."}, HTTPStatus.NOT_FOUND)
            return
        if path.startswith("/api/"):
            self.json_response({"error": "Sahifa topilmadi."}, HTTPStatus.NOT_FOUND)
            return
        super().do_GET()

    def read_message(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if self.headers.get_content_type() != "application/json" or not 0 < length <= 12000:
                return None
            data = json.loads(self.rfile.read(length))
            value = data.get("body") if isinstance(data, dict) else None
            if isinstance(value, str) and 0 < len(value.strip()) <= 1000:
                return value.strip()
        except (ValueError, UnicodeError):
            pass
        return None

    def do_POST(self):
        path = urlsplit(self.path).path
        prefix = "/api/admin/threads/"
        if path == "/api/chat":
            thread, new_cookie = self.chat_session()
            sender = "learner"
        elif path.startswith(prefix) and THREAD_ID.fullmatch(path[len(prefix):]):
            if not self.is_admin():
                self.json_response({"error": "Admin kaliti kerak."}, HTTPStatus.UNAUTHORIZED)
                return
            thread, new_cookie, sender = path[len(prefix):], None, "admin"
        else:
            self.json_response({"error": "Sahifa topilmadi."}, HTTPStatus.NOT_FOUND)
            return
        body = self.read_message()
        if body is None:
            self.json_response({"error": "Xabar 1–1000 belgidan iborat bo‘lishi kerak."}, HTTPStatus.BAD_REQUEST)
            return
        now = int(time.time())
        with closing(open_db(self.database)) as db:
            db.execute("BEGIN IMMEDIATE")
            if sender == "learner":
                recent = db.execute(
                    "SELECT COUNT(*) FROM messages WHERE thread = ? AND sender = ? AND created > ?",
                    (thread, sender, now - 60),
                ).fetchone()[0]
                if recent >= 8:
                    self.json_response({"error": "Bir daqiqa kutib, qayta yuboring."}, HTTPStatus.TOO_MANY_REQUESTS)
                    return
            elif not db.execute("SELECT 1 FROM messages WHERE thread = ? LIMIT 1", (thread,)).fetchone():
                self.json_response({"error": "Chat topilmadi."}, HTTPStatus.NOT_FOUND)
                return
            db.execute("INSERT INTO messages(thread, sender, body, created) VALUES (?, ?, ?, ?)", (thread, sender, body, now))
            db.commit()
        self.json_response({"sent": True}, HTTPStatus.CREATED, new_cookie)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--database", type=Path, default=ROOT / "data" / "chat.sqlite3")
    options = parser.parse_args()
    options.database.parent.mkdir(parents=True, exist_ok=True)
    with closing(open_db(options.database)) as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript("""
            CREATE TABLE IF NOT EXISTS messages(
                id INTEGER PRIMARY KEY, thread TEXT NOT NULL, sender TEXT NOT NULL,
                body TEXT NOT NULL, created INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS messages_thread ON messages(thread, id);
        """)
    with ThreadingHTTPServer((options.host, options.port), partial(Handler, database=options.database)) as server:
        print(f"Englishbek http://{options.host}:{options.port}", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
