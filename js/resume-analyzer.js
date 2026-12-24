/* ==========================================================================
   CareerCompass AI — Browser-Side Resume Analyzer
   Uses PDF.js when available (with offline text-paste fallback).
   Clearly labeled as a basic resume review, NOT a guaranteed ATS score.
   ========================================================================== */

(function (global) {
  "use strict";

  const PDF_WORKER_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

  const SKILL_DICTIONARY = {
    "Programming & Web": [
      "python", "javascript", "typescript", "java", "c++", "c#", "c programming",
      "html", "css", "react", "node.js", "nodejs", "sql", "mysql", "postgresql",
      "mongodb", "rest api", "git", "github", "data structures", "algorithms"
    ],
    "Data, Cloud & AI": [
      "excel", "power bi", "tableau", "pandas", "numpy", "scikit-learn",
      "tensorflow", "pytorch", "machine learning", "deep learning", "nlp",
      "statistics", "etl", "airflow", "spark", "aws", "azure", "gcp", "docker",
      "kubernetes", "terraform", "linux", "ci/cd"
    ],
    "Core & Hardware": [
      "matlab", "simulink", "autocad", "revit", "etap", "pscad", "kicad",
      "pcb", "microcontroller", "stm32", "esp32", "arduino", "arm", "rtos",
      "uart", "spi", "i2c", "can bus", "plc", "scada", "switchgear",
      "transformer", "single line diagram", "sld", "load flow", "circuit"
    ],
    "Soft Skills & Practices": [
      "communication", "teamwork", "leadership", "problem solving",
      "agile", "scrum", "documentation", "testing", "debugging", "presentation"
    ]
  };

  const ACTION_VERBS = [
    "built", "developed", "designed", "implemented", "automated", "analyzed",
    "optimized", "reduced", "improved", "led", "created", "deployed",
    "configured", "simulated", "tested", "engineered", "integrated", "resolved"
  ];

  let inputMode = "pdf"; // pdf | text
  let lastError = "";
  let isProcessing = false;
  let lastSelectedRoleId = "software-developer";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hasTerm(textLower, term) {
    var escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Use loose boundary for symbols like c++ or ci/cd
    if (/[^a-z0-9\s]/i.test(term)) {
      return textLower.indexOf(term.toLowerCase()) !== -1;
    }
    var regex = new RegExp("\\b" + escaped + "\\b", "i");
    return regex.test(textLower);
  }

  function analyzeResumeText(rawText, fileName, targetRoleId) {
    var text = String(rawText || "").replace(/\s+/g, " ").trim();
    var textLower = text.toLowerCase();
    var words = text ? text.split(/\s+/).length : 0;

    // Skills detection grouped by category
    var detectedSkills = {};
    var totalSkillsFound = 0;
    Object.keys(SKILL_DICTIONARY).forEach(function (group) {
      var found = SKILL_DICTIONARY[group].filter(function (skill) {
        return hasTerm(textLower, skill);
      });
      if (found.length > 0) {
        detectedSkills[group] = found;
        totalSkillsFound += found.length;
      }
    });

    // Education signals
    var educationMatches = [];
    var degreePatterns = [
      { label: "B.E / B.Tech", re: /\b(b\.?\s?e\.?|b\.?\s?tech|bachelor of engineering|bachelor of technology)\b/i },
      { label: "B.Sc / BCA / MCA", re: /\b(b\.?\s?sc|bca|mca|m\.?\s?sc|m\.?\s?tech|m\.?\s?e\.?|master of)\b/i },
      { label: "Degree Branch Mentioned", re: /\b(eee|ece|cse|it|electrical|electronics|computer science|information technology|mechanical|civil)\b/i },
      { label: "CGPA / GPA / Percentage", re: /\b(cgpa|gpa|\d\.\d{1,2}\s*\/\s*(10|4)|\d{2}\s*%)\b/i },
      { label: "Graduation Year", re: /\b(201\d|202\d|203\d)\b/ }
    ];
    degreePatterns.forEach(function (p) {
      if (p.re.test(text)) educationMatches.push(p.label);
    });

    // Projects & Experience signals
    var hasProjectsHeading = /\b(projects?|academic projects?|key projects?|portfolio)\b/i.test(text);
    var hasExperienceHeading = /\b(experience|internship|work history|employment|industrial training)\b/i.test(text);
    var hasSkillsHeading = /\b(skills|technical skills|technologies|tools)\b/i.test(text);
    var hasEducationHeading = /\b(education|academic|qualification)\b/i.test(text);
    var hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
    var hasLinks = /\b(github\.com|linkedin\.com|gitlab\.com|portfolio)\b/i.test(text);
    var hasMetrics = /\b\d+(\.\d+)?\s*(?:%|(?:percent|hrs?|hours?|mins?|minutes?|days?|ms|x|users?|clients?|bus|kv|mw)\b)/i.test(text);

    var foundVerbs = ACTION_VERBS.filter(function (v) {
      return hasTerm(textLower, v);
    });

    // Role keyword matching
    var role = global.CareerEngine ? global.CareerEngine.getRoleById(targetRoleId) : null;
    var roleMatched = [];
    var roleMissing = [];
    if (role && Array.isArray(role.keywords)) {
      role.keywords.forEach(function (kw) {
        if (hasTerm(textLower, kw)) roleMatched.push(kw);
        else roleMissing.push(kw);
      });
    }
    var keywordPct = (role && role.keywords.length > 0)
      ? Math.round((roleMatched.length / role.keywords.length) * 100)
      : 0;

    // Practical tips
    var tips = [];
    if (!hasEducationHeading) tips.push("Add a clear 'Education' section heading with degree, branch, institution, and graduation year.");
    if (!hasSkillsHeading) tips.push("Include a dedicated 'Technical Skills' section grouped by languages, tools, and domain knowledge.");
    if (!hasProjectsHeading) tips.push("Add a 'Projects' section highlighting 2–3 hands-on projects with tools used and outcomes.");
    if (!hasMetrics) tips.push("Include measurable outcomes (e.g., '% improvement', 'time saved', 'number of users', or engineering ratings).");
    if (foundVerbs.length < 3) tips.push("Start bullet points with strong action verbs such as Built, Designed, Automated, Analyzed, or Simulated.");
    if (!hasEmail) tips.push("Make sure a readable email address is present in plain text (avoid putting contact details inside images).");
    if (!hasLinks) tips.push("Consider adding links to your GitHub profile, portfolio, or LinkedIn page.");
    if (words < 150) tips.push("Your extracted text is quite short (" + words + " words). Ensure key projects and coursework are clearly described.");
    if (words > 950) tips.push("Your resume is fairly long (" + words + " words). For student/entry-level roles, aim for a concise 1-page summary when possible.");
    if (role && roleMissing.length > 0) {
      tips.push("For " + role.title + ", consider adding genuine experience with: " + roleMissing.slice(0, 5).join(", ") + ".");
    }
    if (tips.length === 0) {
      tips.push("Your resume hits all basic structure and keyword cues in this check. Proofread carefully and tailor bullets to each job description.");
    }

    return {
      fileName: fileName || "Pasted Resume Text",
      targetRoleId: role ? role.id : "",
      targetRoleTitle: role ? role.title : "Selected Role",
      wordCount: words,
      detectedSkills: detectedSkills,
      totalSkillsFound: totalSkillsFound,
      educationMatches: educationMatches,
      checklist: {
        hasEmail: hasEmail,
        hasLinks: hasLinks,
        hasEducationHeading: hasEducationHeading,
        hasSkillsHeading: hasSkillsHeading,
        hasProjectsHeading: hasProjectsHeading,
        hasExperienceHeading: hasExperienceHeading,
        hasMetrics: hasMetrics,
        actionVerbCount: foundVerbs.length
      },
      actionVerbsFound: foundVerbs,
      roleMatched: roleMatched,
      roleMissing: roleMissing,
      keywordMatchPct: keywordPct,
      tips: tips,
      analyzedAt: new Date().toISOString()
    };
  }

  async function extractPdfText(file) {
    if (!global.pdfjsLib) {
      throw new Error("The PDF reader library (PDF.js) could not load right now — you may be offline or behind a network blocker. Switch to the 'Paste Text / .txt' tab to analyze your resume immediately.");
    }
    global.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

    var arrayBuffer = await file.arrayBuffer();
    var loadingTask = global.pdfjsLib.getDocument({ data: arrayBuffer });
    var pdf = await loadingTask.promise;

    var fullText = [];
    for (var pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      var page = await pdf.getPage(pageNum);
      var textContent = await page.getTextContent();
      var pageStr = textContent.items.map(function (item) {
        return item.str;
      }).join(" ");
      fullText.push(pageStr);
    }

    var combined = fullText.join("\n").trim();
    if (!combined || combined.length < 25) {
      throw new Error("No readable text could be extracted from this PDF. It may be a scanned image-only PDF. Try exporting a text-based PDF or use the 'Paste Text / .txt' tab.");
    }
    return combined;
  }

  function render(container, savedSummary, defaultRoleId, callbacks) {
    if (!container) return;
    if (defaultRoleId && !lastSelectedRoleId) lastSelectedRoleId = defaultRoleId;
    var roles = global.CareerEngine ? global.CareerEngine.JOB_ROLES : [];
    if (savedSummary && savedSummary.targetRoleId) {
      lastSelectedRoleId = savedSummary.targetRoleId;
    }

    container.innerHTML =
      '<div class="callout callout-warning mb-3">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
        '<div><strong>Important disclaimer:</strong> This tool performs a <strong>basic browser-side resume review</strong> (keyword &amp; structure check). It is <strong>not a guaranteed ATS score</strong> and never uploads your file to any server.</div>' +
      '</div>' +

      '<div class="card mb-3">' +
        '<div class="card-header" style="flex-wrap:wrap;">' +
          '<div>' +
            '<h2 class="card-title">Upload or Paste Your Resume</h2>' +
            '<p class="card-subtitle">Compare your resume text against a target role to see matched keywords and structure tips.</p>' +
          '</div>' +
          '<div class="tab-row" role="tablist" aria-label="Resume input mode">' +
            '<button type="button" class="tab-btn' + (inputMode === "pdf" ? " active" : "") + '" data-resume-tab="pdf" role="tab" aria-selected="' + (inputMode === "pdf") + '">PDF Upload</button>' +
            '<button type="button" class="tab-btn' + (inputMode === "text" ? " active" : "") + '" data-resume-tab="text" role="tab" aria-selected="' + (inputMode === "text") + '">Paste Text / .txt</button>' +
          '</div>' +
        '</div>' +

        '<div class="form-group mb-2" style="max-width:360px;">' +
          '<label for="resume-target-role">Target Job Role</label>' +
          '<select id="resume-target-role">' +
            roles.map(function (r) {
              return '<option value="' + escapeHtml(r.id) + '"' + (r.id === lastSelectedRoleId ? " selected" : "") + '>' + escapeHtml(r.title) + ' (' + escapeHtml(r.category) + ')</option>';
            }).join("") +
          '</select>' +
        '</div>' +

        (inputMode === "pdf"
          ? '<div class="dropzone" id="resume-dropzone" tabindex="0" role="button" aria-label="Upload PDF resume">' +
              '<input type="file" id="resume-file-input" accept=".pdf,application/pdf" hidden />' +
              '<div class="dropzone-icon" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>' +
              '</div>' +
              '<strong style="color:var(--navy-900);display:block;">' + (isProcessing ? "Extracting text from PDF..." : "Click to choose a PDF file or drag & drop here") + '</strong>' +
              '<p class="small muted mt-1">Accepts text-based .pdf files up to 10 MB. Processed locally in your browser.</p>' +
            '</div>'
          : '<div class="form-group">' +
              '<label for="resume-paste-input">Paste your resume text (or load a .txt file)</label>' +
              '<textarea id="resume-paste-input" placeholder="Paste your Education, Skills, Projects, and Experience sections here..."></textarea>' +
              '<div style="display:flex;gap:0.65rem;flex-wrap:wrap;margin-top:0.5rem;">' +
                '<button type="button" class="btn btn-primary" id="resume-analyze-text-btn">Analyze Resume Text</button>' +
                '<label class="btn btn-outline btn-sm" style="cursor:pointer;">Load .txt File<input type="file" id="resume-txt-input" accept=".txt,text/plain" hidden /></label>' +
              '</div>' +
            '</div>') +

        (lastError
          ? '<div class="callout callout-danger mt-2"><div><strong>Unable to analyze file:</strong> ' + escapeHtml(lastError) + '</div></div>'
          : "") +
      '</div>' +

      (savedSummary ? renderSummaryMarkup(savedSummary) : renderEmptySummary());

    // Bind tab switches
    container.querySelectorAll("[data-resume-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        inputMode = tab.getAttribute("data-resume-tab");
        lastError = "";
        render(container, savedSummary, defaultRoleId, callbacks);
      });
    });

    // Role select
    var roleSelect = container.querySelector("#resume-target-role");
    if (roleSelect) {
      roleSelect.addEventListener("change", function () {
        lastSelectedRoleId = roleSelect.value;
      });
    }

    // PDF Upload bindings
    var dropzone = container.querySelector("#resume-dropzone");
    var fileInput = container.querySelector("#resume-file-input");

    async function handlePdfFile(file) {
      lastError = "";
      if (!file) return;
      var isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (!isPdf) {
        lastError = "Invalid file type. Please upload a .pdf file (you selected '" + file.name + "').";
        render(container, savedSummary, defaultRoleId, callbacks);
        return;
      }
      if (file.size === 0) {
        lastError = "The selected file is empty.";
        render(container, savedSummary, defaultRoleId, callbacks);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        lastError = "File exceeds the 10 MB limit. Please upload a smaller PDF.";
        render(container, savedSummary, defaultRoleId, callbacks);
        return;
      }

      isProcessing = true;
      render(container, savedSummary, defaultRoleId, callbacks);

      try {
        var text = await extractPdfText(file);
        var summary = analyzeResumeText(text, file.name, lastSelectedRoleId);
        isProcessing = false;
        if (callbacks && callbacks.onSaveSummary) {
          callbacks.onSaveSummary(summary);
        }
        render(container, summary, defaultRoleId, callbacks);
      } catch (err) {
        isProcessing = false;
        lastError = err && err.message ? err.message : "Failed to read the PDF file.";
        render(container, savedSummary, defaultRoleId, callbacks);
      }
    }

    if (dropzone && fileInput) {
      dropzone.addEventListener("click", function () { fileInput.click(); });
      dropzone.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fileInput.click();
        }
      });
      fileInput.addEventListener("change", function () {
        if (fileInput.files && fileInput.files[0]) {
          handlePdfFile(fileInput.files[0]);
        }
      });
      ["dragenter", "dragover"].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) {
          e.preventDefault();
          dropzone.classList.add("dragover");
        });
      });
      ["dragleave", "drop"].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) {
          e.preventDefault();
          dropzone.classList.remove("dragover");
        });
      });
      dropzone.addEventListener("drop", function (e) {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          handlePdfFile(e.dataTransfer.files[0]);
        }
      });
    }

    // Text paste bindings
    var analyzeTextBtn = container.querySelector("#resume-analyze-text-btn");
    var pasteInput = container.querySelector("#resume-paste-input");
    if (analyzeTextBtn && pasteInput) {
      analyzeTextBtn.addEventListener("click", function () {
        var text = pasteInput.value.trim();
        if (text.length < 30) {
          lastError = "Please paste at least 30 characters of resume text so we can run a meaningful check.";
          render(container, savedSummary, defaultRoleId, callbacks);
          return;
        }
        lastError = "";
        var summary = analyzeResumeText(text, "Pasted Resume Text", lastSelectedRoleId);
        if (callbacks && callbacks.onSaveSummary) {
          callbacks.onSaveSummary(summary);
        }
        render(container, summary, defaultRoleId, callbacks);
      });
    }

    var txtInput = container.querySelector("#resume-txt-input");
    if (txtInput && pasteInput) {
      txtInput.addEventListener("change", function () {
        var file = txtInput.files && txtInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          pasteInput.value = String(reader.result || "");
        };
        reader.onerror = function () {
          lastError = "Could not read the selected text file.";
          render(container, savedSummary, defaultRoleId, callbacks);
        };
        reader.readAsText(file);
      });
    }

    // Clear summary button
    var clearBtn = container.querySelector("#resume-clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        lastError = "";
        if (callbacks && callbacks.onClearSummary) {
          callbacks.onClearSummary();
        }
        render(container, null, defaultRoleId, callbacks);
      });
    }
  }

  function renderEmptySummary() {
    return (
      '<div class="empty-state">' +
        '<h3>No resume reviewed yet</h3>' +
        '<p>Upload a text-based PDF or paste your resume text above to see detected skills, education cues, project signals, and keyword feedback.</p>' +
      '</div>'
    );
  }

  function renderSummaryMarkup(summary) {
    var dateStr = summary.analyzedAt
      ? new Date(summary.analyzedAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
      : "Recently";

    var checklistItems = [
      { ok: summary.checklist.hasEmail, label: "Readable email address found" },
      { ok: summary.checklist.hasLinks, label: "GitHub / LinkedIn / portfolio link mentioned" },
      { ok: summary.checklist.hasEducationHeading, label: "Education section heading detected" },
      { ok: summary.checklist.hasSkillsHeading, label: "Skills section heading detected" },
      { ok: summary.checklist.hasProjectsHeading, label: "Projects section heading detected" },
      { ok: summary.checklist.hasExperienceHeading, label: "Experience / Internship section detected" },
      { ok: summary.checklist.hasMetrics, label: "Measurable numbers or metrics detected" },
      { ok: summary.checklist.actionVerbCount >= 3, label: "Action verbs used (" + summary.checklist.actionVerbCount + " found)" }
    ];

    var skillGroups = Object.keys(summary.detectedSkills || {});

    return (
      '<div class="card">' +
        '<div class="card-header" style="flex-wrap:wrap;">' +
          '<div>' +
            '<span class="badge badge-navy mb-1">Basic Resume Review — Not an ATS Score</span>' +
            '<h3 class="card-title">' + escapeHtml(summary.fileName) + '</h3>' +
            '<p class="card-subtitle">Target role: ' + escapeHtml(summary.targetRoleTitle) + ' · ' + summary.wordCount + ' words · Reviewed ' + escapeHtml(dateStr) + '</p>' +
          '</div>' +
          '<button type="button" class="btn btn-outline btn-sm" id="resume-clear-btn">Clear Review</button>' +
        '</div>' +

        '<div class="grid-3 mb-3">' +
          '<div class="card" style="background:var(--navy-50);box-shadow:none;">' +
            '<span class="stat-label">Role Keyword Match</span>' +
            '<strong class="stat-value">' + summary.keywordMatchPct + '%</strong>' +
            '<div class="progress-track mt-1"><div class="progress-fill progress-fill-accent" style="width:' + summary.keywordMatchPct + '%"></div></div>' +
            '<span class="xs muted mt-1">' + summary.roleMatched.length + ' of ' + (summary.roleMatched.length + summary.roleMissing.length) + ' keywords found</span>' +
          '</div>' +
          '<div class="card" style="background:var(--navy-50);box-shadow:none;">' +
            '<span class="stat-label">Skills Detected</span>' +
            '<strong class="stat-value">' + summary.totalSkillsFound + '</strong>' +
            '<span class="xs muted mt-1">Across ' + skillGroups.length + ' categories</span>' +
          '</div>' +
          '<div class="card" style="background:var(--navy-50);box-shadow:none;">' +
            '<span class="stat-label">Education Signals</span>' +
            '<strong class="stat-value">' + summary.educationMatches.length + '</strong>' +
            '<span class="xs muted mt-1">' + (summary.educationMatches.length ? escapeHtml(summary.educationMatches.slice(0, 2).join(", ")) : "None detected yet") + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="grid-2">' +
          '<div>' +
            '<h4 class="small mb-1">Matched Keywords (' + escapeHtml(summary.targetRoleTitle) + ')</h4>' +
            '<div class="tag-list mb-2">' +
              (summary.roleMatched.length
                ? summary.roleMatched.map(function (k) { return '<span class="tag tag-match">' + escapeHtml(k) + '</span>'; }).join("")
                : '<span class="xs muted">No role keywords detected yet.</span>') +
            '</div>' +
            '<h4 class="small mb-1">Missing Role Keywords</h4>' +
            '<div class="tag-list">' +
              (summary.roleMissing.length
                ? summary.roleMissing.map(function (k) { return '<span class="tag tag-missing">' + escapeHtml(k) + '</span>'; }).join("")
                : '<span class="tag tag-match">All catalog keywords matched!</span>') +
            '</div>' +
          '</div>' +

          '<div>' +
            '<h4 class="small mb-1">Structure &amp; Quality Checklist</h4>' +
            '<ul class="check-list">' +
              checklistItems.map(function (item) {
                return (
                  '<li>' +
                    '<span class="status-dot ' + (item.ok ? "ok" : "warn") + '"></span>' +
                    '<span>' + escapeHtml(item.label) + '</span>' +
                  '</li>'
                );
              }).join("") +
            '</ul>' +
          '</div>' +
        '</div>' +

        '<div class="mt-3" style="padding-top:1rem;border-top:1px solid var(--border);">' +
          '<h4 class="small mb-1">Detected Skills by Category</h4>' +
          (skillGroups.length
            ? '<div class="grid-2">' +
                skillGroups.map(function (grp) {
                  return (
                    '<div style="padding:0.75rem;border:1px solid var(--border);border-radius:8px;">' +
                      '<strong class="xs" style="color:var(--navy-900);display:block;margin-bottom:0.4rem;">' + escapeHtml(grp) + '</strong>' +
                      '<div class="tag-list">' +
                        summary.detectedSkills[grp].map(function (s) { return '<span class="tag">' + escapeHtml(s) + '</span>'; }).join("") +
                      '</div>' +
                    '</div>'
                  );
                }).join("") +
              '</div>'
            : '<p class="small muted">No skills from our keyword catalog were detected yet.</p>') +
        '</div>' +

        '<div class="mt-3" style="padding-top:1rem;border-top:1px solid var(--border);">' +
          '<h4 class="small mb-1">Improvement Tips</h4>' +
          '<ul class="check-list">' +
            summary.tips.map(function (tip) {
              return '<li><span class="status-dot warn"></span><span>' + escapeHtml(tip) + '</span></li>';
            }).join("") +
          '</ul>' +
        '</div>' +
      '</div>'
    );
  }

  global.ResumeAnalyzer = {
    analyzeResumeText: analyzeResumeText,
    render: render
  };
})(window);
