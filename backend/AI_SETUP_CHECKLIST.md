# ✅ AI Chatbot Setup Checklist

Use this checklist to ensure everything is set up correctly.

---

## 📋 Pre-Setup Checklist

- [ ] Python 3.8+ installed
- [ ] Django backend project working
- [ ] React frontend running
- [ ] Google account (for API key)
- [ ] Internet connection

---

## 🔧 Setup Steps

### Step 1: Get API Key
- [ ] Visited https://makersuite.google.com/app/apikey
- [ ] Signed in with Google account
- [ ] Created new API key
- [ ] Copied API key (starts with `AIzaSy...`)
- [ ] Saved API key securely

### Step 2: Install Package
- [ ] Opened terminal in backend folder
- [ ] Ran: `pip install google-generativeai`
- [ ] Ran: `pip install python-dotenv`
- [ ] No errors during installation
- [ ] Packages listed in `pip list`

### Step 3: Configure Environment
- [ ] Created `.env` file in backend folder
- [ ] Added `GEMINI_API_KEY=your_key_here`
- [ ] Pasted actual API key (not placeholder)
- [ ] Saved `.env` file
- [ ] `.env` is in `.gitignore`

### Step 4: Verify Code
- [ ] `backend/backend/settings.py` has `GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')`
- [ ] `backend/api/views.py` has `AIChatbotView` class
- [ ] `backend/api/urls.py` has `path('ai/chat', ...)`
- [ ] No syntax errors in modified files

### Step 5: Restart Server
- [ ] Stopped Django server (Ctrl+C)
- [ ] Restarted with `python manage.py runserver`
- [ ] Server started without errors
- [ ] No "API key not configured" errors in terminal

---

## 🧪 Testing Checklist

### Basic Functionality
- [ ] Opened http://localhost:3000
- [ ] Logged in successfully
- [ ] Navigated to Dashboard
- [ ] AI Cyber Assistant chatbot visible
- [ ] Chatbot has Beta badge
- [ ] Quick action buttons visible

### Test Questions
- [ ] Asked: "What is phishing?"
- [ ] Got AI response (not error message)
- [ ] Response makes sense
- [ ] Asked: "What is IPC Section 66C?"
- [ ] Got legal information
- [ ] Asked: "Give me a security tip"
- [ ] Got helpful tip

### Advanced Features
- [ ] Typing indicator shows while AI thinks
- [ ] Messages appear in chat bubbles
- [ ] Timestamps display correctly
- [ ] Voice input button works (if supported)
- [ ] Clear chat button works
- [ ] Chat persists after page refresh
- [ ] Quick action buttons work

### Error Handling
- [ ] Tested with empty message (should show error)
- [ ] Tested with very long message (should work)
- [ ] Network errors show user-friendly messages
- [ ] No console errors in browser

---

## 🔍 Verification Checklist

### Backend Verification
- [ ] Django logs show: `🤖 AI Chatbot request from user X`
- [ ] Django logs show: `✅ AI Response generated`
- [ ] No `❌ Error` messages in terminal
- [ ] API endpoint `/api/ai/chat` accessible
- [ ] POST requests return 200 status code

### Frontend Verification
- [ ] Browser console shows no errors
- [ ] Network tab shows successful `/api/ai/chat` calls
- [ ] Response time < 5 seconds
- [ ] Messages save to localStorage
- [ ] Authentication token included in requests

### Security Verification
- [ ] `.env` file NOT committed to Git
- [ ] `.env` in `.gitignore`
- [ ] API key not visible in frontend code
- [ ] API key not visible in browser network tab
- [ ] Authentication required for chatbot endpoint

---

## 📊 Performance Checklist

- [ ] First response within 3-5 seconds
- [ ] Follow-up responses within 2-3 seconds
- [ ] No memory leaks (check Task Manager)
- [ ] Chat history doesn't slow down app
- [ ] Multiple conversations work smoothly

---

## 🐛 Troubleshooting Checklist

### If "API key not configured":
- [ ] Checked `.env` file exists
- [ ] Verified `GEMINI_API_KEY` is set
- [ ] Restarted Django server
- [ ] No typos in `.env` variable name

### If "Package not installed":
- [ ] Ran `pip install google-generativeai`
- [ ] Checked virtual environment is activated
- [ ] Verified installation with `pip list | grep google-generativeai`

### If "Failed to get response":
- [ ] Internet connection working
- [ ] API key is valid (test at Google AI Studio)
- [ ] Not exceeded API quota (check dashboard)
- [ ] Backend server is running
- [ ] No firewall blocking requests

### If responses are generic:
- [ ] System context in `views.py` is correct
- [ ] Conversation history is being sent
- [ ] Using correct Gemini model
- [ ] Questions are clear and specific

---

## 📝 Documentation Checklist

- [ ] Read `AI_CHATBOT_SETUP.md` (detailed guide)
- [ ] Read `QUICK_AI_SETUP.txt` (quick reference)
- [ ] Read `AI_IMPLEMENTATION_SUMMARY.md` (overview)
- [ ] Bookmarked Google Gemini documentation
- [ ] Know where to get help

---

## 🚀 Production Readiness Checklist

### Before Going Live:
- [ ] Tested with multiple users
- [ ] Tested on different browsers
- [ ] Tested on mobile devices
- [ ] Set up error monitoring
- [ ] Set up API usage monitoring
- [ ] Configured rate limiting (optional)
- [ ] Added logging for analytics
- [ ] Prepared backup responses
- [ ] Documented known issues
- [ ] Trained support team

### Security Audit:
- [ ] Environment variables secured
- [ ] API key rotation plan in place
- [ ] Endpoint authentication verified
- [ ] Input validation implemented
- [ ] Error messages don't leak info
- [ ] HTTPS enabled in production
- [ ] CORS configured correctly
- [ ] Rate limiting enabled

### Performance Optimization:
- [ ] Response caching considered
- [ ] Database logging optimized
- [ ] Frontend bundle size checked
- [ ] API call minimization reviewed
- [ ] Timeout handling implemented

---

## ✅ Final Verification

### The Perfect Test:
1. [ ] Logout completely
2. [ ] Clear browser cache
3. [ ] Login again
4. [ ] Ask: "What is phishing?"
5. [ ] Get valid AI response
6. [ ] Ask follow-up: "How do I report it?"
7. [ ] AI remembers context
8. [ ] Click "Clear chat"
9. [ ] Chat resets successfully
10. [ ] No errors anywhere

### If all checks pass:
🎉 **Congratulations! Your AI Cyber Assistant is fully functional!**

---

## 📞 Need Help?

### Resources:
1. **Documentation**: See `AI_CHATBOT_SETUP.md`
2. **Quick Guide**: See `QUICK_AI_SETUP.txt`
3. **Summary**: See `AI_IMPLEMENTATION_SUMMARY.md`

### Common Issues:
1. Check Django terminal logs
2. Check browser console (F12)
3. Verify `.env` file
4. Test API key at Google AI Studio
5. Restart both servers

---

## 🎯 Success Criteria

You've successfully set up the AI chatbot if:

✅ Users can ask questions  
✅ AI provides relevant answers  
✅ Conversation context maintained  
✅ No errors in console or terminal  
✅ Response time < 5 seconds  
✅ Works on mobile and desktop  
✅ Authentication works correctly  
✅ Error handling is graceful  

---

**Status**: [ ] Not Started | [ ] In Progress | [ ] Complete ✅

**Setup Date**: _______________  
**Tested By**: _______________  
**Production Ready**: [ ] Yes | [ ] No

---

💡 **Tip**: Print this checklist and check off items as you complete them!

