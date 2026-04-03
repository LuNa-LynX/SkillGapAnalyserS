def get_bot_response(message: str, user_context: dict) -> str:
    """
    Produces a context-aware mock AI response based on keywords in the user's message
    and the student's profile/gap state.
    """
    msg_lower = message.lower()
    
    # Context-aware variables
    role = user_context.get("target_role", "your target role")
    xp = user_context.get("total_xp", 0)
    
    # 1. Interview Prep Mode
    if "interview" in msg_lower or "mock" in msg_lower:
        return f"Let's practice for your {role} interview! Here is a common question: 'Can you describe a time you faced a difficult technical challenge and how you overcame it?' Type your answer and I'll review it."
        
    # 2. Roadmap / Progress Help
    if "stuck" in msg_lower or "help" in msg_lower:
        return "I see you're currently working on your Roadmap. Remember to break problems down into smaller pieces. You currently have " + str(xp) + " XP. Keep pushing to level up! Let me know which skill you're stuck on."
        
    # 3. Resume Advice
    if "resume" in msg_lower or "ats" in msg_lower:
        return "Make sure your resume uses strong action verbs and quantifies your achievements. Have you tried our Resume Intelligence module on the dashboard?"
        
    # 4. Greeting
    if "hello" in msg_lower or "hi" in msg_lower:
        return "Hello there! I'm your AI Placement Mentor. You can ask me to start a mock interview, review your resume topics, or help you with your learning roadmap. What's on your mind?"
        
    # Fallback response
    return "That's an interesting point! As you prepare for " + role + " roles, remember to keep practicing consistently. Can you elaborate further on what you're trying to achieve?"
