def calculate_gap(student_skills: list, role_requirements: list) -> dict:
    """
    Compares the student's current skill proficiencies against their target job role.
    student_skills: [{ skill_name, proficiency, confidence }]
    role_requirements: [{ skill_name, required_proficiency, importance }]
    """
    gaps = []
    covered = []
    missing_critical = []
    
    # Create dictionary of student skills for O(1) lookup
    my_skills = { s["skill_name"].lower(): s for s in student_skills }
    
    total_required = 0
    total_achieved = 0

    for req in role_requirements:
        skill_name = req["skill_name"].lower()
        req_prof = req["required_proficiency"]
        importance = req["importance"] # "mandatory" or "preferred"
        
        weight = 2 if importance == "mandatory" else 1
        total_required += (req_prof * weight)
        
        if skill_name in my_skills:
            student_prof = my_skills[skill_name]["proficiency"]
            confidence = my_skills[skill_name]["confidence"]
            
            # Weighted achievement calculate
            actual_points = min(student_prof, req_prof) * weight
            total_achieved += actual_points
            
            if student_prof < req_prof:
                gaps.append({
                    "skill_name": req["skill_name"],
                    "current_level": student_prof,
                    "required_level": req_prof,
                    "gap_size": req_prof - student_prof,
                    "confidence": confidence,
                    "importance": importance
                })
            else:
                covered.append({
                    "skill_name": req["skill_name"],
                    "level": student_prof,
                    "status": "mastered"
                })
        else:
            # Entirely missing skill
            if importance == "mandatory":
                missing_critical.append(req["skill_name"])
                
            gaps.append({
                "skill_name": req["skill_name"],
                "current_level": 0,
                "required_level": req_prof,
                "gap_size": req_prof,
                "confidence": 1.0, # 100% sure it's missing if no evidence exists
                "importance": importance
            })

    match_percentage = int((total_achieved / total_required) * 100) if total_required > 0 else 0
    
    # Sort gaps by importance and gap_size descending
    gaps.sort(key=lambda x: (1 if x["importance"] == "mandatory" else 0, x["gap_size"]), reverse=True)
    
    return {
        "match_percentage": match_percentage,
        "gap_percentage": 100 - match_percentage,
        "gaps_found": gaps,
        "covered_skills": covered,
        "missing_critical": missing_critical,
        "readiness_status": "Ready" if match_percentage >= 85 and len(missing_critical) == 0 else "Needs Preparation"
    }
