# AI Study Assistant (Python + Streamlit + Gemini)

A beginner-friendly Generative AI web app built with **Python**, **Streamlit**, and the official **`google-genai`** SDK.

## Features
- Enter any educational topic
- Simple English explanation
- Short summary
- 5 important takeaway points
- 5 interactive multiple-choice questions (MCQs) with instant grading and answer explanations
- Secure API key handling via `st.secrets["GEMINI_API_KEY"]`

---

## Run Locally

1. **Clone or download the project folder**
   Ensure `app.py` and `requirements.txt` are in the same directory.

2. **Create and activate a virtual environment (recommended)**
   ```bash
   python -m venv .venv
   # macOS / Linux:
   source .venv/bin/activate
   # Windows (PowerShell):
   .venv\Scripts\Activate.ps1
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure your Gemini API key in Streamlit Secrets**
   Create a `.streamlit/secrets.toml` file in the project root:
   ```toml
   GEMINI_API_KEY = "your_actual_gemini_api_key"
   ```
   You can get a key from Google AI Studio.

5. **Run the Streamlit app**
   ```bash
   streamlit run app.py
   ```

---

## Deploy to Streamlit Community Cloud

1. **Push your code to GitHub**
   Commit `app.py` and `requirements.txt` to a GitHub repository. Make sure `.streamlit/secrets.toml` is listed in `.gitignore` and **never** pushed to GitHub.

2. **Create a new app on Streamlit Community Cloud**
   - Go to [share.streamlit.io](https://share.streamlit.io) and sign in with GitHub.
   - Click **Create app** and select your repository, branch, and `app.py` as the main file path.

3. **Add your API key in Streamlit Secrets**
   - Before clicking **Deploy**, open **Advanced settings...** -> **Secrets**.
   - Paste:
     ```toml
     GEMINI_API_KEY = "your_actual_gemini_api_key"
     ```
   - Save and click **Deploy**.
