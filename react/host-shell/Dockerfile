# ─── Stage 1: React UI ───
FROM node:20-alpine AS ui-build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx webpack --mode production

# ─── Stage 2: Spring Boot ───
FROM maven:3.9-eclipse-temurin-21-alpine AS api-build
WORKDIR /api
COPY api/pom.xml .
RUN mvn dependency:resolve -B
COPY api/src ./src
RUN mvn package -DskipTests -B

# ─── Stage 3: Runtime ───
FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache nginx supervisor curl
COPY --from=ui-build /app/dist /usr/share/nginx/html
COPY --from=api-build /api/target/*.jar /app.jar
COPY nginx.conf /etc/nginx/http.d/default.conf
COPY supervisord.conf /etc/supervisor/conf.d/app.conf
EXPOSE 80
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/app.conf"]
