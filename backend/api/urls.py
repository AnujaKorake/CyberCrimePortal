from django.urls import path
from .views import (
    RegisterView, LoginView,
    IncidentCreateView, IncidentListView, IncidentDetailView,
    AIChatbotView
)

urlpatterns = [
    # Authentication endpoints
    path('register', RegisterView.as_view(), name='register'),
    path('login', LoginView.as_view(), name='login'),
    
    # Incident/Report endpoints
    path('reports', IncidentCreateView.as_view(), name='incident-create'),  # POST to create
    path('reports/user/<int:user_id>', IncidentListView.as_view(), name='user-reports'),  # GET user's reports (for Track page)
    path('incidents/my-reports', IncidentListView.as_view(), name='incident-list'),  # GET user's reports (for Dashboard)
    path('incidents/report', IncidentCreateView.as_view(), name='incident-report'),  # Alternative endpoint
    path('incidents/<int:incident_id>', IncidentDetailView.as_view(), name='incident-detail'),  # GET/PUT specific incident
    path('incidents/case/<str:case_id>', IncidentDetailView.as_view(), name='incident-by-case'),  # GET by case_id
    
    # AI Chatbot endpoint
    path('ai/chat', AIChatbotView.as_view(), name='ai-chatbot'),  # POST to chat with AI
]

