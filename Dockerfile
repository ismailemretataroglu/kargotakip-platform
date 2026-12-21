# 1) Uygulamayı derle
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q package -DskipTests

# 2) Sadece çalıştırmak için gereken küçük imaj
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --create-home kargotakip
COPY --from=build /app/target/*.jar app.jar
USER kargotakip
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
