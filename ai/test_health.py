from unittest.mock import patch

import psycopg
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


@patch("app.main.psycopg.connect")
def test_readiness(connect):
    assert client.get("/health").json() == {"status": "ok"}
    connect.side_effect = psycopg.OperationalError("private details")
    response = client.get("/health")
    assert response.status_code == 503
    assert response.json() == {"status": "unavailable"}
    assert client.post("/health").status_code == 405
