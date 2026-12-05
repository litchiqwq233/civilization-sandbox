import html.parser
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen
from http.server import ThreadingHTTPServer

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


class ArchiveHtmlParser(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_archive = False
        self.archive_json = ""

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "script" and attributes.get("id") == "yuan-chu-jing-archive":
            self.in_archive = True

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_archive = False

    def handle_data(self, data):
        if self.in_archive:
            self.archive_json += data


class ArchivePersistenceTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.previous_archive_dir = server.ARCHIVE_DIR
        server.ARCHIVE_DIR = Path(self.temp_dir.name)
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.OriginHandler)
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
        self.base_url = f"http://127.0.0.1:{self.httpd.server_port}"

    def tearDown(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=2)
        server.ARCHIVE_DIR = self.previous_archive_dir
        self.temp_dir.cleanup()

    def test_archive_is_human_readable_and_machine_importable(self):
        archive = {
            "format": "yuan-chu-jing-world-archive",
            "schemaVersion": 1,
            "archiveId": "world-test-123456",
            "savedAt": "2026-10-19T00:00:00Z",
            "snapshot": {
                "worldName": "测试世界",
                "day": 1,
                "map": [["plains", "water"]],
                "agents": [{"id": "a1", "name": "林", "x": 0, "y": 0, "memory": ["找到水源"]}],
            },
            "events": [{"title": "发现水源", "description": "林找到了一处水源", "time": "第 1 日"}],
            "turns": [{"day": 1, "map": [["plains", "water"]], "agents": [{"name": "林", "position": {"x": 0, "y": 0}, "actionDetails": ["找到水源"]}]}],
        }
        request = Request(f"{self.base_url}/api/archive/save", data=json.dumps(archive).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST")
        with urlopen(request) as response:
            self.assertEqual(response.status, 200)

        with urlopen(f"{self.base_url}/api/archive/download?id={archive['archiveId']}") as response:
            page = response.read().decode("utf-8")
        self.assertIn("测试世界", page)
        self.assertIn("发现水源", page)
        self.assertIn("<svg", page)
        parser = ArchiveHtmlParser()
        parser.feed(page)
        decoded = json.loads(parser.archive_json)
        self.assertEqual(decoded["snapshot"]["agents"][0]["memory"], ["找到水源"])
        self.assertEqual(decoded["turns"][0]["agents"][0]["actionDetails"], ["找到水源"])

    def test_active_archive_can_be_reloaded_from_local_disk(self):
        archive = {
            "format": "yuan-chu-jing-world-archive",
            "schemaVersion": 1,
            "archiveId": "world-test-active",
            "snapshot": {"worldName": "恢复测试", "day": 4, "map": [], "agents": []},
            "events": [],
            "turns": [],
        }
        request = Request(f"{self.base_url}/api/archive/save", data=json.dumps(archive).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST")
        urlopen(request).read()
        with urlopen(f"{self.base_url}/api/archive/active") as response:
            active = json.loads(response.read().decode("utf-8"))
        self.assertEqual(active["snapshot"]["worldName"], "恢复测试")
        self.assertEqual(active["snapshot"]["day"], 4)


if __name__ == "__main__":
    unittest.main()
