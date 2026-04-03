import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# ML Based Industry Standard Target Vector
# In a real scalable application, this target_corpus would be pulled dynamically from Live Job Postings.
INDUSTRY_TARGETS = {
    "Technology": "software engineer developer python react java sql aws cloud kubernetes system design scalable backend frontend architecture ci/cd agile scrum git REST api database performance optimization debugging machine learning algorithms data structures html css javascript typescript docker linux unix security testing automation object oriented programming microservices",
    "Data": "data scientist analyst pipeline big data spark hadoop pandas numpy visualization sql python R tableau machine learning deep learning statistics mathematics modeling predictive predictive forecasting regression classification clustering business intelligence etl natural language processing cv neural networks warehouse dash",
    "Business": "management strategy leadership operations marketing sales financial modeling communication project management agile scrum resource allocation cross functional consulting negotiation pmp agile scrum risk budget forecasting planning analytics optimization CRM b2b b2c strategic planning product owner product manager roi kpi market research forecasting"
}

# General Rules Engine Overrides
RESUME_SECTIONS = ["experience", "education", "skills", "projects", "summary", "objective"]
STRONG_ACTION_VERBS = ["developed", "engineered", "designed", "led", "managed", "optimized", "increased", "decreased", "spearheaded", "architected", "delivered", "implemented", "orchestrated", "transformed", "accelerated", "facilitated", "mentored", "championed"]

