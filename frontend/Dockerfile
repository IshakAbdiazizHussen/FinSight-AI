FROM node:24-alpine
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /srv
RUN --mount=type=bind,target=/src --mount=type=tmpfs,target=/build --mount=type=secret,id=ca,target=/run/ca.pem \
    cd /build && cp -r /src/. . && \
    if test -f /run/ca.pem; then export NODE_EXTRA_CA_CERTS=/run/ca.pem; fi && \
    npm ci --cache /build/.npm --no-fund --no-audit && \
    npm test && npm run lint && npm run build && \
    cp -r .next/standalone/. /srv/ && cp -r .next/static /srv/.next/ && cp -r public /srv/
USER node
ENV HOSTNAME=0.0.0.0
CMD ["node","server.js"]
