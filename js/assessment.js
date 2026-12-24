/* ==========================================================================
   CareerCompass AI — Interactive Skill Assessment Module
   4 Categories: Programming, Analytical Thinking, Communication, Technical Knowledge
   ========================================================================== */

(function (global) {
  "use strict";

  const CATEGORIES = [
    "Programming",
    "Analytical Thinking",
    "Communication",
    "Technical Knowledge"
  ];

  const QUESTIONS = [
    // Programming (4)
    {
      id: "p1",
      category: "Programming",
      prompt: "Which data structure is best suited for checking balanced parentheses in an expression?",
      options: ["Queue", "Stack", "Linked List", "Hash Set"],
      answer: 1
    },
    {
      id: "p2",
      category: "Programming",
      prompt: "What is the average time complexity of searching for a key in a well-balanced hash map?",
      options: ["O(n)", "O(n log n)", "O(1)", "O(log n)"],
      answer: 2
    },
    {
      id: "p3",
      category: "Programming",
      prompt: "In SQL, which clause is used to filter grouped results after a GROUP BY operation?",
      options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
      answer: 1
    },
    {
      id: "p4",
      category: "Programming",
      prompt: "Why do developers use Git branches when working on a new feature?",
      options: [
        "To permanently delete older commits",
        "To isolate changes safely before merging into the main branch",
        "To automatically host the project online",
        "To convert source code into machine code"
      ],
      answer: 1
    },

    // Analytical Thinking (4)
    {
      id: "a1",
      category: "Analytical Thinking",
      prompt: "A dataset shows website visits doubled in a week, but total sales stayed flat. What is the strongest first step?",
      options: [
        "Immediately redesign the entire website",
        "Check conversion rate by traffic source and device to locate the drop-off",
        "Ignore the spike and delete the week's records",
        "Double the marketing budget"
      ],
      answer: 1
    },
    {
      id: "a2",
      category: "Analytical Thinking",
      prompt: "Find the next number in the sequence: 3, 6, 12, 24, 48, __",
      options: ["72", "84", "96", "108"],
      answer: 2
    },
    {
      id: "a3",
      category: "Analytical Thinking",
      prompt: "Two sensors monitor the same motor temperature, and one suddenly jumps by 40°C while the other stays normal. What is the most logical hypothesis?",
      options: [
        "The motor cooled down instantaneously",
        "Verify sensor wiring/calibration before shutting down blindly",
        "Average the two numbers and ignore the alert forever",
        "Replace the motor immediately without testing"
      ],
      answer: 1
    },
    {
      id: "a4",
      category: "Analytical Thinking",
      prompt: "If a project finishes in 10 days with 4 people working equally, roughly how many days will 5 people take assuming the work splits evenly?",
      options: ["6 days", "8 days", "9 days", "12.5 days"],
      answer: 1
    },

    // Communication (4)
    {
      id: "c1",
      category: "Communication",
      prompt: "When explaining a technical delay to a non-technical stakeholder, what is the best approach?",
      options: [
        "Share deep stack traces without context",
        "State the impact clearly, give a realistic timeline, and outline the mitigation plan",
        "Wait until the deadline passes before mentioning it",
        "Blame another teammate in a group email"
      ],
      answer: 1
    },
    {
      id: "c2",
      category: "Communication",
      prompt: "Which resume bullet point communicates impact most effectively?",
      options: [
        "Worked on a Python project for college.",
        "Responsible for testing circuits.",
        "Built a Python script that automated CSV reporting, cutting weekly prep time from 3 hours to 20 minutes.",
        "Did database tasks with team members."
      ],
      answer: 2
    },
    {
      id: "c3",
      category: "Communication",
      prompt: "During a code or design review, a colleague points out a flaw in your work. What is the most constructive response?",
      options: [
        "Dismiss the comment because the code currently runs",
        "Thank them, ask clarifying questions if needed, and evaluate the trade-off objectively",
        "Remove them from the next review",
        "Copy-paste their change without understanding why"
      ],
      answer: 1
    },
    {
      id: "c4",
      category: "Communication",
      prompt: "When writing a README for a GitHub project, which element helps a recruiter most?",
      options: [
        "A list of 50 unrelated buzzwords",
        "A clear summary of the problem solved, tech stack, screenshots, and how to run it",
        "Only the project title with no instructions",
        "Raw unformatted terminal logs"
      ],
      answer: 1
    },

    // Technical Knowledge (4)
    {
      id: "t1",
      category: "Technical Knowledge",
      prompt: "In electrical systems, what is the primary purpose of a circuit breaker?",
      options: [
        "To increase supply voltage permanently",
        "To automatically interrupt fault current and protect equipment",
        "To store DC energy like a capacitor",
        "To convert AC power into DC power"
      ],
      answer: 1
    },
    {
      id: "t2",
      category: "Technical Knowledge",
      prompt: "Which protocol is commonly used for short-distance, synchronous, full-duplex communication between a microcontroller and peripherals?",
      options: ["HTTP", "SPI", "SMTP", "DNS"],
      answer: 1
    },
    {
      id: "t3",
      category: "Technical Knowledge",
      prompt: "What does HTTPS add on top of plain HTTP?",
      options: [
        "Faster CSS rendering",
        "Encrypted and authenticated communication using TLS",
        "Automatic SQL database backups",
        "Unlimited browser storage"
      ],
      answer: 1
    },
    {
      id: "t4",
      category: "Technical Knowledge",
      prompt: "In machine learning, what does 'overfitting' mean?",
      options: [
        "The model performs poorly on both training and test data",
        "The model memorizes training noise and generalizes poorly to unseen data",
        "The dataset has too few columns to plot",
        "The training script runs too fast"
      ],
      answer: 1
    }
  ];

  const IMPROVEMENT_TIPS = {
    Programming: {
      low: "Focus on core fundamentals: loops, functions, arrays/maps, SQL JOINs, and daily Git commits. Practice 2–3 small problems each week.",
      mid: "Strengthen problem-solving speed with hash maps, stacks, CTEs/window functions in SQL, and clean modular code.",
      high: "Strong programming baseline. Push further with automated unit tests, code reviews, and building end-to-end projects."
    },
    "Analytical Thinking": {
      low: "Practice breaking ambiguous problems into smaller hypotheses. Work through basic case studies, logic puzzles, and root-cause checklists.",
      mid: "Develop structured troubleshooting: verify data quality first, check trends before conclusions, and document assumptions.",
      high: "Solid analytical reasoning. Apply it to A/B tests, engineering trade-off studies, and system debugging."
    },
    Communication: {
      low: "Practice writing concise 1-paragraph project summaries using Action + Tool + Measurable Result. Keep READMEs structured.",
      mid: "Improve stakeholder updates by leading with the key takeaway, impact, and next steps before diving into technical details.",
      high: "Strong communication habits. Leverage this by presenting project demos, technical write-ups, and mentoring peers."
    },
    "Technical Knowledge": {
      low: "Review core fundamentals across circuits/hardware protocols (for core tracks) and HTTP/TLS/ML basics (for software tracks).",
      mid: "Connect theory to practice by building small labs—such as a REST API, microcontroller driver, or circuit simulation.",
      high: "Well-rounded technical base. Deepen specialization in your chosen career roadmap's Intermediate and Advanced stages."
    }
  };

  let session = {
    mode: "intro", // intro | quiz | results
    currentIndex: 0,
    answers: {}
  };

  function getLevelLabel(pct) {
    if (pct >= 85) return { label: "Strong", cls: "badge-success", bar: "progress-fill-success" };
    if (pct >= 65) return { label: "Proficient", cls: "badge-accent", bar: "progress-fill-accent" };
    if (pct >= 40) return { label: "Developing", cls: "badge-warning", bar: "progress-fill-warning" };
    return { label: "Foundational", cls: "badge-danger", bar: "progress-fill-warning" };
  }

  function calculateResults(answers) {
    const categoryScores = {};
    CATEGORIES.forEach(function (cat) {
      const qs = QUESTIONS.filter(function (q) { return q.category === cat; });
      let correct = 0;
      qs.forEach(function (q) {
        if (Number(answers[q.id]) === q.answer) {
          correct += 1;
        }
      });
      const pct = Math.round((correct / qs.length) * 100);
      const tier = pct >= 75 ? "high" : pct >= 50 ? "mid" : "low";
      categoryScores[cat] = {
        correct: correct,
        total: qs.length,
        percentage: pct,
        tip: IMPROVEMENT_TIPS[cat][tier]
      };
    });

    const totalCorrect = QUESTIONS.reduce(function (sum, q) {
      return sum + (Number(answers[q.id]) === q.answer ? 1 : 0);
    }, 0);
    const overallPercentage = Math.round((totalCorrect / QUESTIONS.length) * 100);

    const weakest = CATEGORIES.slice().sort(function (a, b) {
      return categoryScores[a].percentage - categoryScores[b].percentage;
    })[0];

    const strongest = CATEGORIES.slice().sort(function (a, b) {
      return categoryScores[b].percentage - categoryScores[a].percentage;
    })[0];

    return {
      totalCorrect: totalCorrect,
      totalQuestions: QUESTIONS.length,
      overallPercentage: overallPercentage,
      categoryScores: categoryScores,
      strongestCategory: strongest,
      weakestCategory: weakest,
      completedAt: new Date().toISOString()
    };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function render(container, savedResult, callbacks) {
    if (!container) return;

    // If user has a saved result and hasn't explicitly started a fresh quiz, show results
    if (session.mode === "intro" && savedResult && savedResult.categoryScores) {
      session.mode = "results";
    }

    if (session.mode === "results" && savedResult && savedResult.categoryScores) {
      renderResults(container, savedResult, callbacks);
      return;
    }

    if (session.mode === "quiz") {
      renderQuiz(container, callbacks);
      return;
    }

    renderIntro(container, callbacks);
  }

  function renderIntro(container, callbacks) {
    container.innerHTML =
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<span class="badge badge-navy mb-1">16 Multiple-Choice Questions</span>' +
            '<h2 class="card-title">Career Readiness Skill Assessment</h2>' +
            '<p class="card-subtitle">Measure your current baseline across four core engineering &amp; IT dimensions.</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-4 mt-2">' +
          CATEGORIES.map(function (cat) {
            return (
              '<div class="card" style="background:var(--navy-50);box-shadow:none;">' +
                '<strong class="small" style="color:var(--navy-900);">' + escapeHtml(cat) + '</strong>' +
                '<p class="xs muted mt-1">4 questions</p>' +
              '</div>'
            );
          }).join("") +
        '</div>' +
        '<div class="callout mt-3">' +
          '<div><strong>How scoring works:</strong> Each correct answer counts equally toward its category score and overall percentage. After submitting, you will see category breakdowns and tailored improvement tips saved in <code>localStorage</code>.</div>' +
        '</div>' +
        '<div class="mt-3" style="display:flex;gap:0.75rem;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary btn-lg" id="assessment-start-btn">Start Assessment</button>' +
          '<button type="button" class="btn btn-outline btn-lg" data-nav="advisor">Go to Career Advisor</button>' +
        '</div>' +
      '</div>';

    var startBtn = container.querySelector("#assessment-start-btn");
    if (startBtn) {
      startBtn.addEventListener("click", function () {
        session.mode = "quiz";
        session.currentIndex = 0;
        session.answers = {};
        renderQuiz(container, callbacks);
      });
    }
  }

  function renderQuiz(container, callbacks) {
    var q = QUESTIONS[session.currentIndex];
    var total = QUESTIONS.length;
    var answeredCount = Object.keys(session.answers).length;
    var pct = Math.round(((session.currentIndex + 1) / total) * 100);
    var letters = ["A", "B", "C", "D"];

    container.innerHTML =
      '<div class="card quiz-question-card">' +
        '<div class="quiz-header-bar">' +
          '<div>' +
            '<span class="badge badge-accent">' + escapeHtml(q.category) + '</span>' +
            '<span class="small muted" style="margin-left:0.6rem;">Question ' + (session.currentIndex + 1) + ' of ' + total + '</span>' +
          '</div>' +
          '<span class="small muted">' + answeredCount + ' / ' + total + ' answered</span>' +
        '</div>' +
        '<div class="progress-track"><div class="progress-fill progress-fill-accent" style="width:' + pct + '%"></div></div>' +
        '<div class="quiz-question-text">' + escapeHtml(q.prompt) + '</div>' +
        '<div class="quiz-options" role="radiogroup" aria-label="Answer options">' +
          q.options.map(function (opt, idx) {
            var isSelected = Number(session.answers[q.id]) === idx;
            return (
              '<button type="button" class="quiz-option' + (isSelected ? " selected" : "") + '" data-opt-index="' + idx + '" role="radio" aria-checked="' + isSelected + '">' +
                '<span class="quiz-option-letter">' + letters[idx] + '</span>' +
                '<span>' + escapeHtml(opt) + '</span>' +
              '</button>'
            );
          }).join("") +
        '</div>' +
        '<div id="quiz-validation-msg" class="field-error mt-2" hidden></div>' +
        '<div class="quiz-dots" aria-label="Question navigator">' +
          QUESTIONS.map(function (item, idx) {
            var cls = "quiz-dot";
            if (idx === session.currentIndex) cls += " current";
            else if (session.answers[item.id] !== undefined) cls += " answered";
            return '<button type="button" class="' + cls + '" data-jump-index="' + idx + '" aria-label="Go to question ' + (idx + 1) + '">' + (idx + 1) + '</button>';
          }).join("") +
        '</div>' +
        '<div class="quiz-nav-row">' +
          '<button type="button" class="btn btn-outline" id="quiz-prev-btn"' + (session.currentIndex === 0 ? " disabled" : "") + '>&larr; Previous</button>' +
          '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-outline btn-sm" id="quiz-cancel-btn">Cancel</button>' +
            (session.currentIndex < total - 1
              ? '<button type="button" class="btn btn-primary" id="quiz-next-btn">Next &rarr;</button>'
              : '<button type="button" class="btn btn-accent" id="quiz-submit-btn">Submit Assessment</button>') +
          '</div>' +
        '</div>' +
      '</div>';

    container.querySelectorAll("[data-opt-index]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        session.answers[q.id] = Number(btn.getAttribute("data-opt-index"));
        renderQuiz(container, callbacks);
      });
    });

    container.querySelectorAll("[data-jump-index]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        session.currentIndex = Number(btn.getAttribute("data-jump-index"));
        renderQuiz(container, callbacks);
      });
    });

    var prevBtn = container.querySelector("#quiz-prev-btn");
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (session.currentIndex > 0) {
          session.currentIndex -= 1;
          renderQuiz(container, callbacks);
        }
      });
    }

    var nextBtn = container.querySelector("#quiz-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (session.currentIndex < total - 1) {
          session.currentIndex += 1;
          renderQuiz(container, callbacks);
        }
      });
    }

    var cancelBtn = container.querySelector("#quiz-cancel-btn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", function () {
        session.mode = "intro";
        render(container, callbacks.getSavedResult ? callbacks.getSavedResult() : null, callbacks);
      });
    }

    var submitBtn = container.querySelector("#quiz-submit-btn");
    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        var unansweredIndex = QUESTIONS.findIndex(function (item) {
          return session.answers[item.id] === undefined;
        });
        if (unansweredIndex !== -1) {
          var msg = container.querySelector("#quiz-validation-msg");
          if (msg) {
            msg.hidden = false;
            msg.textContent = "Please answer all questions before submitting. Unanswered: Question " + (unansweredIndex + 1) + ".";
          }
          if (callbacks && callbacks.onToast) {
            callbacks.onToast("Please answer Question " + (unansweredIndex + 1) + " before submitting.", "warning");
          }
          return;
        }
        var result = calculateResults(session.answers);
        session.mode = "results";
        if (callbacks && callbacks.onSaveResult) {
          callbacks.onSaveResult(result, Object.assign({}, session.answers));
        }
        renderResults(container, result, callbacks);
      });
    }
  }

  function renderResults(container, result, callbacks) {
    var overallTier = getLevelLabel(result.overallPercentage);
    var dateStr = result.completedAt
      ? new Date(result.completedAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
      : "Recently";

    container.innerHTML =
      '<div class="grid-2">' +
        '<div class="card">' +
          '<span class="badge ' + overallTier.cls + ' mb-1">' + overallTier.label + ' Baseline</span>' +
          '<h2 class="card-title">Assessment Results</h2>' +
          '<p class="card-subtitle">Completed on ' + escapeHtml(dateStr) + '</p>' +
          '<div style="display:flex;align-items:baseline;gap:0.75rem;margin-top:1.1rem;">' +
            '<span style="font-size:2.6rem;font-weight:700;color:var(--navy-900);line-height:1;">' + result.overallPercentage + '%</span>' +
            '<span class="muted small">' + result.totalCorrect + ' of ' + result.totalQuestions + ' correct</span>' +
          '</div>' +
          '<div class="progress-track mt-2"><div class="progress-fill ' + overallTier.bar + '" style="width:' + result.overallPercentage + '%"></div></div>' +
          '<div class="grid-2 mt-3">' +
            '<div style="padding:0.75rem;border-radius:8px;background:var(--success-bg);border:1px solid var(--success-border);">' +
              '<span class="xs" style="color:var(--success);font-weight:600;">Strongest Area</span>' +
              '<strong class="small" style="display:block;color:var(--navy-900);margin-top:0.15rem;">' + escapeHtml(result.strongestCategory) + '</strong>' +
            '</div>' +
            '<div style="padding:0.75rem;border-radius:8px;background:var(--warning-bg);border:1px solid var(--warning-border);">' +
              '<span class="xs" style="color:var(--warning);font-weight:600;">Priority Focus</span>' +
              '<strong class="small" style="display:block;color:var(--navy-900);margin-top:0.15rem;">' + escapeHtml(result.weakestCategory) + '</strong>' +
            '</div>' +
          '</div>' +
          '<div class="mt-3" style="display:flex;gap:0.65rem;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-primary" id="assessment-retake-btn">Retake Assessment</button>' +
            '<button type="button" class="btn btn-outline" data-nav="roadmap">Open Roadmap</button>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<h3 class="card-title mb-2">Score Breakdown</h3>' +
          '<div style="display:flex;flex-direction:column;gap:1rem;">' +
            CATEGORIES.map(function (cat) {
              var info = result.categoryScores[cat];
              var tier = getLevelLabel(info.percentage);
              return (
                '<div class="score-bar-row">' +
                  '<div class="score-bar-label">' +
                    '<span>' + escapeHtml(cat) + '</span>' +
                    '<span><strong>' + info.percentage + '%</strong> <span class="muted xs">(' + info.correct + '/' + info.total + ')</span></span>' +
                  '</div>' +
                  '<div class="progress-track"><div class="progress-fill ' + tier.bar + '" style="width:' + info.percentage + '%"></div></div>' +
                '</div>'
              );
            }).join("") +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card mt-3">' +
        '<h3 class="card-title">Personalized Improvement Suggestions</h3>' +
        '<p class="card-subtitle mb-2">Actionable steps based on your score in each category.</p>' +
        '<div class="grid-2">' +
          CATEGORIES.map(function (cat) {
            var info = result.categoryScores[cat];
            var tier = getLevelLabel(info.percentage);
            return (
              '<div style="padding:1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--bg);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.45rem;">' +
                  '<strong class="small" style="color:var(--navy-900);">' + escapeHtml(cat) + '</strong>' +
                  '<span class="badge ' + tier.cls + '">' + info.percentage + '%</span>' +
                '</div>' +
                '<p class="small secondary">' + escapeHtml(info.tip) + '</p>' +
              '</div>'
            );
          }).join("") +
        '</div>' +
      '</div>';

    var retakeBtn = container.querySelector("#assessment-retake-btn");
    if (retakeBtn) {
      retakeBtn.addEventListener("click", function () {
        session.mode = "quiz";
        session.currentIndex = 0;
        session.answers = {};
        renderQuiz(container, callbacks);
      });
    }
  }

  function resetSession() {
    session = {
      mode: "intro",
      currentIndex: 0,
      answers: {}
    };
  }

  global.SkillAssessment = {
    CATEGORIES: CATEGORIES,
    QUESTIONS: QUESTIONS,
    render: render,
    resetSession: resetSession
  };
})(window);
