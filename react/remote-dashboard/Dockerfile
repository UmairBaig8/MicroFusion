# ─── Stage 1: React UI ───
FROM node:20-alpine AS ui-build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx webpack --mode production

# ─── Stage 2: Runtime ───
FROM python:3.12-alpine
RUN apk add --no-cache nginx supervisor curl
COPY api/requirements.txt /tmp/
RUN pip install -r /tmp/requirements.txt
COPY --from=ui-build /app/dist /usr/share/nginx/html
COPY api/main.py /app/api/main.py
COPY nginx.conf /etc/nginx/http.d/default.conf
COPY supervisord.conf /etc/supervisor/conf.d/app.conf
EXPOSE 80
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/app.conf"]
