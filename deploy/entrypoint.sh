#!/usr/bin/env bash
set -euo pipefail
PORT="${PORT:-10000}"
mkdir -p /tmp/nginx-body /tmp/nginx-proxy /tmp/nginx-fastcgi /tmp/nginx-uwsgi /tmp/nginx-scgi /data/uploads
sed "s/__PORT__/$PORT/" /etc/nginx/qvanto.conf.template > /etc/nginx/qvanto.conf

redis-server --bind 127.0.0.1 --port 6379 --save "" --appendonly no --maxmemory 48mb --daemonize yes --logfile /tmp/redis.log >/dev/null 2>&1 || true
nginx -c /etc/nginx/qvanto.conf

export REDIS_HOST=127.0.0.1 REDIS_PORT=6379 REDIS_CONNECT_TIMEOUT=2s REDIS_TIMEOUT=3s
export RABBITMQ_HOST=127.0.0.1 RABBITMQ_PORT=5672 RABBITMQ_USER=qvanto RABBITMQ_PASSWORD=qvanto_dev RABBITMQ_CONNECT_TIMEOUT=2s
export SPRING_RABBITMQ_LISTENER_SIMPLE_AUTO_STARTUP=false
export OPENSEARCH_URL=http://127.0.0.1:9200
export QVANTO_TRUST_PROXY=true QVANTO_SCHEDULER_ENABLED=false
export QVANTO_STORAGE_LOCAL_DIR=/data/uploads
export DB_POOL_MAX="${DB_POOL_MAX:-4}" DB_POOL_MIN_IDLE="${DB_POOL_MIN_IDLE:-1}" DB_POOL_CONNECTION_TIMEOUT_MS="${DB_POOL_CONNECTION_TIMEOUT_MS:-5000}"

exec java -Xms96m -Xmx224m -XX:MaxMetaspaceSize=96m -XX:ReservedCodeCacheSize=48m -XX:+UseSerialGC \
  -Djava.security.egd=file:/dev/./urandom \
  -jar /opt/qvanto/qvanto-api.jar
