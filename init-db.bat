@echo off
REM Script pour initialiser la base de données PostgreSQL

echo.
echo ========================================
echo Initialisation de PostgreSQL
echo ========================================
echo.

REM Attendre que PostgreSQL soit pret
echo En attente de PostgreSQL...
timeout /t 10 /nobreak

REM Copier le script SQL dans le conteneur et l'executer
echo Execution du script d'initialisation...
docker exec school-ai-postgres psql -U admin -d school_ai_db -f /docker-entrypoint-initdb.d/init.sql

if errorlevel 1 (
  echo Execution directe du script...
  docker cp database\init.sql school-ai-postgres:/tmp/init.sql
  docker exec school-ai-postgres psql -U admin -d school_ai_db -f /tmp/init.sql
)

echo.
echo ========================================
echo Base de donnees initialisee avec succes!
echo ========================================
echo.
echo Connexion a la base:
echo   Host: localhost
echo   Port: 5432
echo   User: admin
echo   Password: admin123
echo   Database: school_ai_db
echo.
echo Commande de test:
echo   docker exec -it school-ai-postgres psql -U admin -d school_ai_db -c "\dt"
echo.
pause
