@echo off
echo Demarrage de PostgreSQL avec Docker...
docker run --name school-ai-postgres ^
  -e POSTGRES_USER=admin ^
  -e POSTGRES_PASSWORD=admin123 ^
  -e POSTGRES_DB=school_ai_db ^
  -p 5432:5432 ^
  -d postgres:latest

if errorlevel 1 (
  echo Erreur lors du demarrage. Verification si le conteneur existe deja...
  docker start school-ai-postgres
) else (
  echo PostgreSQL en cours de demarrage...
  echo Attendez quelques secondes pour que le service soit pret...
  timeout /t 5 /nobreak
)

echo.
echo Configuration PostgreSQL:
echo - Host: localhost
echo - Port: 5432
echo - User: admin
echo - Password: admin123
echo - Database: school_ai_db
echo.
pause
