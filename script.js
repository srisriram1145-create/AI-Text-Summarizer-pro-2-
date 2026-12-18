const $ = (id) => document.getElementById(id);

const samples = {
  technology: `Artificial intelligence is changing the way people work, learn, and communicate. Modern AI systems can analyse large amounts of information, recognise patterns, and assist people with tasks that once required hours of manual effort. Businesses use these tools to improve customer support, detect unusual activity, and make better decisions. In education, AI can help learners practise skills at their own pace and give teachers useful insights into student progress. However, responsible use is important. AI systems can make mistakes, reflect biases in their training data, and raise questions about privacy. Experts recommend checking important outputs, protecting personal information, and keeping humans involved in high-impact decisions. The most useful future is likely to be one where people and AI work together, with technology supporting human judgement rather than replacing it.`,
  education: `Education is becoming more flexible as digital tools expand access to learning. Online courses, recorded lessons, interactive exercises, and virtual classrooms allow students to study from different places and revisit difficult topics. These tools can support different learning speeds, but technology alone does not guarantee understanding. Students still benefit from clear explanations, regular practice, feedback, and discussion with teachers and peers. Schools and colleges must also consider internet access, device availability, accessibility, and digital safety. A balanced approach combines useful technology with strong teaching methods and opportunities for collaboration. When digital resources are selected carefully, they can make learning more inclusive and help students build skills for a changing world.`,
  climate: `Climate change is a long-term shift in temperatures and weather patterns, driven largely by human activities such as burning fossil fuels. Its effects include rising average temperatures, changing rainfall, melting ice, and more frequent or intense extreme weather in many regions. These changes can affect food production, water supplies, ecosystems, public health, and infrastructure. Reducing greenhouse gas emissions is central to limiting future warming. Governments, businesses, and communities can support this effort through clean energy, energy efficiency, better public transport, forest protection, and thoughtful planning. Adaptation is also necessary because some impacts are already occurring. Effective responses combine scientific evidence, public policy, investment, and individual and community action.`
};

let selectedLength = "medium";
let latestSummary = "";
let historyItems = [];

