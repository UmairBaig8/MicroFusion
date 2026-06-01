FROM python:3.12-alpine
RUN apk add --no-cache nginx supervisor curl
COPY mfe-dashboard/api/requirements.txt /tmp/
RUN pip install -r /tmp/requirements.txt
COPY mfe-dashboard/dist/mfe-dashboard/browser /usr/share/nginx/html
COPY mfe-dashboard/api/main.py /app/api/main.py
COPY mfe-dashboard/nginx.conf /etc/nginx/http.d/default.conf
COPY mfe-dashboard/supervisord.conf /etc/supervisor/conf.d/app.conf
EXPOSE 80
ENTRYPOINT []
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/app.conf"]
