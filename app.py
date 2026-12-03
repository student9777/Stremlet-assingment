import streamlit as st
from google import genai
from google.genai import types
from pydantic import BaseModel, Field


# ------------------------------------------------------------
# 1. Page Configuration
# ------------------------------------------------------------
st.set_page_config(
    page_title="AI Study Assistant",
    page_icon="📚",
    layout="centered",
)


# ------------------------------------------------------------
# 2. Structured Response Schema
#    Using Pydantic guarantees clean, reliable JSON output
#    for the explanation, summary, 5 key points, and 5 MCQs.
# ------------------------------------------------------------
class MCQ(BaseModel):
    question: str = Field(description="A clear multiple-choice question.")
    options: list[str] = Field(description="Exactly 4 answer options.")
    correct_index: int = Field(
        description="Index (0, 1, 2, or 3) of the correct option."
    )
    explanation: str = Field(
        description="One-sentence explanation of why the correct option is right."
    )


class StudyGuide(BaseModel):
    explanation: str = Field(
        description="A beginner-friendly explanation of the topic in simple English (2 to 3 short paragraphs)."
    )
    summary: str = Field(
        description="A short 2 to 3 sentence summary of the topic."
    )
    important_points: list[str] = Field(
        description="Exactly 5 important takeaway points."
    )
    mcqs: list[MCQ] = Field(
        description="Exactly 5 multiple-choice questions with 4 options each."
    )


# ------------------------------------------------------------
# 3. Gemini Client Initialization (via Streamlit Secrets)
# ------------------------------------------------------------
def get_gemini_client() -> genai.Client:
    """Create a Google Gen AI client using the API key in st.secrets."""
    api_key = st.secrets.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        st.error(
            "GEMINI_API_KEY is missing in Streamlit secrets. "
            "Add it to `.streamlit/secrets.toml` locally or in Streamlit "
            "Community Cloud under App Settings -> Secrets."
        )
        st.stop()
    return genai.Client(api_key=api_key)


# ------------------------------------------------------------
# 4. Helper Function to Generate Study Material
# ------------------------------------------------------------
def generate_study_guide(topic: str) -> StudyGuide:
    """Call Google Gemini to generate simple notes and 5 MCQs for a topic."""
    client = get_gemini_client()

    prompt = f"""
    You are a patient, friendly tutor. Create a complete study guide for the topic: "{topic}".

    Follow these rules carefully:
    1. Explain the topic in simple, everyday English that a beginner can understand.
    2. Write a short summary (2 to 3 sentences).
    3. List exactly 5 important points to remember.
    4. Create exactly 5 multiple-choice questions (MCQs), each with 4 options,
       the correct_index (0 to 3), and a brief explanation for the correct answer.
    """

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=StudyGuide,
        ),
    )

    return StudyGuide.model_validate_json(response.text)


# ------------------------------------------------------------
# 5. Streamlit User Interface
# ------------------------------------------------------------
st.title("📚 AI Study Assistant")
st.write(
    "Enter any educational topic below to get a simple English explanation, "
    "a short summary, 5 important points, and 5 practice MCQs."
)

# Initialize session state so generated notes stay visible during quiz clicks
if "study_guide" not in st.session_state:
    st.session_state.study_guide = None
if "current_topic" not in st.session_state:
    st.session_state.current_topic = ""
if "quiz_submitted" not in st.session_state:
    st.session_state.quiz_submitted = False

# Topic input form
with st.form("study_form"):
    topic_input = st.text_input(
        "What would you like to study?",
        placeholder="e.g., Photosynthesis, Newton's Laws, Supply and Demand, Neural Networks",
    )
    submitted = st.form_submit_button("Generate Study Guide", type="primary")

if submitted:
    clean_topic = topic_input.strip()
    if not clean_topic:
        st.warning("Please enter an educational topic first.")
    else:
        with st.spinner(f"Preparing your study guide for '{clean_topic}'..."):
            try:
                st.session_state.study_guide = generate_study_guide(clean_topic)
                st.session_state.current_topic = clean_topic
                st.session_state.quiz_submitted = False
            except Exception as exc:
                st.error(f"Could not generate study guide: {exc}")

# Display the study guide if one has been generated
if st.session_state.study_guide is not None:
    guide: StudyGuide = st.session_state.study_guide

    st.divider()
    st.header(st.session_state.current_topic)

    # Section 1: Simple Explanation
    st.subheader("1. Simple Explanation")
    st.write(guide.explanation)

    # Section 2: Short Summary
    st.subheader("2. Short Summary")
    st.info(guide.summary)

    # Section 3: 5 Important Points
    st.subheader("3. 5 Important Points")
    for idx, point in enumerate(guide.important_points[:5], start=1):
        st.markdown(f"**{idx}.** {point}")

    # Section 4: 5 Interactive MCQs
    st.subheader("4. Practice Quiz (5 MCQs)")
    st.caption("Select one option for each question, then click Check Answers.")

    user_answers: list[int | None] = []
    for q_idx, mcq in enumerate(guide.mcqs[:5]):
        st.markdown(f"**Q{q_idx + 1}. {mcq.question}**")
        selected = st.radio(
            label=f"Question {q_idx + 1}",
            options=list(range(len(mcq.options))),
            format_func=lambda opt_idx, opts=mcq.options: opts[opt_idx],
            index=None,
            key=f"mcq_{st.session_state.current_topic}_{q_idx}",
            label_visibility="collapsed",
        )
        user_answers.append(selected)

    if st.button("Check Answers"):
        st.session_state.quiz_submitted = True

    if st.session_state.quiz_submitted:
        score = 0
        st.divider()
        st.subheader("Quiz Results & Answer Key")

        for q_idx, mcq in enumerate(guide.mcqs[:5]):
            chosen = user_answers[q_idx]
            correct = mcq.correct_index
            correct_text = mcq.options[correct]

            if chosen == correct:
                score += 1
                st.success(f"Q{q_idx + 1}: Correct — {correct_text}")
            elif chosen is None:
                st.warning(
                    f"Q{q_idx + 1}: Not answered. Correct answer: {correct_text}"
                )
            else:
                st.error(
                    f"Q{q_idx + 1}: Incorrect (you chose '{mcq.options[chosen]}'). "
                    f"Correct answer: {correct_text}"
                )
            st.caption(f"Why: {mcq.explanation}")

        st.metric(label="Your Score", value=f"{score} / {len(guide.mcqs[:5])}")
