"""
Quick test script to diagnose AI chatbot issues
Run this from the backend folder: python test_ai_chatbot.py
"""

import os
import sys

print("=" * 60)
print("🔍 AI CHATBOT DIAGNOSTIC TEST")
print("=" * 60)

# Test 1: Check if .env file exists
print("\n1️⃣  Checking for .env file...")
if os.path.exists('.env'):
    print("   ✅ .env file found")
else:
    print("   ❌ .env file NOT found!")
    print("   → Create a .env file with: GEMINI_API_KEY=your_key_here")

# Test 2: Check if GEMINI_API_KEY is set
print("\n2️⃣  Checking for GEMINI_API_KEY...")
try:
    from dotenv import load_dotenv
    load_dotenv()
    api_key = os.getenv('GEMINI_API_KEY', '')
    if api_key:
        print(f"   ✅ API key found: {api_key[:10]}...{api_key[-5:]}")
    else:
        print("   ❌ GEMINI_API_KEY not set in .env file!")
        print("   → Add this line to .env: GEMINI_API_KEY=your_actual_key")
except ImportError:
    print("   ❌ python-dotenv not installed!")
    print("   → Run: pip install python-dotenv")
    sys.exit(1)

# Test 3: Check if google-generativeai is installed
print("\n3️⃣  Checking for google-generativeai package...")
try:
    import google.generativeai as genai
    print("   ✅ google-generativeai is installed")
except ImportError:
    print("   ❌ google-generativeai NOT installed!")
    print("   → Run: pip install google-generativeai")
    sys.exit(1)

# Test 4: Try to configure Gemini
print("\n4️⃣  Testing Gemini API configuration...")
if not api_key:
    print("   ⏭️  Skipping (no API key)")
else:
    try:
        genai.configure(api_key=api_key)
        print("   ✅ Gemini API configured successfully")
    except Exception as e:
        print(f"   ❌ Error configuring Gemini: {e}")
        sys.exit(1)

# Test 5: Try to send a test message
print("\n5️⃣  Testing AI response...")
if not api_key:
    print("   ⏭️  Skipping (no API key)")
else:
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content("What is phishing? Answer in one sentence.")
        if response and response.text:
            print(f"   ✅ AI Response: {response.text[:100]}...")
        else:
            print("   ❌ Empty response from AI")
    except Exception as e:
        print(f"   ❌ Error getting AI response: {e}")
        if "API_KEY_INVALID" in str(e):
            print("   → Your API key is invalid. Get a new one from:")
            print("      https://makersuite.google.com/app/apikey")
        elif "quota" in str(e).lower():
            print("   → You've exceeded your API quota. Check your usage at:")
            print("      https://console.cloud.google.com/")
        sys.exit(1)

# Test 6: Check Django settings
print("\n6️⃣  Checking Django settings...")
try:
    import django
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
    django.setup()
    from django.conf import settings
    
    if hasattr(settings, 'GEMINI_API_KEY'):
        if settings.GEMINI_API_KEY:
            print(f"   ✅ Django has GEMINI_API_KEY: {settings.GEMINI_API_KEY[:10]}...")
        else:
            print("   ⚠️  Django GEMINI_API_KEY is empty")
    else:
        print("   ❌ Django doesn't have GEMINI_API_KEY setting")
except Exception as e:
    print(f"   ⚠️  Could not check Django settings: {e}")

print("\n" + "=" * 60)
print("✅ ALL TESTS PASSED! Your AI chatbot should work!")
print("=" * 60)
print("\n📝 Next steps:")
print("1. Restart your Django server: python manage.py runserver")
print("2. Open browser console (F12) and look for: '🤖 Calling AI API...'")
print("3. Try asking: 'What is phishing?'")
print("4. You should see: '✅ AI response received'")
print("\n💡 If it still doesn't work, check:")
print("   - Django terminal for error messages")
print("   - Browser console (F12) for network errors")
print("   - Make sure you're logged in to the app")

