import hashlib
import json
import os
import re
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(ROOT_DIR, "registrations.json")
PORT = 8765

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
DISPOSABLE_DOMAINS = {
    "mailinator.com",
    "tempmail.com",
    "10minutemail.com",
    "guerrillamail.com",
    "yopmail.com",
    "trashmail.com",
}


def load_registrations():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []


def save_registrations(items):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2)


def public_record(rec):
    return {
        "cloneId": rec["cloneId"],
        "name": rec["name"],
        "email": rec["email"],
        "city": rec["city"],
        "handle": rec.get("handle", ""),
        "createdAt": rec["createdAt"],
    }


class CloneHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def send_json(self, status_code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/registrations":
            items = [public_record(r) for r in load_registrations()]
            self.send_json(200, {"registrations": items})
            return
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/register":
            self.send_json(404, {"error": "Not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8")
            data = json.loads(raw)
        except Exception:
            self.send_json(400, {"error": "Invalid JSON payload"})
            return

        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip().lower()
        city = str(data.get("city", "Cairo")).strip()
        handle = str(data.get("handle", "")).strip()
        password = str(data.get("password", ""))

        if len(name) < 2:
            self.send_json(400, {"error": "Name must be at least 2 characters."})
            return

        if not EMAIL_REGEX.match(email):
            self.send_json(400, {"error": "Invalid email format."})
            return

        domain = email.split("@", 1)[1]
        if domain in DISPOSABLE_DOMAINS:
            self.send_json(400, {"error": "Disposable email domains are not allowed."})
            return

        if len(password) < 6:
            self.send_json(400, {"error": "Password must be at least 6 characters."})
            return

        items = load_registrations()
        if any(r.get("email") == email for r in items):
            self.send_json(409, {"error": "This email is already registered."})
            return

        clone_id = f"CLONE-{len(items) + 1:03d}"
        password_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
        record = {
            "cloneId": clone_id,
            "name": name,
            "email": email,
            "city": city,
            "handle": handle,
            "passwordHash": password_hash,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        items.append(record)
        save_registrations(items)

        self.send_json(201, {"registration": public_record(record)})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), CloneHandler)
    print(f"Clone Society server running at http://127.0.0.1:{PORT}")
    server.serve_forever()
