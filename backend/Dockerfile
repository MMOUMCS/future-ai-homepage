# syntax=docker/dockerfile:1

FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace
COPY gradlew settings.gradle build.gradle ./
COPY gradle ./gradle
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies > /dev/null
COPY src ./src
RUN ./gradlew --no-daemon bootJar -x test && cp build/libs/*.jar app.jar

FROM eclipse-temurin:21-jre AS runtime
WORKDIR /app
# 베이스 이미지가 갱신되기 전에 공개된 OS 보안 패치(예: glibc)를 빌드할 때 반영한다.
RUN apt-get update \
    && apt-get upgrade -y --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*
# 비root 사용자로 실행한다. 업로드 볼륨(/app/uploads)에 쓸 수 있도록 소유권을 맞춘다.
RUN groupadd --system --gid 1001 app \
    && useradd --system --uid 1001 --gid app --no-create-home app \
    && mkdir -p /app/uploads && chown app:app /app/uploads
COPY --from=build --chown=app:app /workspace/app.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
