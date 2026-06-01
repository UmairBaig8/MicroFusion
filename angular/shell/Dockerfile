FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache nginx supervisor curl
COPY shell/dist/shell/browser /usr/share/nginx/html
COPY shell/api/target/*.jar /app.jar
COPY shell/nginx.conf /etc/nginx/http.d/default.conf
COPY shell/supervisord.conf /etc/supervisor/conf.d/app.conf
EXPOSE 80
ENTRYPOINT []
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/app.conf"]
