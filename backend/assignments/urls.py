from django.urls import path
from .views import (
    AssignmentListView,
    AssignmentDetailView,
    AssignmentCreateView,
    SubmissionCreateView,
    SubmissionUpdateView,
    MySubmissionsView,
    SubmissionDetailView,
    PendingSubmissionsView,
    SubmissionReviewView
)

urlpatterns = [
    # Assignments
    path('', AssignmentListView.as_view(), name='assignment-list'),
    path('<int:pk>/', AssignmentDetailView.as_view(), name='assignment-detail'),
    path('create/', AssignmentCreateView.as_view(), name='assignment-create'),
    
    # Submissions
    path('submit/', SubmissionCreateView.as_view(), name='submission-create'),
    path('my-submissions/', MySubmissionsView.as_view(), name='my-submissions'),
    path('submissions/<int:pk>/', SubmissionDetailView.as_view(), name='submission-detail'),
    path('submissions/<int:pk>/update/', SubmissionUpdateView.as_view(), name='submission-update'),
    
    # Review (curators only)
    path('pending-submissions/', PendingSubmissionsView.as_view(), name='pending-submissions'),
    path('submissions/<int:pk>/review/', SubmissionReviewView.as_view(), name='submission-review'),
]
