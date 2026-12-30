FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8 TZ=UTC
RUN apt-get update && apt-get install -y --no-install-recommends \
      openjdk-21-jre-headless redis-server nginx curl ca-certificates tini \
    && rm -rf /var/lib/apt/lists/*
RUN mkdir -p /opt/qvanto /data/uploads
COPY qvanto-api.jar /opt/qvanto/qvanto-api.jar
COPY site /opt/qvanto/site
COPY deploy/nginx.conf.template /etc/nginx/qvanto.conf.template
COPY deploy/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh
ENV PORT=10000
EXPOSE 10000
ENTRYPOINT ["/usr/bin/tini", "--", "/usr/local/bin/entrypoint.sh"]
