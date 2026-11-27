from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import joblib
import pandas as pd

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load('risk_model.pkl')
encoders = joblib.load('encoders.pkl')
feature_cols = joblib.load('feature_cols.pkl')
categorical_cols = ['gender', 'parental_education', 'family_income',
                     'internet_access', 'study_environment', 'tutoring']


class SubjectScore(BaseModel):
    name: str
    score: float


class StudentInput(BaseModel):
    gender: str
    age: int
    parental_education: str
    family_income: str
    internet_access: str
    study_environment: str
    study_hours_per_day: float
    attendance_rate: float
    sleep_hours: float
    social_media_hours: float
    assignment_completion_rate: float
    participation_score: float
    online_courses_completed: int
    tutoring: str
    previous_gpa: float
    subjects: List[SubjectScore]


def score_to_risk(score):
    if score < 50:
        return "High"
    elif score < 70:
        return "Medium"
    else:
        return "Low"


def get_weak_subject(subjects: List[dict]):
    weakest = min(subjects, key=lambda s: s['score'])
    avg = sum(s['score'] for s in subjects) / len(subjects)
    gap = round(avg - weakest['score'], 1)
    is_significant = weakest['score'] < 60 or gap >= 10
    return weakest['name'], weakest['score'], gap, is_significant


def get_study_plan(weak_subject, risk, attendance, study_hours):
    plan = []
    plan.append(f"Dedicate an extra 30-45 minutes daily to {weak_subject}, focusing on fundamentals before practice problems.")
    if risk == "High":
        plan.append("Break study sessions into short, focused 25-minute blocks (Pomodoro) to rebuild consistency.")
    if attendance < 75:
        plan.append("Attend all upcoming classes for 2 weeks straight to close knowledge gaps from missed sessions.")
    if study_hours < 2:
        plan.append("Gradually increase daily study time toward 2-3 hours, adding 15 minutes each day.")
    plan.append(f"Review {weak_subject} notes weekly and attempt 5 practice questions to track improvement.")
    return plan


@app.post("/predict")
def predict(student: StudentInput):
    data = student.dict()
    subjects = data.pop('subjects')

    row = {k: v for k, v in data.items() if k in feature_cols}
    for col in categorical_cols:
        row[col] = encoders[col].transform([row[col]])[0]

    input_df = pd.DataFrame([row])[feature_cols]
    predicted_score = float(model.predict(input_df)[0])
    risk = score_to_risk(predicted_score)

    weak_subject, weak_score, weak_gap, is_significant = get_weak_subject(subjects)
    study_plan = get_study_plan(weak_subject, risk, data['attendance_rate'], data['study_hours_per_day'])

    suggestions = []
    if data['attendance_rate'] < 75:
        suggestions.append("Attendance is below 75% — prioritize attending classes regularly.")
    if data['study_hours_per_day'] < 2:
        suggestions.append("Study hours are low — aim for at least 2-3 focused hours daily.")
    if data['assignment_completion_rate'] < 70:
        suggestions.append("Assignment completion is low — catching up here will help most.")
    if data['sleep_hours'] < 6:
        suggestions.append("Sleep is under 6 hours — this can affect focus and retention.")
    if not suggestions:
        suggestions.append("Great job! Attendance, study habits, and assignments are all on track — keep it up.")

    return {
        "predicted_final_score": round(predicted_score, 1),
        "risk_level": risk,
        "weak_subject": weak_subject,
        "weak_subject_score": weak_score,
        "weak_subject_gap": weak_gap,
        "weak_subject_significant": is_significant,
        "suggestions": suggestions,
        "study_plan": study_plan,
        "subjects": subjects
    }


@app.get("/health")
def health():
    return {"status": "ok"}