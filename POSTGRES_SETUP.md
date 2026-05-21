# PostgreSQL Local Setup Guide

## Configuration rapide - 3 étapes

### ✅ Étape 1 : Démarrer PostgreSQL

Double-cliquez sur `start-postgres.bat` ou exécutez :

```bash
docker run --name school-ai-postgres \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=admin123 \
  -e POSTGRES_DB=school_ai_db \
  -p 5432:5432 \
  -d postgres:latest
```

Attendez 5-10 secondes que le service soit prêt.

---

### ✅ Étape 2 : Initialiser la base de données

Double-cliquez sur `init-db.bat` ou exécutez :

```bash
docker exec school-ai-postgres psql -U admin -d school_ai_db -f /tmp/init.sql
```

---

### ✅ Étape 3 : Vérifier la connexion

Testez la connexion avec :

```bash
docker exec -it school-ai-postgres psql -U admin -d school_ai_db -c "\dt"
```

Vous devriez voir les tables créées.

---

## Configuration

Les variables d'environnement sont dans `.env.local` :

```
DATABASE_URL=postgresql://admin:admin123@localhost:5432/school_ai_db
DB_HOST=localhost
DB_PORT=5432
DB_USER=admin
DB_PASSWORD=admin123
DB_NAME=school_ai_db
```

---

## Commandes utiles

### Vérifier l'état du conteneur
```bash
docker ps | findstr school-ai-postgres
```

### Arrêter PostgreSQL
```bash
docker stop school-ai-postgres
```

### Redémarrer PostgreSQL
```bash
docker start school-ai-postgres
```

### Accéder à la shell PostgreSQL
```bash
docker exec -it school-ai-postgres psql -U admin -d school_ai_db
```

### Supprimer complètement le conteneur
```bash
docker stop school-ai-postgres
docker rm school-ai-postgres
```

---

## Connexion depuis votre application

- **Host:** `localhost`
- **Port:** `5432`
- **User:** `admin`
- **Password:** `admin123`
- **Database:** `school_ai_db`

Utilisez l'URL de connexion complète si votre framework le demande :
```
postgresql://admin:admin123@localhost:5432/school_ai_db
```

---

## Schéma de la base de données

Tables créées :
- ✅ `users` - Utilisateurs de l'application
- ✅ `courses` - Cours disponibles
- ✅ `enrollments` - Inscriptions des utilisateurs aux cours
- ✅ `assignments` - Devoirs/Travaux
- ✅ `submissions` - Soumissions des devoirs

Données de test incluses :
- Admin user
- Teacher user
- Student user
- 2 Sample courses

---

## Troubleshooting

### "Container already exists"
```bash
docker rm -f school-ai-postgres
```
Puis relancez `start-postgres.bat`

### "Port 5432 already in use"
Modifiez le port dans `start-postgres.bat` :
```bash
-p 5433:5432  # Utilisez le port 5433 au lieu de 5432
```

### PostgreSQL ne démarre pas
Vérifiez que Docker Desktop est en cours d'exécution.

---

**Configuration terminée ! 🎉**

Votre base de données PostgreSQL est maintenant prête pour le développement local.
