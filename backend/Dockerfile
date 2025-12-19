# --- Étape 1 : Construction (Build) ---
# On utilise une image avec Maven intégré pour compiler le projet
FROM maven:3.9-eclipse-temurin-17 AS builder

WORKDIR /app

# Copie des fichiers de dépendances et du code source
COPY pom.xml .
COPY src ./src

# Compilation du projet (création du .jar)
RUN mvn clean package -DskipTests

# --- Étape 2 : Exécution (Run) ---
# On utilise "eclipse-temurin" qui est l'image Java officielle recommandée maintenant
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# On récupère uniquement le fichier .jar créé à l'étape 1
COPY --from=builder /app/target/*.jar app.jar

# On expose le port
EXPOSE 8080

# Commande de démarrage
ENTRYPOINT ["java", "-jar", "app.jar"]