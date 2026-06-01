FROM python:3.12-alpine
RUN apk add --no-cache nginx supervisor curl
COPY mfe-settings/api/requirements.txt /tmp/
RUN pip install -r /tmp/requirements.txt
COPY mfe-settings/dist/mfe-settings/browser /usr/share/nginx/html
COPY mfe-settings/api/main.py /app/api/main.py
COPY mfe-settings/nginx.conf /etc/nginx/http.d/default.conf
COPY mfe-settings/supervisord.conf /etc/supervisor/conf.d/app.conf
EXPOSE 80
ENTRYPOINT []
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/app.conf"]
