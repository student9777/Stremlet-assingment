export function DeployGuideView() {
  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-medium text-slate-500">
          Local Setup
          <span className="mx-2" aria-hidden="true">·</span>
          Streamlit Community Cloud
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Run Locally &amp; Deploy to Streamlit Cloud
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Follow these beginner-friendly steps to run the Python Streamlit app on
          your computer and publish it online for free.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Local Setup */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-900">
              Part 1. Run Locally
            </h2>
            <p className="text-sm text-slate-600">
              Requires Python 3.10 or newer and a Google Gemini API key.
            </p>
          </div>

          <ol className="space-y-5 text-sm text-slate-700 leading-relaxed">
            <li className="space-y-2">
              <p className="font-semibold text-slate-900">
                1. Create a project folder and add the files
              </p>
              <p>
                Put <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">app.py</code> and{" "}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">requirements.txt</code> in the same folder.
              </p>
            </li>

            <li className="space-y-2">
              <p className="font-semibold text-slate-900">
                2. Create a virtual environment and install packages
              </p>
              <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
{`python -m venv .venv
source .venv/bin/activate   # Windows: .venv\\Scripts\\Activate.ps1
pip install -r requirements.txt`}
              </pre>
            </li>

            <li className="space-y-2">
              <p className="font-semibold text-slate-900">
                3. Save your API key in Streamlit secrets
              </p>
              <p>
                Create a folder named <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.streamlit</code> and inside it create{" "}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">secrets.toml</code>:
              </p>
              <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
{`GEMINI_API_KEY = "paste_your_gemini_api_key_here"`}
              </pre>
            </li>

            <li className="space-y-2">
              <p className="font-semibold text-slate-900">
                4. Launch the Streamlit app
              </p>
              <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
{`streamlit run app.py`}
              </pre>
            </li>
          </ol>
        </section>

        {/* Streamlit Community Cloud */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-900">
              Part 2. Deploy to Streamlit Community Cloud
            </h2>
            <p className="text-sm text-slate-600">
              Host your app publicly with zero server setup.
            </p>
          </div>

          <ol className="space-y-5 text-sm text-slate-700 leading-relaxed">
            <li className="space-y-1.5">
              <p className="font-semibold text-slate-900">
                1. Push your project to GitHub
              </p>
              <p>
                Upload <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">app.py</code>,{" "}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">requirements.txt</code>, and{" "}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.gitignore</code> to a GitHub repository. Make sure{" "}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.streamlit/secrets.toml</code> is never pushed.
              </p>
            </li>

            <li className="space-y-1.5">
              <p className="font-semibold text-slate-900">
                2. Connect your repository on Streamlit Cloud
              </p>
              <p>
                Visit <span className="font-medium text-slate-900">share.streamlit.io</span>, sign in with GitHub, click{" "}
                <span className="font-medium text-slate-900">Create app</span>, and pick your repository, branch, and{" "}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">app.py</code>.
              </p>
            </li>

            <li className="space-y-2">
              <p className="font-semibold text-slate-900">
                3. Add your Gemini API key in Cloud Secrets
              </p>
              <p>
                Click <span className="font-medium text-slate-900">Advanced settings</span> before deploying, open the{" "}
                <span className="font-medium text-slate-900">Secrets</span> box, and paste:
              </p>
              <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
{`GEMINI_API_KEY = "paste_your_gemini_api_key_here"`}
              </pre>
            </li>

            <li className="space-y-1.5">
              <p className="font-semibold text-slate-900">
                4. Click Deploy
              </p>
              <p>
                Streamlit Cloud installs packages from <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">requirements.txt</code> and gives you a shareable live URL.
              </p>
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