def parse_and_score_resume(text: str, file_name: str) -> dict:
    """
    Analyzes raw resume text using TF-IDF Machine Learning and rule-based heuristics 
    to return a highly accurate, non-random ATS Score and detailed feedback.
    """
    text_lower = text.lower()
    issues = []
    
    # --- 1. Machine Learning Text Vectorization & Cosine Similarity ---
    # We will build a unified corpus from our Industry Targets out of the mock Job descriptions
    corpus_labels = list(INDUSTRY_TARGETS.keys())
    corpus_texts = list(INDUSTRY_TARGETS.values())
    
    # Include the resume itself in the vectorizer
    all_texts = corpus_texts + [text_lower]
    
    # Initialize TF-IDF Vectorizer (Ignores stop words, learns IDF scaling)
    vectorizer = TfidfVectorizer(stop_words='english', max_features=5000)
    
    try:
        tfidf_matrix = vectorizer.fit_transform(all_texts)
        # Cosine similarity between resume (last row) and the target industries
        cosine_sims = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1]).flatten()
        # Find the highest matched industry and the score
        best_match_idx = np.argmax(cosine_sims)
        best_industry_match = corpus_labels[best_match_idx]
        ml_similarity_score = cosine_sims[best_match_idx] * 100 # percentage 0-100
        
        # Scale the ML score slightly (similarity > 0.15 is generally very good for sparse CV vs dense JD)
        # We normalize such that around 0.2 is strongly "ATS optimized", mapped to 90+.
        normalized_ml_score = min(ml_similarity_score * 4.5, 100) 
        
        if normalized_ml_score < 40:
            issues.append(f"Low keyword relevance to '{best_industry_match}' industry. Use highly specific technical terminology.")
    except ValueError:
        normalized_ml_score = 30
        issues.append("Resume text appears unreadable to Machine Learning models (possibly image text).")
        best_industry_match = "Unknown"

    # --- 2. Advanced Section Detection (Heuristics) ---
    found_sections = []
    missing_sections = []
    for sec in RESUME_SECTIONS:
        if sec in text_lower:
            found_sections.append(sec)
        else:
            missing_sections.append(sec)
            
    # --- 3. Length & Layout Anomalies ---
    word_count = len(text.split())
    if word_count < 150:
        issues.append("Resume is too short. Add more detailed experiences to provide density to the ATS.")
    if word_count > 1000:
        issues.append("Resume is too dense. Condense verbose paragraphs into punchy bullet points.")
        
    if "table" in text_lower or (file_name.endswith(".docx") and "columns" in text_lower):
         issues.append("Avoid complex tables or multi-column layouts; they confound standard sequential ATS parsers.")
         
    # --- 4. Keyword / Action Verb Check ---
    found_verbs = [verb for verb in STRONG_ACTION_VERBS if verb in text_lower]
    weak_verbs_used = ["helped", "worked", "did", "was responsible for", "made", "assisted", "contributed"]
    found_weak_verbs = [verb for verb in weak_verbs_used if verb in text_lower]
    
    if len(found_verbs) < 3:
        issues.append("Use more strong action verbs (e.g., 'Engineered', 'Optimized', 'Spearheaded').")
    if found_weak_verbs:
        issues.append(f"Replace weak phrasing like '{found_weak_verbs[0]}' with impact-driven action verbs.")
        
    # --- 5. Measurable Achievements Check (Regex quantitative NLP metric) ---
    # Finds numbers, percentages, metrics ($20k, 100%, 5x, 1M)
    has_metrics = bool(re.search(r'\d+%|\d+ percent|\$\d+|\d+[xX]|\d+k|\d+m', text_lower))
    if not has_metrics:
        issues.append("Add quantifiable metrics (e.g., 'Increased performance by 20%') to prove scale and impact.")

    # --- 6. Structured Data Extraction (Heuristic/Regex) ---
    # We want to pre-fill the Resume Builder with this data.
    name = "Not extracted"
    # Basic name extraction (first line often has name)
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    if lines:
        name = lines[0][:50]

    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    email = email_match.group(0) if email_match else ""
    
    phone_match = re.search(r'(\+?\d{1,2}\s?)?(\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else ""
    
    # Simple extraction for degree and college
    edu_degree = ""
    edu_college = ""
    if "education" in text_lower:
        edu_section = text_lower.split("education")[1].split("\n\n")[0]
        # Match common degrees
        deg_match = re.search(r'(bachelor|master|b\.sc|b\.tech|m\.tech|phd|diploma)[\s\w]*', edu_section)
        edu_degree = deg_match.group(0).title() if deg_match else ""
    
    # Extract projects
    extracted_projects = []
    if "projects" in text_lower:
        proj_section = text_lower.split("projects")[1].split("experience")[0] if "experience" in text_lower else text_lower.split("projects")[1]
        p_lines = [l.strip() for l in proj_section.split("\n") if l.strip()]
        for pline in p_lines[:3]: # Take up to 3 lines
            if len(pline) > 5:
                extracted_projects.append({"title": pline[:100], "desc": pline})

    # --- 7. Aggregate Composite ML + Heuristic Score ---
    # ML gives us topical density & keyword match rating (normalized 0-100), weight: 60%
    # Structural features give format rules, weight: 40%
    
    structure_score = 50
    structure_score += len(found_sections) * 5
    structure_score += len(found_verbs) * 2
    if has_metrics: structure_score += 15
    if len(issues) == 0: structure_score += 15
    structure_score = min(structure_score, 100)
    
    composite_final_score = (normalized_ml_score * 0.6) + (structure_score * 0.4)
    final_score = int(min(max(composite_final_score, 10), 100)) # Clamp 10-100
    
    # Generate suggestions dynamically from issues array
    suggestions = issues + [f"Consider distinctly separating an '{sec}' section." for sec in missing_sections[:2]]
    
    return {
        "ats_score": final_score,
        "found_sections": found_sections,
        "missing_sections": missing_sections,
        "suggestions": list(set(suggestions)), # Deduplicate
        "action_verbs_found": found_verbs,
        "has_metrics": has_metrics,
        "extracted_text": text[:500] + "...", 
        "predicted_industry": best_industry_match,
        "extracted_data": {
            "fullName": name,
            "email": email,
            "phone": phone,
            "eduDegree": edu_degree,
            "eduCollege": edu_college,
            "objective": text[:200].replace("\n", " ") + "...",
            "projects": extracted_projects,
            "funcSkills": [{"label": "Extracted Skills", "value": ", ".join(found_verbs[:5])}] if found_verbs else []
        }
    }

def generate_pdf_resume(data: dict) -> str:
    """
    Mocks PDF generation from user standard input form data.
    """
    return "/static/generated_resumes/mock_resume.pdf"
