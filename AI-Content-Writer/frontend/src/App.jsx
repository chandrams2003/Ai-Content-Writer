import { useState, useRef } from "react";
import {
  Sparkles,
  FileText,
  History,
  LayoutDashboard,
  Settings,
  Plus,
  Copy,
  Check,
  ArrowUpRight,
  WandSparkles,
  ShieldCheck,
  SearchCheck,
  SpellCheck,
  Gauge,
  Clock3,
  Menu,
  X,
  ChevronDown,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import DocumentLibrary from "./components/DocumentLibrary";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";


const API_URL = "https://ai-content-writer-q2a5.onrender.com/api/content/generate";

function App() {
  const [topic, setTopic] = useState("");
  const [contentType, setContentType] = useState("blog");
  const [wordCount, setWordCount] = useState("1000");
  const [tone, setTone] = useState("Conversational");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [content, setContent] = useState("");
  const [quality, setQuality] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activePage, setActivePage] = useState("workspace");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [currentDocumentId, setCurrentDocumentId] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedText, setSelectedText] = useState("");
  const [rewriteTone, setRewriteTone] = useState("Professional");
  const [rewriting, setRewriting] = useState(false);
  const editorRef = useRef(null);
  const handleOpenDocument = (doc) => {
    setCurrentDocumentId(doc._id);

    setTopic(doc.topic || "");
    setContent(doc.content || "");
    setContentType(doc.contentType || "blog");
    setTone(doc.tone || "Conversational");
    setQuality(doc.quality || null);
    setIsEditing(false);
    setSelectedText("");
    setSaved(true);
    setError("");
    setActivePage("workspace");
  };
  const handleRewrite = async () => {
  const textarea = editorRef.current;

  if (!textarea || !selectedText.trim()) {
    setError("Select some text before rewriting.");
    return;
  }

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const originalText = selectedText;

  try {
    setRewriting(true);
    setError("");

    const response = await fetch(
      "https://ai-content-writer-q2a5.onrender.com/api/content/rewrite",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: originalText,
          tone: rewriteTone,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Rewrite failed");
    }

    if (!data.rewrittenText) {
      throw new Error("No rewritten content received.");
    }

    const updatedContent =
      content.substring(0, start) +
      data.rewrittenText +
      content.substring(end);

    setContent(updatedContent);
    setSelectedText("");
    setSaved(false);

  } catch (err) {
    setError(err.message);
  } finally {
    setRewriting(false);
  }
};

  const handleSaveDocument = async () => {
    if (!content.trim()) {
      setError("Generate content before saving.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const url = currentDocumentId
        ? `https://ai-content-writer-q2a5.onrender.com/api/documents/${currentDocumentId}`
        : "https://ai-content-writer-q2a5.onrender.com/api/documents";

      const response = await fetch(url, {
        method: currentDocumentId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: topic.trim().slice(0, 100),
          topic,
          content,
          contentType,
          wordCount: content.trim().split(/\s+/).length,
          tone,
          quality,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save document");
      }

      // Capture the ID returned by the backend after creating a document.
      const savedDocument =
        data.document || data.savedDocument || data;

      if (savedDocument._id) {
        setCurrentDocumentId(savedDocument._id);
      }

      setSaved(true);

      alert(
        currentDocumentId
          ? "Document updated successfully!"
          : "Document saved successfully!"
      );

    } catch (error) {
      console.error("Save error:", error);
      setError(error.message || "Unable to save document.");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic before generating content.");
      return;
    }

    setLoading(true);
    setError("");
    setContent("");
    setQuality(null);
    setSaved(false);
    setCurrentDocumentId(null);
    setIsEditing(false);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic,
          contentType,
          wordCount: Number(wordCount),
          tone: tone.toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setContent(data.content);
      setQuality(data.quality || null);
    } catch (err) {
      setError(
        err.message || "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!content) return;

    await navigator.clipboard.writeText(content);
    setCopied(true);

    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-emerald-600";
    if (score >= 60) return "text-amber-600";
    return "text-rose-600";
  };

  const qualityItems = [
    {
      title: "Grammar",
      icon: SpellCheck,
      score: quality?.grammar?.score,
      description: quality?.grammar?.errorCount != null
        ? `${quality.grammar.errorCount} issues found`
        : `${quality?.grammar?.issues?.length || 0} issues found`,
      status: quality?.grammar?.status || "checked",
    },
    {
      title: "SEO Score",
      icon: SearchCheck,
      score: quality?.seo?.score,
      description: "Search optimization",
      status: "checked",
    },
    {
      title: "Readability",
      icon: Gauge,
      score: quality?.readability?.score,
      description: "Content readability",
      status: "checked",
    },
    {
      title: "AI Detection",
      icon: Sparkles,
      score: quality?.aiDetection?.aiLikelihood ??
        quality?.aiLikelihood?.score,
      description: "AI likelihood estimate",
      status: quality?.aiDetection?.status ||
        quality?.aiLikelihood?.status ||
        "not_checked",
    },
    {
      title: "Plagiarism",
      icon: ShieldCheck,
      score: quality?.plagiarism?.score,
      description: "Similarity analysis",
      status: quality?.plagiarism?.status || "not_checked",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-slate-800">

      {/* MOBILE MENU */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-72 bg-white p-6 shadow-xl">
            <div className="mb-10 flex items-center justify-between">
              <Logo />
              <button onClick={() => setMobileMenu(false)}>
                <X size={22} />
              </button>
            </div>

            <SidebarLinks
              activePage={activePage}
              onNavigate={(page) => {
                setActivePage(page);
                setMobileMenu(false);
              }}
            />
          </div>

          <div
            className="flex-1 bg-black/30"
            onClick={() => setMobileMenu(false)}
          />
        </div>
      )}

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-[250px] shrink-0 border-r border-slate-200 bg-white px-5 py-7 lg:flex lg:flex-col">

          <Logo />

          <button className="mt-10 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700">
            <Plus size={18} />
            New document
          </button>

          <SidebarLinks
            activePage={activePage}
            onNavigate={(page) => {
              setActivePage(page);
              setMobileMenu(false);
            }}
          />

          <div className="mt-auto rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-blue-700">
              <Sparkles size={17} />
              <span className="text-sm font-semibold">
                Writing tip
              </span>
            </div>

            <p className="text-xs leading-6 text-slate-600">
              A clear topic and specific audience help produce more
              relevant content.
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">

          {/* TOP NAVBAR */}
          <header className="flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">

            <div className="flex items-center gap-3">
              <button
                className="lg:hidden"
                onClick={() => setMobileMenu(true)}
              >
                <Menu size={23} />
              </button>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Writing Studio
                </p>
                <p className="hidden text-xs text-slate-400 sm:block">
                  Create, refine and analyze your content
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-emerald-700">
                  System operational
                </span>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                Chandra Mohan Sharma
              </div>
            </div>
          </header>

          {/* PAGE BODY */}
          <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10">
            {activePage === "documents" ||
              activePage === "history" ? (
              <DocumentLibrary
                title={
                  activePage === "history"
                    ? "Writing History"
                    : "My Documents"
                }
                onOpenDocument={handleOpenDocument}
              />
            ) : activePage === "settings" ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8">
                <h2 className="text-2xl font-bold text-slate-900">
                  Settings
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Settings will be available here soon.
                </p>
              </div>
            ) : (
              <>
                {/* PAGE HEADING */}
                <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">

                  <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      <Sparkles size={14} />
                      AI POWERED WRITING
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                      Your ideas,
                      <span className="text-blue-600"> better written.</span>
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
                      Turn your ideas into meaningful content. Generate,
                      review and improve everything in one workspace.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock3 size={15} />
                    Your creative workspace
                  </div>
                </div>

                {/* MAIN GRID */}
                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">

                  {/* LEFT WORKSPACE */}
                  <div className="min-w-0 space-y-6">

                    {/* GENERATOR */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                      <div className="border-b border-slate-100 px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <WandSparkles size={20} />
                          </div>

                          <div>
                            <h2 className="font-semibold text-slate-900">
                              Create new content
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                              Tell us what you want to write.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6 p-6">

                        {/* TOPIC */}
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <label className="text-sm font-semibold text-slate-700">
                              What should we write about?
                            </label>

                            <span className="text-xs text-slate-400">
                              Required
                            </span>
                          </div>

                          <textarea
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Example: The future of artificial intelligence in everyday life..."
                            rows={4}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-7 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                          />

                          <p className="mt-2 text-xs text-slate-400">
                            Tip: Be specific about your topic for better results.
                          </p>
                        </div>

                        {/* SETTINGS */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              Content type
                            </label>

                            <div className="relative">
                              <select
                                value={contentType}
                                onChange={(e) => setContentType(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                              >
                                <option value="blog">Blog article</option>
                                <option value="article">Article</option>
                                <option value="social media post">Social media post</option>
                                <option value="product description">Product description</option>
                                <option value="email">Email</option>
                                <option value="essay">Essay</option>
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={16} />
                            </div>
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              Word count
                            </label>

                            <div className="relative">
                              <select
                                value={wordCount}
                                onChange={(e) => setWordCount(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                              >
                                <option value="300">300 words</option>
                                <option value="500">500 words</option>
                                <option value="1000">1000 words</option>
                                <option value="1500">1500 words</option>
                                <option value="2000">2000 words</option>
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={16} />
                            </div>
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                              Writing tone
                            </label>

                            <div className="relative">
                              <select
                                value={tone}
                                onChange={(e) => setTone(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                              >
                                <option>Conversational</option>
                                <option>Professional</option>
                                <option>Friendly</option>
                                <option>Formal</option>
                                <option>Creative</option>
                                <option>Persuasive</option>
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={16} />
                            </div>
                          </div>
                        </div>

                        {/* ERROR */}
                        {error && (
                          <div className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-600">
                            <AlertCircle size={17} />
                            {error}
                          </div>
                        )}

                        {/* BUTTON */}
                        <button
                          onClick={handleGenerate}
                          disabled={loading}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {loading ? (
                            <>
                              <RefreshCw size={18} className="animate-spin" />
                              Creating your content...
                            </>
                          ) : (
                            <>
                              <Sparkles size={18} />
                              Generate content
                              <ArrowUpRight size={17} />
                            </>
                          )}
                        </button>

                      </div>
                    </section>

                    {/* GENERATED CONTENT */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">

                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <FileText size={20} />
                          </div>

                          <div>
                            <h2 className="font-semibold text-slate-900">
                              Generated document
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                              Your generated content appears here.
                            </p>
                          </div>
                        </div>

                        {content && (
                          <div className="flex flex-wrap items-center gap-2">

                            <button
                              onClick={handleCopy}
                              className="rounded-lg border px-3 py-2 text-xs font-semibold"
                            >
                              {copied ? "Copied!" : "Copy"}
                            </button>

                            <button
                              onClick={() => setIsEditing(!isEditing)}
                              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                            >
                              {isEditing ? "Preview" : "Edit content"}
                            </button>

                            <button
                              onClick={handleSaveDocument}
                              disabled={saving}
                              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                            >
                              {saving ? "Saving..." : "Save changes"}
                            </button>

                          </div>
                        )}
                      </div>

                      <div className="min-h-[300px] p-6 sm:p-8">

                        {!content && !loading && (
                          <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                              <FileText size={28} />
                            </div>

                            <h3 className="font-semibold text-slate-800">
                              Your next great piece starts here.
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                              Enter a topic above and click Generate content.
                              Your finished document will appear here.
                            </p>
                          </div>
                        )}

                        {loading && (
                          <div className="flex min-h-[260px] flex-col items-center justify-center">
                            <RefreshCw size={30} className="animate-spin text-blue-600" />
                            <p className="mt-5 font-semibold text-slate-700">
                              Working on your content...
                            </p>
                            <p className="mt-2 text-sm text-slate-400">
                              This may take a few moments.
                            </p>
                          </div>
                        )}

                        {content && (
                          <div className="space-y-5">

                            {isEditing ? (
                              <>
                                {/* EDITOR */}
                                <textarea
                                  ref={editorRef}
                                  value={content}
                                  onChange={(e) => {
                                    setContent(e.target.value);
                                    setSaved(false);
                                  }}
                                  onSelect={(e) => {
                                    const start = e.target.selectionStart;
                                    const end = e.target.selectionEnd;

                                    setSelectedText(
                                      e.target.value.substring(start, end)
                                    );
                                  }}
                                  className="min-h-[500px] w-full resize-y rounded-xl border border-blue-200 bg-white p-5 text-sm leading-8 text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                                  placeholder="Start writing..."
                                />

                                {/* AI REWRITE TOOLBAR */}
                                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">

                                  <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-800">
                                      AI Writing Assistant
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                      Select text in your document to rewrite it.
                                    </p>
                                  </div>

                                  <select
                                    value={rewriteTone}
                                    onChange={(e) => setRewriteTone(e.target.value)}
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                                  >
                                    <option>Professional</option>
                                    <option>Conversational</option>
                                    <option>Friendly</option>
                                    <option>Formal</option>
                                    <option>Creative</option>
                                    <option>Persuasive</option>
                                  </select>

                                  <button
                                    onClick={handleRewrite}
                                    disabled={rewriting || !selectedText.trim()}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {rewriting ? "Rewriting..." : "✨ AI Rewrite"}
                                  </button>

                                </div>
                              </>
                            ) : (
                              /* PREVIEW */
                              <article className="
        prose prose-slate max-w-none
        prose-headings:font-bold
        prose-headings:tracking-tight
        prose-h1:mb-6
        prose-h1:text-3xl
        prose-h1:text-slate-900
        prose-h2:mt-10
        prose-h2:border-b
        prose-h2:border-slate-200
        prose-h2:pb-3
        prose-h2:text-2xl
        prose-h2:text-slate-900
        prose-h3:mt-7
        prose-h3:text-lg
        prose-h3:text-blue-700
        prose-p:text-[15px]
        prose-p:leading-8
        prose-p:text-slate-600
        prose-strong:font-semibold
        prose-strong:text-slate-900
        prose-li:my-2
        prose-li:text-slate-600
        prose-ul:my-5
        prose-ol:my-5
        prose-hr:my-8
        prose-hr:border-slate-200
      ">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {content}
                                </ReactMarkdown>
                              </article>
                            )}

                          </div>
                        )}
                        </div>
                    </section>
                  </div>

                  {/* RIGHT QUALITY PANEL */}
                  <aside className="space-y-6">

                    {/* QUALITY OVERVIEW */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                      <div className="mb-5 flex items-center justify-between">
                        <div>
                          <h2 className="font-semibold text-slate-900">
                            Content insights
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Quality analysis
                          </p>
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Gauge size={19} />
                        </div>
                      </div>

                      {!quality ? (
                        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
                          <SearchCheck className="mx-auto text-slate-300" size={28} />

                          <p className="mt-3 text-sm font-medium text-slate-600">
                            No analysis yet
                          </p>

                          <p className="mt-1 text-xs leading-5 text-slate-400">
                            Generate content to view its quality insights.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="mb-5 rounded-xl bg-blue-50 p-4">
                            <p className="text-xs font-medium text-blue-700">
                              Overall quality score
                            </p>

                            <div className="mt-2 flex items-end gap-2">
                              <span className="text-4xl font-bold text-blue-700">
                                {quality.overallScore ?? "--"}
                              </span>
                              <span className="mb-1 text-sm text-blue-500">
                                / 100
                              </span>
                            </div>

                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-100">
                              <div
                                className="h-full rounded-full bg-blue-600 transition-all"
                                style={{
                                  width: `${quality.overallScore || 0}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="space-y-4">
                            {qualityItems.map((item) => {
                              const Icon = item.icon;
                              const checked =
                                item.status === "checked" ||
                                item.status === "completed";

                              return (
                                <div
                                  key={item.title}
                                  className="flex items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                                      <Icon size={17} />
                                    </div>

                                    <div>
                                      <p className="text-sm font-medium text-slate-700">
                                        {item.title}
                                      </p>

                                      <p className="mt-0.5 text-[11px] text-slate-400">
                                        {item.description}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-right">
                                    {item.score != null ? (
                                      <span className={`text-sm font-bold ${getScoreColor(item.score)}`}>
                                        {item.score}
                                        {item.title === "AI Detection" ? "%" : "/100"}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-semibold text-slate-400">
                                        {checked ? "N/A" : "Not checked"}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </section>

                    {/* GRAMMAR ISSUES */}
                    {quality?.grammar?.issues?.length > 0 && (
                      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                          <SpellCheck size={18} className="text-amber-500" />
                          <h3 className="text-sm font-semibold text-slate-800">
                            Grammar observations
                          </h3>
                        </div>

                        <div className="space-y-3">
                          {quality.grammar.issues.map((issue, index) => (
                            <div
                              key={index}
                              className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800"
                            >
                              {issue}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* QUICK INFO */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="mb-3 flex items-center gap-2">
                        <ShieldCheck size={18} className="text-emerald-600" />
                        <h3 className="text-sm font-semibold text-slate-800">
                          Quality first
                        </h3>
                      </div>

                      <p className="text-xs leading-6 text-slate-500">
                        Use quality insights to improve your writing.
                        AI detection and plagiarism results should only
                        be displayed when a real analysis service is connected.
                      </p>
                    </section>

                  </aside>
                </div>

                {/* FOOTER */}
                <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-slate-200 py-6 text-xs text-slate-400 sm:flex-row">
                  <p>© 2026 AI Content Writer. Built for better writing.</p>
                  <p>Write smarter. Create better.</p>
                </footer>

              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
        <Sparkles size={21} />
      </div>

      <div>
        <h1 className="text-[15px] font-bold tracking-tight text-slate-900">
          Ink<span className="text-blue-600">Pilot</span>
        </h1>
        <p className="text-[10px] font-medium tracking-widest text-slate-400">
          AI WRITING STUDIO
        </p>
      </div>
    </div>
  );
}

function SidebarLinks({ activePage, onNavigate }) {
  const links = [
    {
      name: "Workspace",
      icon: LayoutDashboard,
      page: "workspace",
    },
    {
      name: "My documents",
      icon: FileText,
      page: "documents",
    },
    {
      name: "History",
      icon: History,
      page: "history",
    },
  ];

  return (
    <div className="mt-9">
      <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400">
        WORKSPACE
      </p>

      <nav className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = activePage === link.page;

          return (
            <button
              key={link.page}
              onClick={() => onNavigate(link.page)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }`}
            >
              <Icon size={18} />
              {link.name}
            </button>
          );
        })}
      </nav>

      <p className="mb-3 mt-9 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400">
        PREFERENCES
      </p>

      <button
        onClick={() => onNavigate("settings")}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${activePage === "settings"
          ? "bg-blue-50 text-blue-700"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          }`}
      >
        <Settings size={18} />
        Settings
      </button>
    </div>
  );
}

export default App;

