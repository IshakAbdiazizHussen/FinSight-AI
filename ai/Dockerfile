FROM python:3.12-slim
WORKDIR /srv
ENV PYTHONDONTWRITEBYTECODE=1
RUN --mount=type=bind,target=/src --mount=type=secret,id=ca,target=/run/ca.pem cp -r /src/. . && \
    if test -f /run/ca.pem; then export PIP_CERT=/run/ca.pem; fi && \
    pip install --no-cache-dir -r requirements.lock
USER 10001
CMD ["uvicorn","app.main:app","--host","0.0.0.0","--port","8001"]
