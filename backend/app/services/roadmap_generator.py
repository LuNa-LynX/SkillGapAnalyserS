def generate_roadmap_from_gaps(gaps: list) -> list:
    """
    Takes a list of identified skill gaps and generates an ordered list of actionable tasks.
    Groups tasks by skill and sorts by importance.
    """
    tasks = []
    task_order = 1
    
    # Process mandatory gaps first
    mandatory_gaps = [g for g in gaps if g["importance"] == "mandatory"]
    preferred_gaps = [g for g in gaps if g["importance"] == "preferred"]
    
    for gap in mandatory_gaps + preferred_gaps:
        skill = gap["skill_name"]
        gap_size = gap["gap_size"]
        
        # Determine number of tasks based on gap size
        if gap_size > 5:
            # Huge gap, needs fundamentals first
            tasks.append({
                "title": f"Learn Fundamentals of {skill}",
                "description": f"Complete a crash course or read documentation on the basics of {skill}.",
                "task_type": "learn",
                "xp_reward": 50,
                "order_index": task_order
            })
            task_order += 1
            
        if gap_size > 2:
            tasks.append({
                "title": f"Practice {skill} Basics",
                "description": f"Solve 5 beginner problems or build a tiny script using {skill}.",
                "task_type": "practice",
                "xp_reward": 30,
                "order_index": task_order
            })
            task_order += 1
            
        # Everyone gets a project task to close the gap
        tasks.append({
            "title": f"Build a Mini-Project with {skill}",
            "description": f"Integrate {skill} into a real-world scenario to cement your knowledge.",
            "task_type": "project",
            "xp_reward": 100,
            "order_index": task_order
        })
        task_order += 1

    # Add standard placement prep tasks at the end
    tasks.append({
        "title": "Resume Polish",
        "description": "Ensure your new skills are reflected on your ATS resume.",
        "task_type": "practice",
        "xp_reward": 20,
        "order_index": task_order
    })
    
    return tasks