function wordsOf(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
function splitSentences(text) {
  return (text.match(/[^.!?。！？]+[.!?。！？]?/g) || []).map(s => s.trim()).filter(Boolean);
}
function updateStats() {
  const text = $("sourceText").value;
  const words = wordsOf(text);
  const sentences = splitSentences(text);
  $("wordCount").textContent = `${words} words`;
  $("charCount").textContent = `${text.length} characters`;
  $("readingTime").innerHTML = `${words ? Math.max(1, Math.ceil(words / 200)) : 0} <em>min</em>`;
  $("sentenceCount").textContent = sentences.length;
  $("avgWords").textContent = sentences.length ? Math.round(words / sentences.length) : 0;
  $("metricChars").textContent = text.length;
}

function tokenize(text) {
  return (text.toLowerCase().match(/[a-z0-9']{3,}|[\u0B80-\u0BFF]{2,}/g) || []);
}
function summarize(text, mode) {
  const sentences = splitSentences(text);
  if (sentences.length <= 2) return {summary: text.trim(), points: sentences, keywords: topKeywords(text)};
  const stop = new Set(("the and for are but not you all any can had her was one our out day get has him his how its may new now old see way who did let put say she too use that with this from they will would there their about into than then them these those have been were your what when where which while also such more most some very much many each other only over under after before because through using used").split(" "));
  const freq = {};
  sentences.forEach(sentence => tokenize(sentence).forEach(word => {
    if (!stop.has(word)) freq[word] = (freq[word] || 0) + 1;
  }));
  const max = Math.max(1, ...Object.values(freq));
  const scored = sentences.map((sentence, index) => {
    const terms = tokenize(sentence).filter(w => !stop.has(w));
    const lexical = terms.reduce((sum, word) => sum + (freq[word] || 0) / max, 0) / Math.max(1, Math.sqrt(terms.length));
    const position = index === 0 ? 1.18 : index === sentences.length - 1 ? 1.04 : 1;
    const lengthPenalty = terms.length < 5 ? .65 : terms.length > 45 ? .82 : 1;
    return {sentence, index, score: lexical * position * lengthPenalty};
  });
  const ratio = mode === "short" ? .22 : mode === "detailed" ? .58 : .38;
  const count = Math.min(sentences.length, Math.max(2, Math.ceil(sentences.length * ratio)));
  const chosen = scored.sort((a,b) => b.score - a.score).slice(0, count).sort((a,b) => a.index - b.index);
  return {
    summary: chosen.map(x => x.sentence).join(" "),
    points: chosen.slice(0, 5).map(x => x.sentence),
    keywords: topKeywords(text)
  };
}
function topKeywords(text) {
  const stop = new Set(("the and for are but not you all any can had her was one our out day get has him his how its may new now old see way who did let put say she too use that with this from they will would there their about into than then them these those have been were your what when where which while also such more most some very much many each other only over under after before because through using used").split(" "));
  const freq = {};
  tokenize(text).forEach(w => { if (!stop.has(w)) freq[w] = (freq[w] || 0) + 1; });
  return Object.entries(freq).sort((a,b) => b[1]-a[1]).slice(0,6).map(x => x[0]);
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function generate() {
  const text = $("sourceText").value.trim();
  if (wordsOf(text) < 25) {
    showToast("Add at least 25 words to create a useful summary.");
    $("sourceText").focus();
    return;
  }
  $("emptyState").classList.add("hidden");
  $("resultContent").classList.add("hidden");
  $("loadingState").classList.remove("hidden");
  $("resultBadge").textContent = "ANALYSING";
  $("summarizeBtn").disabled = true;
  setTimeout(() => {
    const result = summarize(text, selectedLength);
    latestSummary = result.summary;
    $("summaryText").textContent = result.summary;
    $("takeawayList").innerHTML = "";
    result.points.forEach(point => {
      const li = document.createElement("li");
      li.textContent = point;
      $("takeawayList").appendChild(li);
    });
    $("keywordList").innerHTML = "";
    result.keywords.forEach(word => {
      const tag = document.createElement("span");
      tag.textContent = word;
      $("keywordList").appendChild(tag);
    });
    const compression = Math.max(1, Math.round((1 - wordsOf(result.summary) / wordsOf(text)) * 100));
    $("compressionLabel").textContent = `${compression}% shorter`;
    $("loadingState").classList.add("hidden");
    $("resultContent").classList.remove("hidden");
    $("resultBadge").textContent = "SUMMARY READY";
    $("summarizeBtn").disabled = false;
    historyItems.unshift({text, summary: result.summary, time: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})});
    historyItems = historyItems.slice(0, 8);
    showToast("Your summary is ready.");
  }, 450);
}
function downloadText() {
  if (!latestSummary) return showToast("Generate a summary first.");
  const blob = new Blob([`SUMMIFY AI — SUMMARY\n\n${latestSummary}\n\nGenerated in the Summify AI browser demo.`], {type:"text/plain"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "summify-summary.txt"; a.click();
  URL.revokeObjectURL(url);
}
$("sourceText").addEventListener("input", updateStats);
$("summarizeBtn").addEventListener("click", generate);
$("clearBtn").addEventListener("click", () => {
  $("sourceText").value = "";
  latestSummary = "";
  $("resultContent").classList.add("hidden");
  $("loadingState").classList.add("hidden");
  $("emptyState").classList.remove("hidden");
  $("resultBadge").textContent = "WAITING FOR TEXT";
  updateStats();
});
$("newSummaryBtn").addEventListener("click", () => $("sourceText").focus());
document.querySelectorAll(".length-option").forEach(button => button.addEventListener("click", () => {
  selectedLength = button.dataset.length;
  document.querySelectorAll(".length-option").forEach(b => b.classList.toggle("selected", b === button));
}));
document.querySelectorAll(".sample-chip").forEach(button => button.addEventListener("click", () => {
  $("sourceText").value = samples[button.dataset.sample];
  updateStats();
  showToast("Sample text added.");
}));
$("fileInput").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast("Please choose a text file under 2 MB."); event.target.value = ""; return; }
  try {
    $("sourceText").value = await file.text();
    updateStats();
    showToast(`${file.name} loaded.`);
  } catch { showToast("Could not read this file."); }
  event.target.value = "";
});
$("copyBtn").addEventListener("click", async () => {
  if (!latestSummary) return;
  try { await navigator.clipboard.writeText(latestSummary); showToast("Summary copied."); }
  catch { showToast("Clipboard access unavailable in this browser."); }
});
$("downloadBtn").addEventListener("click", downloadText);
$("helpBtn").addEventListener("click", () => $("aboutModal").classList.remove("hidden"));
$("closeModal").addEventListener("click", () => $("aboutModal").classList.add("hidden"));
$("modalDone").addEventListener("click", () => $("aboutModal").classList.add("hidden"));
$("aboutModal").addEventListener("click", e => { if (e.target === $("aboutModal")) $("aboutModal").classList.add("hidden"); });
$("historyNav").addEventListener("click", () => {
  if (!historyItems.length) return showToast("No summaries yet. Create your first one!");
  const item = historyItems[0];
  $("sourceText").value = item.text;
  updateStats();
  showToast(`Latest summary from ${item.time} loaded into the editor.`);
});
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("sourceText").focus(); }
});
updateStats();
