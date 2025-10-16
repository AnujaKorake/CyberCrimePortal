from django.urls import path
from .views import (
    RegisterView, LoginView,
    IncidentCreateView, IncidentListView, IncidentDetailView,
    AIChatbotView,
    GameProgressView, GameScoreSubmitView, GameScoreHistoryView,
    LeaderboardView, AchievementsView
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
    
    # Gamified Learning endpoints
    path('games/progress', GameProgressView.as_view(), name='game-progress-all'),  # GET all progress
    path('games/progress/<str:game_type>', GameProgressView.as_view(), name='game-progress'),  # GET specific game progress
    path('games/score/submit', GameScoreSubmitView.as_view(), name='game-score-submit'),  # POST to submit score
    path('games/scores', GameScoreHistoryView.as_view(), name='game-scores-all'),  # GET all scores
    path('games/scores/<str:game_type>', GameScoreHistoryView.as_view(), name='game-scores'),  # GET game scores
    path('games/leaderboard', LeaderboardView.as_view(), name='leaderboard-all'),  # GET all leaderboards
    path('games/leaderboard/<str:game_type>', LeaderboardView.as_view(), name='leaderboard'),  # GET specific leaderboard
    path('games/achievements', AchievementsView.as_view(), name='achievements-all'),  # GET all achievements
    path('games/achievements/<str:game_type>', AchievementsView.as_view(), name='achievements'),  # GET game achievements
]

