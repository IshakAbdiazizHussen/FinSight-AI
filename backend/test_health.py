from unittest.mock import patch

from django.db import OperationalError
from django.test import SimpleTestCase


class HealthTests(SimpleTestCase):
    @patch("config.urls.connection")
    def test_readiness(self, connection):
        self.assertEqual(self.client.get("/health/").json(), {"status": "ok"})
        connection.cursor.side_effect = OperationalError("private details")
        response = self.client.get("/health/")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"status": "unavailable"})
        self.assertEqual(self.client.post("/health/").status_code, 405)
