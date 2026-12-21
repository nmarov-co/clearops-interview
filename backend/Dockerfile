# Build stage: JDK 17 with the Gradle wrapper. Dependencies are resolved in their own layer for caching.
FROM bellsoft/liberica-openjdk-debian:17 AS build
WORKDIR /workspace
COPY gradlew settings.gradle build.gradle gradle.lockfile ./
COPY gradle gradle
RUN ./gradlew --no-daemon --quiet dependencies --configuration runtimeClasspath > /dev/null
COPY config config
COPY src src
RUN ./gradlew --no-daemon --quiet bootJar

# Runtime stage: JRE 17 on Alpine, running as a non-root user.
FROM bellsoft/liberica-openjre-alpine:17
RUN addgroup -S app && adduser -S -G app app
WORKDIR /app
COPY --from=build /workspace/build/libs/*.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-XX:TieredStopAtLevel=1", "-jar", "/app/app.jar"]
