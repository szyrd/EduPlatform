from django.contrib import admin
from .models import Course, CourseEnrollment


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    """Admin configuration for Course model"""
    list_display = ['title', 'activity', 'instructor', 'start_date', 'end_date', 'is_active', 'created_at']
    list_filter = ['is_active', 'start_date', 'created_at']
    search_fields = ['title', 'description', 'activity__title', 'instructor__username']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    filter_horizontal = ['students']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('activity', 'title', 'description', 'instructor')
        }),
        ('Schedule', {
            'fields': ('start_date', 'end_date')
        }),
        ('Students', {
            'fields': ('students',)
        }),
        ('Settings', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(CourseEnrollment)
class CourseEnrollmentAdmin(admin.ModelAdmin):
    """Admin configuration for CourseEnrollment model"""
    list_display = ['student', 'course', 'progress', 'enrolled_at']
    list_filter = ['enrolled_at', 'progress']
    search_fields = ['student__username', 'course__title']
    ordering = ['-enrolled_at']
    readonly_fields = ['enrolled_at']
    
    fieldsets = (
        ('Enrollment Info', {
            'fields': ('student', 'course', 'progress')
        }),
        ('Timestamp', {
            'fields': ('enrolled_at',),
            'classes': ('collapse',)
        }),
    )
