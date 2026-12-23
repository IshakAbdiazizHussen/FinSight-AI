import os

import psycopg
from fastapi import FastAPI, Response
from pydantic import BaseModel

app = FastAPI(title="FinSight AI", docs_url=None, redoc_url=None, openapi_url=None)


class Health(BaseModel):
    status: str


@app.get("/health")
def health(response: Response) -> Health:
    try:
        with psycopg.connect(
            host="db",
            dbname="finsight",
            user="knowledge",
            password=os.environ["DB_PASSWORD"],
            connect_timeout=2,
        ) as conn:
            conn.execute("SELECT '[1,2]'::vector <-> '[4,6]'::vector")
    except psycopg.Error:
        response.status_code = 503
        return Health(status="unavailable")
    return Health(status="ok")
