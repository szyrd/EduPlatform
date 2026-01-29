from django.urls import path
from .views import (
    ActivityListView,
    ActivityDetailView,
    ActivityCreateView,
    ActivityRegistrationView,
    MyActivityRegistrationsView,
    MyActivitiesView
)

urlpatterns = [
    path('', ActivityListView.as_view(), name='activity-list'),
    path('<int:pk>/', ActivityDetailView.as_view(), name='activity-detail'),
    path('create/', ActivityCreateView.as_view(), name='activity-create'),
    path('register/', ActivityRegistrationView.as_view(), name='activity-register'),
    path('my-registrations/', MyActivityRegistrationsView.as_view(), name='my-registrations'),
    path('my-activities/', MyActivitiesView.as_view(), name='my-activities'),
]
