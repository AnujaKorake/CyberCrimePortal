# Run This Command to Create Database Tables

## Step 1: Navigate to backend folder
```powershell
cd backend
```

## Step 2: Apply migrations
```powershell
python manage.py migrate
```

## Step 3: Verify tables were created
After running migrate, refresh your Django admin page and you should see:
- **Incidents** table (in the API section)
- **Evidence files** table (in the API section)

## Expected Output:
```
Operations to perform:
  Apply all migrations: admin, api, auth, authtoken, contenttypes, sessions
Running migrations:
  Applying api.0002_incident_evidencefile_and_more... OK
```

## If you get an error:
1. Make sure your virtual environment is activated
2. Make sure you're in the backend directory
3. Make sure the Django server is stopped before running migrations

## After migrations are successful:
- Restart the Django server: `python manage.py runserver`
- Refresh the admin page - you should see "Incidents" and "Evidence files"

