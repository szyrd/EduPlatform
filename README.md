# EduPlatform - Educational Platform

A full-stack educational platform built with Django REST Framework and React, featuring activity management, course enrollment, assignment submission, and role-based access control.

## Features

### 👥 Role-Based System
- **Student**: Register for activities, enroll in courses, submit assignments, view feedback
- **Manager**: Create activities and courses, manage platform content
- **Curator**: Instruct courses, create assignments, review and grade submissions

### Core Functionality
- **User Authentication**: JWT-based secure authentication
- **Activity Management**: Create, browse, and register for activities
- **Course System**: Course creation, enrollment, and management
- **Assignment Workflow**: Create assignments, submit work, review and grade
- **Real-time Feedback**: Students receive scores and comments from curators

## Tech Stack

### Backend
- **Django 6.0.1** - Python web framework
- **Django REST Framework 3.16.1** - RESTful API
- **Django REST Framework SimpleJWT** - JWT authentication
- **SQLite3** - Database (development)
- **Django CORS Headers** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **Vite 7.3.1** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **Context API** - State management

### DevOps
- **Docker & Docker Compose** - Containerization
- **Hot Module Replacement (HMR)** - Fast development

## 📋 Prerequisites

- Docker Desktop installed and running
- Git

## Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd EduPlatform
```

### 2. Start with Docker
```bash
# Start all services
docker-compose up -d

# Or use the helper script
./docker-start.sh
```

### 3. Initialize Sample Data (First Time Only)
```bash
docker-compose exec backend python manage.py shell < backend/init_data.py
```

### 4. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **Django Admin**: http://localhost:8000/admin

## Test Accounts

| Role | Username | Password |
|------|----------|----------|
| Manager | `manager` | `manager123` |
| Curator | `curator` | `curator123` |
| Student | `student1` | `student1123` |
| Student | `student2` | `student2123` |
| Student | `student3` | `student3123` |

## Project Structure

```
EduPlatform/
├── backend/                    # Django backend
│   ├── backend/               # Project settings
│   │   ├── settings.py       # Django configuration
│   │   └── urls.py           # Main URL routing
│   ├── users/                # User management app
│   ├── activities/           # Activity management app
│   ├── courses/              # Course management app
│   ├── assignments/          # Assignment & submission app
│   ├── manage.py             # Django management script
│   ├── requirements.txt      # Python dependencies
│   └── Dockerfile            # Backend container config
│
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── api/              # API services & Axios config
│   │   ├── components/       # Reusable components
│   │   ├── context/          # React Context (Auth)
│   │   ├── pages/            # Page components
│   │   ├── App.jsx           # Main app component
│   │   └── main.jsx          # App entry point
│   ├── package.json          # Node dependencies
│   └── Dockerfile            # Frontend container config
│
├── docker-compose.yml         # Docker services configuration
├── docker-start.sh           # Start script
├── docker-stop.sh            # Stop script
└── README.md                 # This file
```

## User Workflows

### Manager Workflow
1. Login with manager credentials
2. Create activities (`Create Activity`)
3. Create courses for activities (`Create Course`)
4. Monitor platform activity

### Curator Workflow
1. Login with curator credentials
2. View assigned courses (`My Courses`)
3. Create assignments for courses
4. Review student submissions (`Pending Reviews`)
5. Approve/reject submissions with feedback

### Student Workflow
1. Login with student credentials
2. Browse and register for activities (`Activities`)
3. Enroll in courses (`Courses`)
4. View enrolled courses (`My Courses`)
5. Submit assignments for courses
6. Check submission status and feedback (`My Submissions`)

## 🔌 API Endpoints

### Authentication
- `POST /api/users/register/` - User registration
- `POST /api/users/login/` - User login
- `GET /api/users/profile/` - Get user profile
- `POST /api/users/token/refresh/` - Refresh JWT token

### Activities
- `GET /api/activities/` - List all activities
- `GET /api/activities/{id}/` - Activity details
- `POST /api/activities/create/` - Create activity (Manager)
- `POST /api/activities/register/` - Register for activity
- `GET /api/activities/my-activities/` - User's registered activities

### Courses
- `GET /api/courses/` - List all courses
- `GET /api/courses/{id}/` - Course details
- `POST /api/courses/create/` - Create course (Manager/Curator)
- `POST /api/courses/enroll/` - Enroll in course
- `GET /api/courses/my-courses/` - User's courses

### Assignments
- `GET /api/assignments/` - List assignments
- `GET /api/assignments/{id}/` - Assignment details
- `POST /api/assignments/create/` - Create assignment (Curator)
- `POST /api/assignments/submit/` - Submit assignment (Student)
- `GET /api/assignments/my-submissions/` - Student's submissions
- `GET /api/assignments/pending-submissions/` - Pending reviews (Curator)
- `PATCH /api/assignments/submissions/{id}/review/` - Review submission (Curator)

## Development

### Backend Development
```bash
# Enter backend container
docker-compose exec backend bash

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run tests
python manage.py test
```

### Frontend Development
```bash
# Enter frontend container
docker-compose exec frontend sh

# Install new dependencies
npm install <package-name>

# Build for production
npm run build
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

## Stopping the Application

```bash
# Stop all services
docker-compose down

# Or use the helper script
./docker-stop.sh

# Stop and remove volumes
docker-compose down -v
```

## Troubleshooting

### Issue: Port already in use
```bash
# Find and kill process using port 8000 or 5173
lsof -ti:8000 | xargs kill -9
lsof -ti:5173 | xargs kill -9
```

### Issue: Database errors
```bash
# Reset database
docker-compose down -v
docker-compose up -d
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py shell < backend/init_data.py
```

### Issue: Frontend blank page
1. Open browser console (F12)
2. Check for JavaScript errors
3. Verify token exists: `localStorage.getItem('accessToken')`
4. Try logout and login again

### Issue: Authentication errors
1. Verify backend is running: http://localhost:8000/admin
2. Check CORS settings in `backend/backend/settings.py`
3. Clear browser cache and localStorage

## Additional Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Docker Documentation](https://docs.docker.com/)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Author

Your Name - [Your GitHub Profile]

## Acknowledgments

- Built with Django and React
- Containerized with Docker
- Inspired by modern educational platforms

---

**Note**: This is a development setup. For production deployment, please:
- Use PostgreSQL instead of SQLite
- Set `DEBUG=False` in Django settings
- Configure proper CORS settings
- Use environment variables for secrets
- Set up SSL/HTTPS
- Configure production-grade web server (Nginx + Gunicorn)
