
import { useState } from "react";

type Project = {
  name: string;
  type: string;
  updated: string;
};

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [platform, setPlatform] = useState("Web App");
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeTab, setActiveTab] = useState("Create");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [error, setError] = useState("");

  async function createProject() {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError("");
    setAiResponse("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: `You are ELONI AI, an expert application planning assistant.

Help the user plan a ${platform}.

Analyze their idea and provide:
1. Application overview
2. Main features
3. Required screens and pages
4. User experience and design
5. Recommended technology
6. Development steps

Be specific, practical and organized.

User idea:
${prompt.trim()}`
        })
      });

      const data: { text?: string; error?: string } =
        await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      if (!data.text) {
        throw new Error("The AI returned an empty response.");
      }

      setAiResponse(data.text);

      const name = prompt.trim().split("\n")[0].slice(0, 38);

      setProjects((current) => [
        {
          name,
          type: platform,
          updated: "Just now"
        },
        ...current
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080b14] text-white">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/10 bg-[#0c101b] p-6 md:flex md:flex-col">
        <div className="mb-12 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 font-black">
            E
          </div>
          <div>
            <h1 className="text-xl font-bold">ELONI AI</h1>
            <p className="text-xs text-gray-500">App Building Studio</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
          Workspace
        </p>

        {["Create", "Projects", "Explore", "Settings"].map((item) => (
          <button
            key={item}
            onClick={() => setActiveTab(item)}
            className={`mb-2 rounded-xl px-4 py-3 text-left transition ${
              activeTab === item
                ? "bg-violet-600/20 text-violet-300"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {item === "Create" && "✦ "}
            {item === "Projects" && "▦ "}
            {item === "Explore" && "◈ "}
            {item === "Settings" && "⚙ "}
            {item}
          </button>
        ))}

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="font-semibold">ELONI Plans</p>
          <p className="mt-1 text-xs text-gray-500">
            Explore plans and unlock more possibilities.
          </p>
          <button className="mt-4 w-full rounded-lg bg-violet-600 py-2 text-sm font-semibold">
            View Plans
          </button>
        </div>
      </aside>

      <main className="mx-auto max-w-6xl px-5 py-8 md:ml-64 md:px-10 md:py-12">
        <header className="mb-12 flex items-center justify-between">
          <div className="md:hidden">
            <h1 className="text-xl font-bold">ELONI AI</h1>
            <p className="text-xs text-gray-500">App Building Studio</p>
          </div>
          <div className="hidden md:block">
            <p className="text-sm text-gray-500">
              Workspace / {activeTab}
            </p>
          </div>
          <button className="rounded-full border border-white/10 px-4 py-2 text-sm text-gray-300">
            Free Plan
          </button>
        </header>

        {activeTab === "Create" && (
          <section>
            <div className="mb-10 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 text-3xl">
                ✦
              </div>
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
                Build something{" "}
                <span className="text-violet-400">amazing.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-gray-400">
                Describe your idea. Let AI help you turn it into an application plan.
              </p>
            </div>

            <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-[#111725] p-5 shadow-2xl md:p-7">
              <label className="mb-3 block text-sm font-semibold text-gray-300">
                What would you like to build?
              </label>

              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Describe your app idea..."
                className="min-h-36 w-full resize-y bg-transparent text-base text-white outline-none placeholder:text-gray-600"
              />

              <div className="my-5 border-t border-white/10" />

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <label className="mb-2 block text-xs text-gray-500">
                    Target platform
                  </label>
                  <select
                    value={platform}
                    onChange={(event) => setPlatform(event.target.value)}
                    className="rounded-xl border border-white/10 bg-[#1a2233] px-3 py-2 text-sm text-white outline-none"
                  >
                    <option>Web App</option>
                    <option>Android App</option>
                    <option>iOS App</option>
                    <option>All Platforms</option>
                  </select>
                </div>

                <button
                  onClick={createProject}
                  disabled={!prompt.trim() || isGenerating}
                  className="rounded-xl bg-violet-600 px-7 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isGenerating ? "✦ ELONI AI is thinking..." : "✦ Ask ELONI AI"}
                </button>
              </div>
            </div>

            {isGenerating && (
              <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5 text-center">
                <p className="font-semibold text-violet-300">
                  ELONI AI is working on your idea...
                </p>
                <p className="mt-2 text-sm text-gray-400">
                  Please wait for the AI response.
                </p>
              </div>
            )}

            {error && (
              <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
                <p className="font-semibold text-red-300">Request failed</p>
                <p className="mt-2 text-sm text-gray-300">{error}</p>
              </div>
            )}

            {aiResponse && (
              <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-white/10 bg-[#111725] p-6">
                <h3 className="text-xl font-bold text-violet-300">
                  ELONI AI Response
                </h3>
                <pre className="mt-5 whitespace-pre-wrap break-words font-sans text-sm leading-7 text-gray-200">
                  {aiResponse}
                </pre>
              </div>
            )}

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                ["✦", "AI Powered", "Turn ideas into application plans."],
                ["◈", "Multi Platform", "Target Web, Android and iOS."],
                ["⚡", "Your Workspace", "Keep your projects organized."]
              ].map(([icon, title, description]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <span className="text-2xl text-violet-400">{icon}</span>
                  <h3 className="mt-4 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-gray-500">{description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Projects" && (
          <section>
            <h2 className="text-3xl font-bold">My Projects</h2>
            <p className="mt-2 text-gray-400">
              Your recent workspace projects.
            </p>

            {projects.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-white/15 p-10 text-center">
                <p className="text-gray-400">No projects yet.</p>
                <button
                  onClick={() => setActiveTab("Create")}
                  className="mt-4 rounded-xl bg-violet-600 px-5 py-2"
                >
                  Create your first project
                </button>
              </div>
            ) : (
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {projects.map((project, index) => (
                  <div
                    key={`${project.name}-${index}`}
                    className="rounded-2xl border border-white/10 bg-[#111725] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl text-violet-400">▦</span>
                      <span className="text-xs text-gray-500">
                        {project.updated}
                      </span>
                    </div>
                    <h3 className="mt-4 font-semibold">{project.name}</h3>
                    <p className="mt-2 text-sm text-gray-500">{project.type}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "Explore" && (
          <section>
            <h2 className="text-3xl font-bold">Explore</h2>
            <p className="mt-2 text-gray-400">
              Discover what you can create with ELONI AI.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {[
                "Business & Shopping",
                "Social & Community",
                "Education",
                "Productivity"
              ].map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setPrompt(`Build a modern ${item} application.`);
                    setActiveTab("Create");
                  }}
                  className="rounded-2xl border border-white/10 bg-[#111725] p-6 text-left transition hover:border-violet-500/50"
                >
                  <h3 className="font-semibold">{item}</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Start with this idea →
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Settings" && (
          <section>
            <h2 className="text-3xl font-bold">Settings</h2>
            <p className="mt-2 text-gray-400">
              Manage your workspace preferences.
            </p>
            <div className="mt-8 rounded-2xl border border-white/10 bg-[#111725] p-6">
              <p className="font-semibold">Language</p>
              <p className="mt-2 text-sm text-gray-500">
                English is the current interface language.
              </p>
              <p className="mt-5 font-semibold">AI Provider</p>
              <p className="mt-2 text-sm text-gray-500">
                Gemini connection will be configured through the secure backend.
              </p>
            </div>
          </section>
        )}

        <footer className="mt-16 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          ELONI AI · Build your ideas.
        </footer>
      </main>
    </div>
  );
}
