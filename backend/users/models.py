from django.db import models
from django.contrib.auth.models import AbstractUser
import logging

logger = logging.getLogger(__name__)


class User(AbstractUser):
    """
    Custom user model with role-based system.
    Roles: Student, Manager, Curator
    """
    ROLE_STUDENT = 'student'
    ROLE_MANAGER = 'manager'
    ROLE_CURATOR = 'curator'
    
    ROLE_CHOICES = [
        (ROLE_STUDENT, 'Student'),
        (ROLE_MANAGER, 'Manager'),
        (ROLE_CURATOR, 'Curator'),
    ]
    
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default=ROLE_STUDENT,
        db_index=True
    )
    
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
    
    def is_student(self):
        """Check if user is a student"""
        return self.role == self.ROLE_STUDENT
    
    def is_manager(self):
        """Check if user is a manager"""
        return self.role == self.ROLE_MANAGER
    
    def is_curator(self):
        """Check if user is a curator"""
        return self.role == self.ROLE_CURATOR
    
    def save(self, *args, **kwargs):
        logger.info(f"Saving user: {self.username} with role: {self.role}")
        super().save(*args, **kwargs)
