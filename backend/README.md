# Django Backend for CyberSafe Portal

## Setup Instructions

### 1. Create Virtual Environment
```bash
python -m venv venv
```

### 2. Activate Virtual Environment
**Windows:**
```bash
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Run Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Create Superuser (Optional)
```bash
python manage.py createsuperuser
```

### 6. Run Development Server
```bash
python manage.py runserver 5000
```

The API will be available at `http://localhost:5000/api/`

## API Endpoints

### Authentication
- **POST** `/api/register` - Register new user
- **POST** `/api/login` - Login user

## Environment Variables

Configure the following in `.env` file:
- `SECRET_KEY` - Django secret key
- `DEBUG` - Debug mode (True/False)
- `ALLOWED_HOSTS` - Comma-separated allowed hosts
- `FRONTEND_URL` - Frontend URL for CORS

