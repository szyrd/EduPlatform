#!/usr/bin/env python
"""
Initialize test data for EduPlatform
Run: python manage.py shell < init_data.py
"""
import os
import django
from datetime import datetime, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from users.models import User
from activities.models import Activity, ActivityRegistration
from courses.models import Course, CourseEnrollment
from assignments.models import Assignment, Submission

print("Initializing test data...")

# Create users
print("\n1. Creating users...")

# Create manager
manager, created = User.objects.get_or_create(
    username='manager',
    defaults={
        'email': 'manager@edu.com',
        'role': User.ROLE_MANAGER,
        'first_name': 'Manager',
        'last_name': 'Admin'
    }
)
if created:
    manager.set_password('manager123')
    manager.save()
    print("✓ Manager created: manager / manager123")
else:
    print("✓ Manager already exists")

# Create curator
curator, created = User.objects.get_or_create(
    username='curator',
    defaults={
        'email': 'curator@edu.com',
        'role': User.ROLE_CURATOR,
        'first_name': 'Curator',
        'last_name': 'Teacher'
    }
)
if created:
    curator.set_password('curator123')
    curator.save()
    print("✓ Curator created: curator / curator123")
else:
    print("✓ Curator already exists")

# Create students
students = []
for i in range(1, 4):
    student, created = User.objects.get_or_create(
        username=f'student{i}',
        defaults={
            'email': f'student{i}@edu.com',
            'role': User.ROLE_STUDENT,
            'first_name': f'Student',
            'last_name': f'{i}'
        }
    )
    if created:
        student.set_password(f'student{i}123')
        student.save()
        print(f"✓ Student{i} created: student{i} / student{i}123")
    else:
        print(f"✓ Student{i} already exists")
    students.append(student)

# Create activities
print("\n2. Creating activities...")

now = datetime.now()

activity1, created = Activity.objects.get_or_create(
    title='Python Programming Bootcamp',
    defaults={
        'description': 'Learn Python from basics to advanced topics',
        'start_date': now,
        'end_date': now + timedelta(days=60),
        'max_participants': 50,
        'is_active': True,
        'created_by': manager
    }
)
if created:
    print("✓ Activity 1 created: Python Programming Bootcamp")
else:
    print("✓ Activity 1 already exists")

activity2, created = Activity.objects.get_or_create(
    title='Web Development Course',
    defaults={
        'description': 'Full stack web development with React and Django',
        'start_date': now,
        'end_date': now + timedelta(days=90),
        'max_participants': 30,
        'is_active': True,
        'created_by': manager
    }
)
if created:
    print("✓ Activity 2 created: Web Development Course")
else:
    print("✓ Activity 2 already exists")

# Register students for activities
print("\n3. Registering students for activities...")

for student in students:
    reg1, created = ActivityRegistration.objects.get_or_create(
        user=student,
        activity=activity1,
        defaults={'status': ActivityRegistration.STATUS_APPROVED}
    )
    if created:
        print(f"✓ {student.username} registered for {activity1.title}")

# Create courses
print("\n4. Creating courses...")

course1, created = Course.objects.get_or_create(
    title='Python Basics',
    activity=activity1,
    defaults={
        'description': 'Introduction to Python programming',
        'instructor': curator,
        'start_date': now,
        'end_date': now + timedelta(days=30),
        'is_active': True
    }
)
if created:
    print("✓ Course 1 created: Python Basics")
    # Enroll students
    for student in students:
        course1.students.add(student)
        CourseEnrollment.objects.get_or_create(
            student=student,
            course=course1,
            defaults={'progress': 0}
        )
else:
    print("✓ Course 1 already exists")

course2, created = Course.objects.get_or_create(
    title='Advanced Python',
    activity=activity1,
    defaults={
        'description': 'Advanced Python concepts and best practices',
        'instructor': curator,
        'start_date': now + timedelta(days=30),
        'end_date': now + timedelta(days=60),
        'is_active': True
    }
)
if created:
    print("✓ Course 2 created: Advanced Python")
else:
    print("✓ Course 2 already exists")

# Create assignments
print("\n5. Creating assignments...")

assignment1, created = Assignment.objects.get_or_create(
    title='Hello World Program',
    course=course1,
    defaults={
        'description': 'Write your first Python program that prints Hello World',
        'due_date': now + timedelta(days=7),
        'max_score': 100,
        'is_active': True
    }
)
if created:
    print("✓ Assignment 1 created: Hello World Program")
else:
    print("✓ Assignment 1 already exists")

assignment2, created = Assignment.objects.get_or_create(
    title='Calculator Program',
    course=course1,
    defaults={
        'description': 'Create a simple calculator with basic operations',
        'due_date': now + timedelta(days=14),
        'max_score': 100,
        'is_active': True
    }
)
if created:
    print("✓ Assignment 2 created: Calculator Program")
else:
    print("✓ Assignment 2 already exists")

# Create some submissions
print("\n6. Creating sample submissions...")

submission1, created = Submission.objects.get_or_create(
    assignment=assignment1,
    student=students[0],
    defaults={
        'content': 'print("Hello World!")',
        'status': Submission.STATUS_PENDING
    }
)
if created:
    print(f"✓ Submission created: {students[0].username} - {assignment1.title}")
else:
    print(f"✓ Submission already exists")

print("\n" + "="*50)
print("Test data initialization complete!")
print("="*50)
print("\nTest Accounts:")
print("-" * 50)
print("Manager:  username: manager  | password: manager123")
print("Curator:  username: curator  | password: curator123")
print("Student1: username: student1 | password: student1123")
print("Student2: username: student2 | password: student2123")
print("Student3: username: student3 | password: student3123")
print("-" * 50)
print("\nYou can now login with these accounts!")
print("Frontend: http://localhost:5173")
print("Backend:  http://localhost:8000/admin")
print("="*50)
