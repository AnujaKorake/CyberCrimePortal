from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.contrib.auth import authenticate
from django.db.models import Q, F, Sum
from .models import User, Incident, EvidenceFile, GameProgress, GameScore, Achievement, Leaderboard
from .serializers import (
    RegisterSerializer, LoginSerializer, UserSerializer,
    IncidentSerializer, IncidentCreateSerializer,
    GameProgressSerializer, GameScoreSerializer, GameScoreCreateSerializer,
    AchievementSerializer, LeaderboardSerializer
)


class RegisterView(APIView):
    """API view for user registration"""
    
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        
        if serializer.is_valid():
            # Check if user already exists
            if User.objects.filter(email=serializer.validated_data['email']).exists():
                return Response(
                    {'error': 'User with this email already exists'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Create user
            user = serializer.save()
            
            # Create authentication token for the user
            token, created = Token.objects.get_or_create(user=user)
            
            # Prepare user data
            user_data = {
                'user_id': user.user_id,
                'id': user.user_id,
                'name': user.name,
                'email': user.email
            }
            
            # Return user data WITH token
            return Response(
                {
                    'token': token.key,
                    'user': user_data
                },
                status=status.HTTP_201_CREATED
            )
        
        return Response(
            {'error': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )


class LoginView(APIView):
    """API view for user login"""
    
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        
        if serializer.is_valid():
            email = serializer.validated_data['email']
            password = serializer.validated_data['password']
            
            # Authenticate user
            user = authenticate(request, email=email, password=password)
            
            if user is not None:
                # Get or create token
                token, created = Token.objects.get_or_create(user=user)
                
                # Prepare user data
                user_data = {
                    'user_id': user.user_id,
                    'id': user.user_id,
                    'name': user.name,
                    'email': user.email
                }
                
                return Response(
                    {
                        'token': token.key,
                        'user': user_data
                    },
                    status=status.HTTP_200_OK
                )
            else:
                return Response(
                    {'error': 'Invalid email or password'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
        
        return Response(
            {'error': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )


class IncidentCreateView(APIView):
    """API view for creating incident reports"""
    
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    
    def post(self, request):
        """Create a new incident report (with base64 image support)"""
        try:
            # Get data from JSON request
            data = request.data
            
            # Log incoming data for debugging
            evidence_files = data.get('evidence_files', [])
            print(f"Received report with {len(evidence_files)} base64 image(s)")
            print(f"Report data: title={data.get('title')}, type={data.get('type')}, priority={data.get('priority')}")
            
            # Create serializer
            serializer = IncidentCreateSerializer(data=data)
            
            if serializer.is_valid():
                # Save incident with user (serializer handles base64 conversion)
                incident = serializer.save(user=request.user)
                
                # Return success response with incident details
                response_serializer = IncidentSerializer(incident)
                return Response({
                    'message': 'Incident reported successfully',
                    'case_id': incident.case_id,
                    'caseId': incident.case_id,  # For frontend compatibility
                    'incident': response_serializer.data
                }, status=status.HTTP_201_CREATED)
            
            print(f"Validation errors: {serializer.errors}")
            return Response({
                'error': 'Invalid data provided',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
        except Exception as e:
            print(f"Exception creating incident: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response({
                'error': f'Failed to create incident report: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class IncidentListView(APIView):
    """API view for listing user's incident reports"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request, user_id=None):
        """Get all incidents for the authenticated user or specified user"""
        try:
            # If user_id is provided, verify it matches the authenticated user
            if user_id:
                if request.user.user_id != user_id:
                    return Response({
                        'error': 'Unauthorized access to other user\'s reports'
                    }, status=status.HTTP_403_FORBIDDEN)
            
            # Get user's incidents
            incidents = Incident.objects.filter(user=request.user).order_by('-created_at')
            
            # Filter by status if provided
            status_filter = request.query_params.get('status')
            if status_filter:
                incidents = incidents.filter(status=status_filter)
            
            # Filter by type if provided
            type_filter = request.query_params.get('type')
            if type_filter:
                incidents = incidents.filter(type=type_filter)
            
            # Filter by priority if provided
            priority_filter = request.query_params.get('priority')
            if priority_filter:
                incidents = incidents.filter(priority=priority_filter)
            
            # Serialize and return
            serializer = IncidentSerializer(incidents, many=True)
            
            # Format response based on URL pattern
            # Track page expects: { success: true, reports: [...] }
            # Dashboard expects: { incidents: [...], reports: [...], count: N }
            
            if user_id:
                # Track page format
                return Response({
                    'success': True,
                    'reports': [{
                        'report_id': inc['incident_id'],
                        'case_id': inc['case_id'],
                        'title': inc['title'],
                        'description': inc['description'],
                        'type': inc['type'],
                        'priority': inc['priority'],
                        'status': inc['status'],
                        'incident_date': inc['incident_date'],
                        'created_at': inc['created_at'],
                        'updated_at': inc['updated_at'],
                        'user_name': inc.get('user_name'),
                        'user_email': inc.get('user_email'),
                    } for inc in serializer.data],
                    'count': incidents.count()
                }, status=status.HTTP_200_OK)
            else:
                # Dashboard format
                return Response({
                    'incidents': serializer.data,
                    'reports': serializer.data,  # Alias for compatibility
                    'count': incidents.count()
                }, status=status.HTTP_200_OK)
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({
                'success': False,
                'error': f'Failed to fetch incidents: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class IncidentDetailView(APIView):
    """API view for getting incident details"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request, incident_id=None, case_id=None):
        """Get details of a specific incident"""
        try:
            # Get incident by ID or case_id
            if incident_id:
                incident = Incident.objects.get(incident_id=incident_id, user=request.user)
            elif case_id:
                incident = Incident.objects.get(case_id=case_id, user=request.user)
            else:
                return Response({
                    'error': 'No incident identifier provided'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Serialize and return
            serializer = IncidentSerializer(incident)
            return Response({
                'incident': serializer.data
            }, status=status.HTTP_200_OK)
            
        except Incident.DoesNotExist:
            return Response({
                'error': 'Incident not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'error': f'Failed to fetch incident: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def put(self, request, incident_id=None, case_id=None):
        """Update an incident report"""
        try:
            # Get incident
            if incident_id:
                incident = Incident.objects.get(incident_id=incident_id, user=request.user)
            elif case_id:
                incident = Incident.objects.get(case_id=case_id, user=request.user)
            else:
                return Response({
                    'error': 'No incident identifier provided'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Update incident
            serializer = IncidentSerializer(incident, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response({
                    'message': 'Incident updated successfully',
                    'incident': serializer.data
                }, status=status.HTTP_200_OK)
            
            return Response({
                'error': 'Invalid data provided',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
        except Incident.DoesNotExist:
            return Response({
                'error': 'Incident not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'error': f'Failed to update incident: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class AIChatbotView(APIView):
    """API view for AI-powered chatbot using Google Gemini"""
    
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Process chatbot messages with Google Gemini AI"""
        try:
            import google.generativeai as genai
            from django.conf import settings
            
            # Get the API key from settings
            api_key = settings.GEMINI_API_KEY
            if not api_key:
                return Response({
                    'reply': "I'm currently unavailable. Please contact the administrator to configure the AI service.",
                    'error': 'API key not configured'
                }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
            # Configure Gemini
            genai.configure(api_key=api_key)
            
            # Get user message and conversation history
            user_message = request.data.get('message', '')
            conversation_history = request.data.get('conversationHistory', [])
            user_id = request.data.get('userId')
            
            if not user_message:
                return Response({
                    'error': 'Message is required'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            print(f"🤖 AI Chatbot request from user {user_id}: {user_message}")
            
            # Create the model
            model = genai.GenerativeModel('gemini-1.5-flash')
            
            # Build context for the AI
            system_context = """You are a helpful AI Cyber Assistant for a cybercrime reporting platform called CyberSafe Portal. 
            Your role is to:
            1. Answer questions about cybersecurity and cybercrime
            2. Explain different types of cybercrimes (phishing, malware, identity theft, ransomware, etc.)
            3. Provide information about Indian Penal Code (IPC) sections and IT Act sections related to cybercrimes
            4. Give cybersecurity safety tips and best practices
            5. Help users understand how to protect themselves online
            6. Be friendly, professional, and concise

            Key IPC Sections for Cybercrimes:
            - IPC Section 354C: Voyeurism
            - IPC Section 354D: Stalking (including cyber stalking)
            - IPC Section 383: Extortion
            - IPC Section 415: Cheating
            - IPC Section 463-470: Forgery
            - IPC Section 499-500: Defamation
            - IPC Section 503: Criminal intimidation
            
            Key IT Act Sections:
            - Section 43: Penalty for damage to computer system
            - Section 66: Computer related offenses
            - Section 66A: Sending offensive messages (struck down but awareness important)
            - Section 66B: Dishonestly receiving stolen computer resource
            - Section 66C: Identity theft
            - Section 66D: Cheating by personation using computer
            - Section 66E: Violation of privacy
            - Section 66F: Cyber terrorism
            - Section 67: Publishing obscene material
            - Section 67A: Publishing sexually explicit material
            - Section 67B: Child pornography

            Always provide accurate, helpful information. If you don't know something, admit it rather than making up information.
            Keep responses concise (2-3 paragraphs maximum) unless the user asks for detailed information."""
            
            # Build the prompt with conversation history
            full_prompt = f"{system_context}\n\n"
            
            # Add recent conversation history for context (last 5 exchanges)
            if conversation_history:
                full_prompt += "Recent conversation:\n"
                for msg in conversation_history[-10:]:  # Last 5 exchanges (10 messages)
                    role = "User" if msg.get('role') == 'user' else "Assistant"
                    full_prompt += f"{role}: {msg.get('content')}\n"
            
            full_prompt += f"\nUser: {user_message}\nAssistant:"
            
            # Generate response
            response = model.generate_content(full_prompt)
            
            if not response or not response.text:
                return Response({
                    'reply': "I'm sorry, I couldn't generate a response. Please try rephrasing your question.",
                    'error': 'Empty response from AI'
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
            ai_reply = response.text.strip()
            
            print(f"✅ AI Response generated: {ai_reply[:100]}...")
            
            return Response({
                'reply': ai_reply,
                'success': True
            }, status=status.HTTP_200_OK)
            
        except ImportError:
            print("❌ Error: google-generativeai package not installed")
            return Response({
                'reply': "I'm currently unavailable due to a configuration issue. Please install the required AI package.",
                'error': 'AI package not installed. Run: pip install google-generativeai'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
        except Exception as e:
            print(f"❌ Error in AI Chatbot: {str(e)}")
            import traceback
            traceback.print_exc()
            
            return Response({
                'reply': "I apologize, but I encountered an error. Please try again or contact support if the issue persists.",
                'error': f'Chatbot error: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# Gamified Learning API Views

class GameProgressView(APIView):
    """API view for getting and updating game progress"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request, game_type=None):
        """Get user's game progress"""
        try:
            if game_type:
                # Get progress for specific game
                progress, created = GameProgress.objects.get_or_create(
                    user=request.user,
                    game_type=game_type
                )
                serializer = GameProgressSerializer(progress)
                return Response(serializer.data, status=status.HTTP_200_OK)
            else:
                # Get all game progress
                progress = GameProgress.objects.filter(user=request.user)
                serializer = GameProgressSerializer(progress, many=True)
                return Response(serializer.data, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response({
                'error': f'Failed to fetch game progress: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class GameScoreSubmitView(APIView):
    """API view for submitting game scores"""
    
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Submit a new game score"""
        try:
            serializer = GameScoreCreateSerializer(data=request.data)
            
            if serializer.is_valid():
                # Save the score
                game_score = serializer.save(user=request.user)
                
                # Update game progress
                game_type = serializer.validated_data['game_type']
                progress, created = GameProgress.objects.get_or_create(
                    user=request.user,
                    game_type=game_type
                )
                
                # Update stats
                progress.total_score += game_score.score
                progress.games_played += 1
                
                if game_score.score > progress.high_score:
                    progress.high_score = game_score.score
                
                # Determine if game was "won" (accuracy > 70%)
                if game_score.accuracy >= 70:
                    progress.games_won += 1
                
                # Add experience points
                progress.experience_points += game_score.score
                
                # Level up logic (every 1000 XP)
                new_level = (progress.experience_points // 1000) + 1
                if new_level > progress.level:
                    progress.level = new_level
                
                progress.save()
                
                # Update leaderboard
                self._update_leaderboard(request.user, game_type, progress.total_score)
                
                # Check for new achievements
                new_achievements = self._check_achievements(request.user, game_type, progress, game_score)
                
                # Return response with updated progress and achievements
                progress_serializer = GameProgressSerializer(progress)
                score_serializer = GameScoreSerializer(game_score)
                
                return Response({
                    'message': 'Score submitted successfully',
                    'score': score_serializer.data,
                    'progress': progress_serializer.data,
                    'new_achievements': new_achievements,
                    'level_up': new_level > progress.level
                }, status=status.HTTP_201_CREATED)
            
            return Response({
                'error': 'Invalid data',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({
                'error': f'Failed to submit score: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def _update_leaderboard(self, user, game_type, total_score):
        """Update leaderboard entry"""
        leaderboard, created = Leaderboard.objects.get_or_create(
            user=user,
            game_type=game_type
        )
        leaderboard.total_score = total_score
        leaderboard.save()
        
        # Update ranks
        leaderboard_entries = Leaderboard.objects.filter(game_type=game_type).order_by('-total_score')
        for index, entry in enumerate(leaderboard_entries, start=1):
            entry.rank = index
            entry.save(update_fields=['rank'])
    
    def _check_achievements(self, user, game_type, progress, game_score):
        """Check and award new achievements"""
        new_achievements = []
        
        # Define achievement criteria
        achievements_criteria = [
            # First game
            {
                'condition': progress.games_played == 1,
                'badge_name': 'First Steps',
                'badge_type': 'bronze',
                'description': 'Completed your first game!',
                'icon': 'play-circle'
            },
            # Score milestones
            {
                'condition': progress.total_score >= 1000,
                'badge_name': 'Rising Star',
                'badge_type': 'silver',
                'description': 'Earned 1000 total points!',
                'icon': 'star'
            },
            {
                'condition': progress.total_score >= 5000,
                'badge_name': 'Cyber Expert',
                'badge_type': 'gold',
                'description': 'Earned 5000 total points!',
                'icon': 'award'
            },
            # Perfect score
            {
                'condition': game_score.accuracy == 100,
                'badge_name': 'Perfect Score',
                'badge_type': 'gold',
                'description': 'Achieved 100% accuracy!',
                'icon': 'check-circle'
            },
            # Win streak
            {
                'condition': progress.games_won >= 5,
                'badge_name': 'Consistent Winner',
                'badge_type': 'silver',
                'description': 'Won 5 games!',
                'icon': 'trophy'
            },
            {
                'condition': progress.games_won >= 10,
                'badge_name': 'Champion',
                'badge_type': 'gold',
                'description': 'Won 10 games!',
                'icon': 'shield-check'
            },
            # Level milestones
            {
                'condition': progress.level >= 5,
                'badge_name': 'Level 5',
                'badge_type': 'silver',
                'description': 'Reached level 5!',
                'icon': 'arrow-up-circle'
            },
            {
                'condition': progress.level >= 10,
                'badge_name': 'Level 10 Master',
                'badge_type': 'gold',
                'description': 'Reached level 10!',
                'icon': 'gem'
            },
        ]
        
        # Check each achievement
        for criteria in achievements_criteria:
            if criteria['condition']:
                # Try to create achievement (will fail silently if already exists)
                achievement, created = Achievement.objects.get_or_create(
                    user=user,
                    badge_name=criteria['badge_name'],
                    game_type=game_type,
                    defaults={
                        'badge_type': criteria['badge_type'],
                        'description': criteria['description'],
                        'icon': criteria['icon']
                    }
                )
                
                if created:
                    # Add to user's badges_earned list
                    if criteria['badge_name'] not in progress.badges_earned:
                        progress.badges_earned.append(criteria['badge_name'])
                        progress.save(update_fields=['badges_earned'])
                    
                    # Add to response
                    serializer = AchievementSerializer(achievement)
                    new_achievements.append(serializer.data)
        
        return new_achievements


class GameScoreHistoryView(APIView):
    """API view for getting game score history"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request, game_type=None):
        """Get user's game score history"""
        try:
            if game_type:
                scores = GameScore.objects.filter(user=request.user, game_type=game_type)
            else:
                scores = GameScore.objects.filter(user=request.user)
            
            # Apply filters
            limit = request.query_params.get('limit')
            if limit:
                scores = scores[:int(limit)]
            
            serializer = GameScoreSerializer(scores, many=True)
            return Response({
                'scores': serializer.data,
                'count': len(serializer.data)
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': f'Failed to fetch score history: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class LeaderboardView(APIView):
    """API view for getting leaderboards"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request, game_type=None):
        """Get leaderboard"""
        try:
            if game_type:
                leaderboard = Leaderboard.objects.filter(game_type=game_type).order_by('rank')[:10]
            else:
                # Get top players across all games
                leaderboard = Leaderboard.objects.order_by('rank')[:10]
            
            serializer = LeaderboardSerializer(leaderboard, many=True)
            
            # Get current user's rank
            user_rank = None
            if game_type:
                try:
                    user_entry = Leaderboard.objects.get(user=request.user, game_type=game_type)
                    user_rank = {
                        'rank': user_entry.rank,
                        'total_score': user_entry.total_score
                    }
                except Leaderboard.DoesNotExist:
                    pass
            
            return Response({
                'leaderboard': serializer.data,
                'user_rank': user_rank
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': f'Failed to fetch leaderboard: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class AchievementsView(APIView):
    """API view for getting user achievements"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request, game_type=None):
        """Get user's achievements"""
        try:
            if game_type:
                achievements = Achievement.objects.filter(user=request.user, game_type=game_type)
            else:
                achievements = Achievement.objects.filter(user=request.user)
            
            serializer = AchievementSerializer(achievements, many=True)
            return Response({
                'achievements': serializer.data,
                'count': len(serializer.data)
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': f'Failed to fetch achievements: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

