# Setup Instructions for Django Backend

## Important: Create .env Files

### 1. Backend .env File
Create a file named `.env` in the `backend` folder with the following content:

```env
SECRET_KEY=django-insecure-your-secret-key-change-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
FRONTEND_URL=http://localhost:3000
```

### 2. Frontend .env File
Create a file named `.env` in the `client` folder with the following content:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## Backend Setup Steps

### Step 1: Navigate to Backend Folder
```bash
cd backend
```

### Step 2: Create Virtual Environment
```bash
python -m venv venv
```

### Step 3: Activate Virtual Environment

**Windows (PowerShell):**
```bash
venv\Scripts\activate
```

**Windows (CMD):**
```bash
venv\Scripts\activate.bat
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

### Step 4: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 5: Create Database Tables
```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 6: Create Admin User (Optional)
```bash
python manage.py createsuperuser
```
Follow the prompts to create an admin account.

### Step 7: Run the Django Server
```bash
python manage.py runserver 5000
```

The backend API will be available at: `http://localhost:5000/api/`

## Frontend Setup

### Step 1: Navigate to Client Folder
```bash
cd client
```

### Step 2: Install Dependencies (if not done already)
```bash
npm install
```

### Step 3: Start React Development Server
```bash
npm start
```

The frontend will be available at: `http://localhost:3000/`

## Testing the APIs

### Register API
**Endpoint:** `POST http://localhost:5000/api/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "password123",
  "emailNotifications": true,
  "smsNotifications": false
}
```

### Login API
**Endpoint:** `POST http://localhost:5000/api/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "your-auth-token-here",
  "user": {
    "user_id": 1,
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

## Project Structure

```
backend/
├── backend/              # Django project settings
│   ├── __init__.py
│   ├── settings.py      # Main settings file
│   ├── urls.py          # Main URL configuration
│   ├── wsgi.py
│   └── asgi.py
├── api/                  # Main API app
│   ├── __init__.py
│   ├── models.py        # User model
│   ├── views.py         # Login & Register views
│   ├── serializers.py   # Data serializers
│   ├── urls.py          # API routes
│   ├── admin.py         # Admin configuration
│   ├── apps.py
│   └── authentication.py # Custom email auth backend
├── manage.py            # Django management script
├── requirements.txt     # Python dependencies
├── .env.example         # Example environment variables
├── .gitignore
└── README.md
```

## Troubleshooting

### Port Already in Use
If port 5000 is already in use, you can run Django on a different port:
```bash
python manage.py runserver 8000
```

Then update the frontend `.env` file:
```env
REACT_APP_API_URL=http://localhost:8000/api
```

### CORS Issues
Make sure `django-cors-headers` is installed and configured in `settings.py`. The current configuration allows requests from `http://localhost:3000`.

### Database Errors
If you encounter database errors, try:
```bash
python manage.py makemigrations --empty api
python manage.py makemigrations
python manage.py migrate
```

### Virtual Environment Not Activating
Make sure you're using the correct activation command for your operating system and shell.

## Next Steps

1. Test the login and register functionality from the React frontend
2. Implement additional API endpoints as needed
3. Configure production settings before deployment
4. Set up a proper database (PostgreSQL/MySQL) for production

