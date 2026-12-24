/* ==========================================================================
   CareerCompass AI — Main Application Controller & localStorage State
   Hash-based routing for full GitHub Pages compatibility.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "careercompass_state_v1";

  const VALID_VIEWS = [
    "landing",
    "dashboard",
    "advisor",
    "assessment",
    "resume",
    "roadmap",
    "explorer"
  ];

  const VIEW_META = {
    dashboard: { title: "Dashboard", subtitle: "Your personal career guidance overview" },
    advisor: { title: "Career Advisor", subtitle: "Transparent rule-based career recommendations" },
    assessment: { title: "Skill Assessment", subtitle: "Evaluate programming, analytical, communication & technical fundamentals" },
    resume: { title: "Resume Analyzer", subtitle: "Basic browser-side keyword & structure review" },
    roadmap: { title: "Career Roadmap", subtitle: "Track Beginner, Intermediate, and Advanced milestones" },
    explorer: { title: "Job Role Explorer", subtitle: "Search and compare 8 IT & core engineering career paths" }
  };

  function createDefaultState() {
    return {
      profile: {
        name: "",
        degree: "",
        experience: "Beginner",
        goal: "Both",
        interests: [],
        skills: [],
        updatedAt: null
      },
      recommendations: [],
      assessmentResult: null,
      resumeSummary: null,
      roadmapProgress: {}, // { roleId: { milestoneId: true } }
      activeRoadmapRoleId: "software-developer"
    };
  }

  let state = loadState();
  let currentView = "landing";
  let explorerFilters = {
    search: "",
    category: "All",
    degree: "All",
    sort: "default"
  };

  // Draft state for Career Advisor form so toggling chips preserves unsaved input
  let advisorDraft = null;
  let currentUser = null;
  let isCloudLoading = false;
  let isAuthBusy = false;

  function isCloudActive() {
    return Boolean(
      currentUser &&
      window.SupabaseConfig &&
      window.SupabaseConfig.isConfigured() &&
      window.DBService
    );
  }

  function updateCloudStatusUI() {
    var dot = document.getElementById("storage-status-dot");
    var text = document.getElementById("storage-status-text");
    var authLabel = document.getElementById("sidebar-auth-label");
    var landingBtn = document.getElementById("landing-signin-btn");
    var mobileBtn = document.getElementById("landing-mobile-signin-btn");
    var report = window.SupabaseConfig && window.SupabaseConfig.getConfigReport
      ? window.SupabaseConfig.getConfigReport()
      : { status: "not_configured", reason: "" };
    var configured = report.status === "configured";

    if (dot && text) {
      dot.classList.remove("synced", "local");
      if (currentUser && configured) {
        dot.classList.add("synced");
        text.textContent = isCloudLoading ? "Syncing with Supabase..." : "Synced: " + (currentUser.email || "Account");
      } else if (configured) {
        dot.classList.add("local");
        text.textContent = "Not signed in (local mode)";
      } else if (report.status === "sdk_missing") {
        dot.classList.add("local");
        text.textContent = "Supabase SDK unavailable (local)";
      } else if (report.status === "invalid_url") {
        dot.classList.add("local");
        text.textContent = "Invalid Supabase URL (local)";
      } else if (report.status === "invalid_key") {
        dot.classList.add("local");
        text.textContent = "Invalid Supabase key (local)";
      } else {
        dot.classList.add("local");
        text.textContent = "Local mode (Supabase pending)";
      }
    }

    if (authLabel) {
      authLabel.textContent = currentUser ? "Sign Out" : "Sign In / Sync";
    }
    if (landingBtn) {
      landingBtn.textContent = currentUser ? "Dashboard" : "Sign In";
    }
    if (mobileBtn) {
      mobileBtn.textContent = currentUser ? "Dashboard" : "Sign In";
    }
  }

  async function loadCloudData(user) {
    if (!user || !window.DBService || !window.SupabaseConfig.isConfigured()) return;
    isCloudLoading = true;
    updateCloudStatusUI();

    try {
      var results = await Promise.all([
        window.DBService.getProfile(user.id),
        window.DBService.getLatestAssessment(user.id),
        window.DBService.getRecommendations(user.id),
        window.DBService.getRoadmaps(user.id),
        window.DBService.getLatestResumeAnalysis(user.id)
      ]);

      var profileRes = results[0];
      var assessRes = results[1];
      var recRes = results[2];
      var mapRes = results[3];
      var resumeRes = results[4];

      if (profileRes.ok && profileRes.data) {
        var edu = profileRes.data.education || {};
        state.profile = {
          name: profileRes.data.full_name || "",
          degree: edu.degree || "",
          experience: edu.experience || "Beginner",
          goal: edu.goal || "Both",
          interests: Array.isArray(profileRes.data.interests) ? profileRes.data.interests : [],
          skills: Array.isArray(profileRes.data.skills) ? profileRes.data.skills : [],
          updatedAt: profileRes.data.updated_at || null
        };
      }

      if (assessRes.ok && assessRes.data && assessRes.data.result) {
        state.assessmentResult = assessRes.data.result;
      }

      if (recRes.ok && Array.isArray(recRes.data) && recRes.data.length > 0) {
        state.recommendations = recRes.data.map(function (row) {
          var det = row.recommendation_details || {};
          return {
            roleId: row.career_role,
            score: Number(row.match_score || 0),
            matchedCount: Number(det.matchedCount || 0)
          };
        });
        state.activeRoadmapRoleId = state.recommendations[0].roleId || state.activeRoadmapRoleId;
      }

      if (mapRes.ok && Array.isArray(mapRes.data)) {
        var nextProgress = {};
        mapRes.data.forEach(function (row) {
          if (row.career_role && row.milestones && typeof row.milestones === "object") {
            nextProgress[row.career_role] = row.milestones;
          }
        });
        state.roadmapProgress = nextProgress;
      }

      if (resumeRes.ok && resumeRes.data && resumeRes.data.analysis_result) {
        state.resumeSummary = resumeRes.data.analysis_result;
      }

      advisorDraft = null;
      saveState();
      updateTopbarProfile();
      renderCurrentView();
    } catch (_err) {
      showToast("Signed in, but could not refresh all cloud data right now.", "warning");
    } finally {
      isCloudLoading = false;
      updateCloudStatusUI();
    }
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      var parsed = JSON.parse(raw);
      var defaults = createDefaultState();
      return {
        profile: Object.assign({}, defaults.profile, parsed.profile || {}),
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
        assessmentResult: parsed.assessmentResult || null,
        resumeSummary: parsed.resumeSummary || null,
        roadmapProgress: parsed.roadmapProgress && typeof parsed.roadmapProgress === "object" ? parsed.roadmapProgress : {},
        activeRoadmapRoleId: parsed.activeRoadmapRoleId || "software-developer"
      };
    } catch (_err) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      showToast("Could not save to localStorage (storage may be full or blocked).", "danger");
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "toast" + (type ? " toast-" + type : "");
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function getInitials(name) {
    var clean = String(name || "").trim();
    if (!clean) return "CC";
    var parts = clean.split(/\s+/).slice(0, 2);
    return parts.map(function (p) { return p.charAt(0).toUpperCase(); }).join("");
  }

  function getRoleProgress(roleId) {
    var role = window.CareerEngine.getRoleById(roleId);
    if (!role) return { completed: 0, total: 0, percentage: 0 };
    var total = window.CareerEngine.getTotalMilestones(role);
    var saved = state.roadmapProgress[roleId] || {};
    var completed = 0;
    Object.keys(role.roadmap).forEach(function (stage) {
      role.roadmap[stage].forEach(function (m) {
        if (saved[m.id]) completed += 1;
      });
    });
    var percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed: completed, total: total, percentage: percentage };
  }

  function getOverallRoadmapProgress() {
    var total = 0;
    var completed = 0;
    window.CareerEngine.JOB_ROLES.forEach(function (role) {
      var rp = getRoleProgress(role.id);
      total += rp.total;
      completed += rp.completed;
    });
    return {
      completed: completed,
      total: total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  function updateTopbarProfile() {
    var avatar = document.getElementById("topbar-avatar");
    var nameEl = document.getElementById("topbar-user-name");
    var degreeEl = document.getElementById("topbar-user-degree");
    if (!avatar || !nameEl || !degreeEl) return;

    avatar.textContent = getInitials(state.profile.name);
    nameEl.textContent = state.profile.name ? state.profile.name : "Student Profile";
    degreeEl.textContent = state.profile.degree ? state.profile.degree + " · " + state.profile.experience : "Set degree & skills";
  }

  function closeMobileSidebar() {
    var sidebar = document.getElementById("sidebar");
    var backdrop = document.getElementById("sidebar-backdrop");
    var toggleBtn = document.getElementById("sidebar-toggle-btn");
    if (sidebar) sidebar.classList.remove("open");
    if (backdrop) backdrop.hidden = true;
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
  }

  function openMobileSidebar() {
    var sidebar = document.getElementById("sidebar");
    var backdrop = document.getElementById("sidebar-backdrop");
    var toggleBtn = document.getElementById("sidebar-toggle-btn");
    if (sidebar) sidebar.classList.add("open");
    if (backdrop) backdrop.hidden = false;
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "true");
  }

  function navigate(view, options) {
    var target = VALID_VIEWS.indexOf(view) !== -1 ? view : "landing";
    currentView = target;

    if (!options || !options.fromHash) {
      if (window.location.hash !== "#" + target) {
        window.location.hash = "#" + target;
      }
    }

    var landingShell = document.getElementById("landing-shell");
    var appShell = document.getElementById("app-shell");
    var mobileMenu = document.getElementById("landing-mobile-menu");
    if (mobileMenu) mobileMenu.hidden = true;

    closeMobileSidebar();

    if (target === "landing") {
      landingShell.hidden = false;
      appShell.hidden = true;
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    landingShell.hidden = true;
    appShell.hidden = false;

    // Update topbar title & subtitle
    var meta = VIEW_META[target] || VIEW_META.dashboard;
    document.getElementById("topbar-title").textContent = meta.title;
    document.getElementById("topbar-subtitle").textContent = meta.subtitle;
    updateTopbarProfile();

    // Update sidebar active link
    document.querySelectorAll(".sidebar .nav-item[data-nav]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-nav") === target);
    });

    // Toggle views
    document.querySelectorAll(".app-view").forEach(function (sec) {
      sec.hidden = sec.id !== "view-" + target;
    });

    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function renderCurrentView() {
    switch (currentView) {
      case "dashboard":
        renderDashboard();
        break;
      case "advisor":
        renderAdvisor();
        break;
      case "assessment":
        renderAssessment();
        break;
      case "resume":
        renderResume();
        break;
      case "roadmap":
        renderRoadmap();
        break;
      case "explorer":
        renderExplorer();
        break;
      default:
        break;
    }
  }

  /* ========================================================================
     1. DASHBOARD
     ======================================================================== */
  function renderDashboard() {
    var container = document.getElementById("view-dashboard");
    var hasProfile = Boolean(state.profile.degree);
    var activeRp = getRoleProgress(state.activeRoadmapRoleId);
    var overallRp = getOverallRoadmapProgress();
    var activeRole = window.CareerEngine.getRoleById(state.activeRoadmapRoleId) || window.CareerEngine.JOB_ROLES[0];
    var topRecs = state.recommendations.slice(0, 3);
    var assessment = state.assessmentResult;
    var resume = state.resumeSummary;

    var welcomeName = state.profile.name ? ", " + escapeHtml(state.profile.name) : "";

    container.innerHTML =
      '<div class="welcome-banner">' +
        '<div>' +
          '<h2>Welcome back' + welcomeName + '</h2>' +
          '<p>' + (hasProfile
            ? "Degree: " + escapeHtml(state.profile.degree) + " · Goal: " + escapeHtml(state.profile.goal === "Both" ? "IT & Core Engineering" : state.profile.goal) + " · Level: " + escapeHtml(state.profile.experience)
            : "Complete your Career Advisor profile to unlock personalized role recommendations.") + '</p>' +
        '</div>' +
        '<div class="welcome-actions">' +
          '<button type="button" class="btn btn-primary" data-nav="advisor">' + (hasProfile ? "Update Profile" : "Set Up Profile") + '</button>' +
          '<button type="button" class="btn btn-outline-light" data-nav="roadmap">Open Roadmap</button>' +
        '</div>' +
      '</div>' +

      '<div class="grid-4 mb-3">' +
        '<div class="card stat-card">' +
          '<span class="stat-label">Skills Added</span>' +
          '<strong class="stat-value">' + state.profile.skills.length + '</strong>' +
          '<span class="stat-foot">' + (state.profile.interests.length) + ' interest area(s)</span>' +
        '</div>' +
        '<div class="card stat-card">' +
          '<span class="stat-label">Assessment Score</span>' +
          '<strong class="stat-value">' + (assessment ? assessment.overallPercentage + "%" : "—") + '</strong>' +
          '<span class="stat-foot">' + (assessment ? assessment.totalCorrect + "/" + assessment.totalQuestions + " correct" : "Not taken yet") + '</span>' +
        '</div>' +
        '<div class="card stat-card">' +
          '<span class="stat-label">Active Roadmap</span>' +
          '<strong class="stat-value">' + activeRp.percentage + '%</strong>' +
          '<span class="stat-foot">' + activeRp.completed + "/" + activeRp.total + " in " + escapeHtml(activeRole.title) + '</span>' +
        '</div>' +
        '<div class="card stat-card">' +
          '<span class="stat-label">Resume Review</span>' +
          '<strong class="stat-value">' + (resume ? resume.keywordMatchPct + "%" : "—") + '</strong>' +
          '<span class="stat-foot">' + (resume ? "Keyword match (" + escapeHtml(resume.targetRoleTitle) + ")" : "No resume reviewed") + '</span>' +
        '</div>' +
      '</div>' +

      '<div class="dashboard-split">' +
        '<div style="display:flex;flex-direction:column;gap:1.25rem;">' +
          '<div class="card">' +
            '<div class="card-header">' +
              '<div>' +
                '<h3 class="card-title">Career Recommendations</h3>' +
                '<p class="card-subtitle">Generated by our transparent rule-based matching engine</p>' +
              '</div>' +
              '<button type="button" class="text-link" data-nav="advisor">View All &rarr;</button>' +
            '</div>' +
            (topRecs.length
              ? '<div class="rec-mini-list">' +
                  topRecs.map(function (rec) {
                    var role = window.CareerEngine.getRoleById(rec.roleId);
                    if (!role) return "";
                    return (
                      '<div class="rec-mini-item">' +
                        '<div>' +
                          '<strong>' + escapeHtml(role.title) + '</strong>' +
                          '<small>' + escapeHtml(role.category) + ' · ' + rec.matchedCount + ' core skills matched</small>' +
                        '</div>' +
                        '<div style="display:flex;align-items:center;gap:0.65rem;">' +
                          '<span class="badge badge-accent">' + rec.score + '% match</span>' +
                          '<button type="button" class="btn btn-outline btn-sm" data-open-roadmap="' + escapeHtml(role.id) + '">Roadmap</button>' +
                        '</div>' +
                      '</div>'
                    );
                  }).join("") +
                '</div>'
              : '<div class="empty-state">' +
                  '<p>No career recommendations yet. Tell us your degree, interests, and skills to generate transparent role matches.</p>' +
                  '<button type="button" class="btn btn-primary btn-sm" data-nav="advisor">Open Career Advisor</button>' +
                '</div>') +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header">' +
              '<div>' +
                '<h3 class="card-title">Learning Progress</h3>' +
                '<p class="card-subtitle">Current focus: ' + escapeHtml(activeRole.title) + '</p>' +
              '</div>' +
              '<button type="button" class="text-link" data-nav="roadmap">Continue &rarr;</button>' +
            '</div>' +
            '<div class="score-bar-row mb-2">' +
              '<div class="score-bar-label"><span>' + escapeHtml(activeRole.title) + ' Roadmap</span><span><strong>' + activeRp.completed + '</strong> / ' + activeRp.total + ' milestones (' + activeRp.percentage + '%)</span></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + activeRp.percentage + '%"></div></div>' +
            '</div>' +
            '<div class="score-bar-row">' +
              '<div class="score-bar-label"><span>All 8 Roadmaps Combined</span><span><strong>' + overallRp.completed + '</strong> / ' + overallRp.total + ' milestones (' + overallRp.percentage + '%)</span></div>' +
              '<div class="progress-track"><div class="progress-fill progress-fill-success" style="width:' + overallRp.percentage + '%"></div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex;flex-direction:column;gap:1.25rem;">' +
          '<div class="card">' +
            '<h3 class="card-title mb-2">Quick Actions</h3>' +
            '<div class="quick-actions-grid">' +
              '<button type="button" class="quick-action-btn" data-nav="advisor">' +
                '<strong>Career Advisor</strong><span>Match your profile</span>' +
              '</button>' +
              '<button type="button" class="quick-action-btn" data-nav="assessment">' +
                '<strong>Skill Quiz</strong><span>16 MCQ check</span>' +
              '</button>' +
              '<button type="button" class="quick-action-btn" data-nav="resume">' +
                '<strong>Resume Review</strong><span>Upload PDF / text</span>' +
              '</button>' +
              '<button type="button" class="quick-action-btn" data-nav="explorer">' +
                '<strong>Explore Roles</strong><span>Filter 8 roles</span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header">' +
              '<h3 class="card-title">Skills Overview</h3>' +
              '<button type="button" class="text-link" data-nav="advisor">Edit</button>' +
            '</div>' +
            (state.profile.skills.length
              ? '<div class="tag-list">' +
                  state.profile.skills.map(function (skill) {
                    return '<span class="tag">' + escapeHtml(skill) + '</span>';
                  }).join("") +
                '</div>'
              : '<p class="small muted">No skills added yet. Add your current technical and soft skills in the Career Advisor.</p>') +
          '</div>' +
        '</div>' +
      '</div>';

    container.querySelectorAll("[data-open-roadmap]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeRoadmapRoleId = btn.getAttribute("data-open-roadmap");
        saveState();
        navigate("roadmap");
      });
    });
  }

  /* ========================================================================
     2. AI CAREER ADVISOR (Transparent Rule-Based Engine)
     ======================================================================== */
  function initAdvisorDraft() {
    advisorDraft = {
      name: state.profile.name || "",
      degree: state.profile.degree || "",
      experience: state.profile.experience || "Beginner",
      goal: state.profile.goal || "Both",
      interests: state.profile.interests.slice(),
      skills: state.profile.skills.slice()
    };
  }

  function renderAdvisor() {
    var container = document.getElementById("view-advisor");
    if (!advisorDraft) initAdvisorDraft();

    var results = state.profile.degree
      ? window.CareerEngine.recommendCareers(state.profile)
      : [];

    container.innerHTML =
      '<div class="callout mb-3">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>' +
        '<div><strong>Transparent Rule-Based Engine:</strong> Recommendations are calculated locally using explicit weights (Degree 25%, Interests 25%, Skills 35%, Goal 15%) — no live AI API or external server is used.</div>' +
      '</div>' +

      '<form id="advisor-form" class="card mb-3" novalidate>' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Your Career Profile</h2>' +
            '<p class="card-subtitle">Tell us your background to rank IT and core engineering career matches.</p>' +
          '</div>' +
          '<button type="button" class="btn btn-outline btn-sm" id="advisor-clear-form-btn">Clear Form</button>' +
        '</div>' +

        '<div class="form-grid">' +
          '<div class="form-group">' +
            '<label for="advisor-name">Your Name <span class="muted xs">(optional)</span></label>' +
            '<input type="text" id="advisor-name" placeholder="e.g., Priya Sharma" value="' + escapeHtml(advisorDraft.name) + '" />' +
          '</div>' +

          '<div class="form-group">' +
            '<label for="advisor-degree">Degree / Branch <span style="color:var(--danger);">*</span></label>' +
            '<select id="advisor-degree" required>' +
              '<option value="">Select your degree</option>' +
              window.CareerEngine.DEGREES.map(function (d) {
                return '<option value="' + escapeHtml(d.value) + '"' + (advisorDraft.degree === d.value ? " selected" : "") + '>' + escapeHtml(d.label) + '</option>';
              }).join("") +
            '</select>' +
            '<span class="field-error" id="err-degree" hidden>Please select your degree branch.</span>' +
          '</div>' +

          '<div class="form-group">' +
            '<label for="advisor-goal">Career Goal</label>' +
            '<select id="advisor-goal">' +
              '<option value="Both"' + (advisorDraft.goal === "Both" ? " selected" : "") + '>Open to Both IT &amp; Core Engineering</option>' +
              '<option value="IT & Software"' + (advisorDraft.goal === "IT & Software" ? " selected" : "") + '>IT &amp; Software Careers</option>' +
              '<option value="Core Engineering"' + (advisorDraft.goal === "Core Engineering" ? " selected" : "") + '>Core Engineering Careers</option>' +
            '</select>' +
          '</div>' +

          '<div class="form-group">' +
            '<label for="advisor-experience">Current Level</label>' +
            '<select id="advisor-experience">' +
              '<option value="Beginner"' + (advisorDraft.experience === "Beginner" ? " selected" : "") + '>Beginner (Student / Exploring)</option>' +
              '<option value="Intermediate"' + (advisorDraft.experience === "Intermediate" ? " selected" : "") + '>Intermediate (Projects / Internships)</option>' +
              '<option value="Job Ready"' + (advisorDraft.experience === "Job Ready" ? " selected" : "") + '>Job Ready (Final Year / Graduate)</option>' +
            '</select>' +
          '</div>' +

          '<div class="form-group form-group-full">' +
            '<span class="field-label">Interests <span style="color:var(--danger);">*</span> <span class="muted xs">(pick at least 1)</span></span>' +
            '<div class="chip-group" id="advisor-interests-group">' +
              window.CareerEngine.INTEREST_OPTIONS.map(function (item) {
                var sel = advisorDraft.interests.indexOf(item) !== -1;
                return '<button type="button" class="chip-option' + (sel ? " selected" : "") + '" data-interest="' + escapeHtml(item) + '" aria-pressed="' + sel + '">' + escapeHtml(item) + '</button>';
              }).join("") +
            '</div>' +
            '<span class="field-error" id="err-interests" hidden>Please choose at least one interest area.</span>' +
          '</div>' +

          '<div class="form-group form-group-full">' +
            '<span class="field-label">Current Skills <span class="muted xs">(select any or add your own)</span></span>' +
            '<div class="chip-group" id="advisor-skills-group">' +
              window.CareerEngine.SKILL_OPTIONS.map(function (skill) {
                var sel = advisorDraft.skills.indexOf(skill) !== -1;
                return '<button type="button" class="chip-option' + (sel ? " selected" : "") + '" data-skill="' + escapeHtml(skill) + '" aria-pressed="' + sel + '">' + escapeHtml(skill) + '</button>';
              }).join("") +
              advisorDraft.skills.filter(function (s) {
                return window.CareerEngine.SKILL_OPTIONS.indexOf(s) === -1;
              }).map(function (custom) {
                return '<button type="button" class="chip-option selected" data-skill="' + escapeHtml(custom) + '" aria-pressed="true" title="Click to remove">' + escapeHtml(custom) + ' &times;</button>';
              }).join("") +
            '</div>' +
            '<div class="inline-add-row">' +
              '<input type="text" id="advisor-custom-skill" placeholder="Add a custom skill (e.g., React, ETAP, Verilog)" />' +
              '<button type="button" class="btn btn-outline" id="advisor-add-skill-btn">Add Skill</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="mt-3" style="display:flex;gap:0.75rem;flex-wrap:wrap;">' +
          '<button type="submit" class="btn btn-primary btn-lg">Get Career Recommendations</button>' +
          '<button type="button" class="btn btn-outline btn-lg" data-nav="assessment">Take Skill Assessment</button>' +
        '</div>' +
      '</form>' +

      '<div id="advisor-results-section">' +
        (results.length
          ? '<div class="card-header" style="margin-bottom:0.85rem;">' +
              '<div>' +
                '<h3 class="card-title">Top Career Matches for ' + escapeHtml(state.profile.degree) + '</h3>' +
                '<p class="card-subtitle">Showing all 8 roles ranked transparently from highest to lowest rule score.</p>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:1rem;">' +
              results.map(function (rec, idx) {
                var badgeCls = idx === 0 ? "badge-success" : idx < 3 ? "badge-accent" : "badge-navy";
                return (
                  '<article class="card recommendation-card">' +
                    '<div class="rec-header">' +
                      '<div>' +
                        '<div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">' +
                          '<span class="badge ' + badgeCls + '">#' + (idx + 1) + ' Recommendation</span>' +
                          '<span class="badge badge-navy">' + escapeHtml(rec.role.category) + '</span>' +
                        '</div>' +
                        '<h3 class="card-title" style="font-size:1.15rem;">' + escapeHtml(rec.role.title) + '</h3>' +
                        '<p class="small secondary mt-1">' + escapeHtml(rec.role.description) + '</p>' +
                      '</div>' +
                      '<div class="rec-score-box">' +
                        '<div class="rec-score-value">' + rec.score + '%</div>' +
                        '<span class="xs muted">rule match</span>' +
                      '</div>' +
                    '</div>' +

                    '<div class="small muted">Score breakdown: Degree <strong>' + rec.breakdown.degree + '/25</strong> · Interests <strong>' + rec.breakdown.interests + '/25</strong> · Skills <strong>' + rec.breakdown.skills + '/35</strong> · Goal <strong>' + rec.breakdown.goal + '/15</strong></div>' +

                    '<div>' +
                      '<strong class="xs" style="color:var(--navy-900);display:block;margin-bottom:0.3rem;">Why this matches your profile:</strong>' +
                      '<ul class="rec-reasons">' +
                        rec.reasons.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join("") +
                      '</ul>' +
                    '</div>' +

                    '<div class="grid-2">' +
                      '<div>' +
                        '<strong class="xs" style="color:var(--navy-900);display:block;margin-bottom:0.35rem;">Matched Skills</strong>' +
                        '<div class="tag-list">' +
                          (rec.matchedSkills.length
                            ? rec.matchedSkills.map(function (s) { return '<span class="tag tag-match">' + escapeHtml(s) + '</span>'; }).join("")
                            : '<span class="xs muted">None yet</span>') +
                        '</div>' +
                      '</div>' +
                      '<div>' +
                        '<strong class="xs" style="color:var(--navy-900);display:block;margin-bottom:0.35rem;">Skills to Build Next</strong>' +
                        '<div class="tag-list">' +
                          (rec.missingSkills.length
                            ? rec.missingSkills.map(function (s) { return '<span class="tag tag-missing">' + escapeHtml(s) + '</span>'; }).join("")
                            : '<span class="tag tag-match">All core skills covered!</span>') +
                        '</div>' +
                      '</div>' +
                    '</div>' +

                    '<div>' +
                      '<strong class="xs" style="color:var(--navy-900);display:block;margin-bottom:0.35rem;">Free Learning Resources</strong>' +
                      '<div class="resource-list">' +
                        rec.role.resources.map(function (res) {
                          return '<a class="resource-link" href="' + escapeHtml(res.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(res.title) + ' &#8599;</a>';
                        }).join("") +
                      '</div>' +
                    '</div>' +

                    '<div class="role-card-actions">' +
                      '<button type="button" class="btn btn-primary btn-sm" data-open-roadmap="' + escapeHtml(rec.role.id) + '">Start Roadmap</button>' +
                      '<button type="button" class="btn btn-outline btn-sm" data-open-role="' + escapeHtml(rec.role.id) + '">Full Role Details</button>' +
                    '</div>' +
                  '</article>'
                );
              }).join("") +
            '</div>'
          : '<div class="empty-state">' +
              '<h3>Ready for your personalized matches</h3>' +
              '<p>Select your degree and at least one interest above, then click <strong>Get Career Recommendations</strong> to see ranked results.</p>' +
            '</div>') +
      '</div>';

    // Keep text fields synced into advisorDraft
    var nameInput = container.querySelector("#advisor-name");
    var degreeSelect = container.querySelector("#advisor-degree");
    var goalSelect = container.querySelector("#advisor-goal");
    var expSelect = container.querySelector("#advisor-experience");

    if (nameInput) nameInput.addEventListener("input", function () { advisorDraft.name = nameInput.value; });
    if (degreeSelect) degreeSelect.addEventListener("change", function () { advisorDraft.degree = degreeSelect.value; });
    if (goalSelect) goalSelect.addEventListener("change", function () { advisorDraft.goal = goalSelect.value; });
    if (expSelect) expSelect.addEventListener("change", function () { advisorDraft.experience = expSelect.value; });

    // Interest chips
    container.querySelectorAll("[data-interest]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var val = chip.getAttribute("data-interest");
        var idx = advisorDraft.interests.indexOf(val);
        if (idx === -1) advisorDraft.interests.push(val);
        else advisorDraft.interests.splice(idx, 1);
        renderAdvisor();
      });
    });

    // Skill chips
    container.querySelectorAll("[data-skill]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var val = chip.getAttribute("data-skill");
        var idx = advisorDraft.skills.indexOf(val);
        if (idx === -1) advisorDraft.skills.push(val);
        else advisorDraft.skills.splice(idx, 1);
        renderAdvisor();
      });
    });

    // Add custom skill
    var customInput = container.querySelector("#advisor-custom-skill");
    var addSkillBtn = container.querySelector("#advisor-add-skill-btn");
    function addCustomSkill() {
      if (!customInput) return;
      var val = customInput.value.trim();
      if (!val) return;
      var exists = advisorDraft.skills.some(function (s) { return s.toLowerCase() === val.toLowerCase(); });
      if (!exists) {
        advisorDraft.skills.push(val);
        showToast("Added skill: " + val, "success");
      }
      customInput.value = "";
      renderAdvisor();
    }
    if (addSkillBtn) addSkillBtn.addEventListener("click", addCustomSkill);
    if (customInput) {
      customInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          addCustomSkill();
        }
      });
    }

    // Clear form
    var clearFormBtn = container.querySelector("#advisor-clear-form-btn");
    if (clearFormBtn) {
      clearFormBtn.addEventListener("click", function () {
        advisorDraft = { name: "", degree: "", experience: "Beginner", goal: "Both", interests: [], skills: [] };
        renderAdvisor();
      });
    }

    // Submit form with validation
    var form = container.querySelector("#advisor-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var errDegree = container.querySelector("#err-degree");
        var errInterests = container.querySelector("#err-interests");
        var valid = true;

        advisorDraft.name = nameInput ? nameInput.value.trim() : "";
        advisorDraft.degree = degreeSelect ? degreeSelect.value : "";
        advisorDraft.goal = goalSelect ? goalSelect.value : "Both";
        advisorDraft.experience = expSelect ? expSelect.value : "Beginner";

        if (!advisorDraft.degree) {
          valid = false;
          if (degreeSelect) degreeSelect.classList.add("invalid");
          if (errDegree) errDegree.hidden = false;
        } else {
          if (degreeSelect) degreeSelect.classList.remove("invalid");
          if (errDegree) errDegree.hidden = true;
        }

        if (advisorDraft.interests.length === 0) {
          valid = false;
          if (errInterests) errInterests.hidden = false;
        } else {
          if (errInterests) errInterests.hidden = true;
        }

        if (!valid) {
          showToast("Please select your degree and at least one interest.", "warning");
          return;
        }

        state.profile = {
          name: advisorDraft.name,
          degree: advisorDraft.degree,
          experience: advisorDraft.experience,
          goal: advisorDraft.goal,
          interests: advisorDraft.interests.slice(),
          skills: advisorDraft.skills.slice(),
          updatedAt: new Date().toISOString()
        };

        var recs = window.CareerEngine.recommendCareers(state.profile);
        state.recommendations = recs.map(function (r) {
          return {
            roleId: r.role.id,
            score: r.score,
            matchedCount: r.matchedSkills.length
          };
        });
        if (recs.length > 0) {
          state.activeRoadmapRoleId = recs[0].role.id;
        }
        saveState();
        updateTopbarProfile();
        showToast("Profile saved! Generated " + recs.length + " career recommendations.", "success");
        if (isCloudActive()) {
          window.DBService.upsertProfile(currentUser.id, currentUser.email, state.profile).then(function (r) {
            if (!r.ok) showToast("Profile cloud sync failed: " + r.error, "danger");
          });
          window.DBService.saveRecommendations(currentUser.id, recs).then(function (r) {
            if (!r.ok) showToast("Recommendations sync failed: " + r.error, "danger");
          });
          window.DBService.logProgress(currentUser.id, "Updated Career Advisor profile", "completed");
        }
        renderAdvisor();

        var resultsSec = document.getElementById("advisor-results-section");
        if (resultsSec) resultsSec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // Bind roadmap & role modal buttons
    container.querySelectorAll("[data-open-roadmap]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeRoadmapRoleId = btn.getAttribute("data-open-roadmap");
        saveState();
        navigate("roadmap");
      });
    });
    container.querySelectorAll("[data-open-role]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openRoleModal(btn.getAttribute("data-open-role"));
      });
    });
  }

  /* ========================================================================
     3. SKILL ASSESSMENT
     ======================================================================== */
  function renderAssessment() {
    var container = document.getElementById("view-assessment");
    window.SkillAssessment.render(container, state.assessmentResult, {
      getSavedResult: function () { return state.assessmentResult; },
      onSaveResult: function (result, rawAnswers) {
        state.assessmentResult = result;
        saveState();
        showToast("Assessment completed and saved!", "success");
        if (isCloudActive()) {
          window.DBService.saveAssessment(currentUser.id, result, rawAnswers).then(function (r) {
            if (!r.ok) showToast("Assessment cloud sync failed: " + r.error, "danger");
          });
          window.DBService.logProgress(currentUser.id, "Completed Skill Assessment (" + result.overallPercentage + "%)", "completed");
        }
      },
      onToast: showToast
    });
  }

  /* ========================================================================
     4. RESUME ANALYZER
     ======================================================================== */
  function renderResume() {
    var container = document.getElementById("view-resume");
    window.ResumeAnalyzer.render(
      container,
      state.resumeSummary,
      state.activeRoadmapRoleId,
      {
        onSaveSummary: function (summary) {
          state.resumeSummary = summary;
          saveState();
          showToast("Resume review completed and saved.", "success");
          if (isCloudActive()) {
            window.DBService.saveResumeAnalysis(currentUser.id, summary).then(function (r) {
              if (!r.ok) showToast("Resume cloud sync failed: " + r.error, "danger");
            });
            window.DBService.logProgress(currentUser.id, "Reviewed resume: " + summary.fileName, "completed");
          }
        },
        onClearSummary: function () {
          state.resumeSummary = null;
          saveState();
          showToast("Cleared saved resume review.", "success");
          if (isCloudActive()) {
            window.DBService.deleteResumeAnalysis(currentUser.id).then(function (r) {
              if (!r.ok) showToast("Resume clear failed in cloud: " + r.error, "danger");
            });
          }
        }
      }
    );
  }

  /* ========================================================================
     5. CAREER ROADMAP
     ======================================================================== */
  function renderRoadmap() {
    var container = document.getElementById("view-roadmap");
    var roles = window.CareerEngine.JOB_ROLES;
    var role = window.CareerEngine.getRoleById(state.activeRoadmapRoleId) || roles[0];
    var savedForRole = state.roadmapProgress[role.id] || {};
    var rp = getRoleProgress(role.id);
    var stages = ["Beginner", "Intermediate", "Advanced"];

    container.innerHTML =
      '<div class="card mb-3">' +
        '<div class="roadmap-controls">' +
          '<div class="form-group" style="min-width:260px;flex:1;max-width:420px;">' +
            '<label for="roadmap-role-select">Choose Career Roadmap</label>' +
            '<select id="roadmap-role-select">' +
              roles.map(function (r) {
                var prog = getRoleProgress(r.id);
                return '<option value="' + escapeHtml(r.id) + '"' + (r.id === role.id ? " selected" : "") + '>' + escapeHtml(r.title) + ' (' + prog.percentage + '% done)</option>';
              }).join("") +
            '</select>' +
          '</div>' +
          '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-outline btn-sm" id="roadmap-role-details-btn">Role Details</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="roadmap-reset-role-btn">Reset This Roadmap</button>' +
          '</div>' +
        '</div>' +

        '<div class="mt-3">' +
          '<div class="score-bar-label mb-1">' +
            '<span><strong>' + escapeHtml(role.title) + '</strong> — ' + escapeHtml(role.timeline) + '</span>' +
            '<span><strong>' + rp.completed + ' / ' + rp.total + '</strong> milestones (' + rp.percentage + '%)</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill ' + (rp.percentage === 100 ? "progress-fill-success" : "progress-fill-accent") + '" style="width:' + rp.percentage + '%"></div></div>' +
        '</div>' +
      '</div>' +

      '<div style="display:flex;flex-direction:column;gap:1.25rem;">' +
        stages.map(function (stage, sIdx) {
          var milestones = role.roadmap[stage] || [];
          var stageDone = milestones.filter(function (m) { return Boolean(savedForRole[m.id]); }).length;
          var stagePct = milestones.length > 0 ? Math.round((stageDone / milestones.length) * 100) : 0;
          var stageBadge = sIdx === 0 ? "badge-navy" : sIdx === 1 ? "badge-accent" : "badge-success";

          return (
            '<div class="card roadmap-stage-card">' +
              '<div class="card-header" style="margin-bottom:0;">' +
                '<div>' +
                  '<span class="badge ' + stageBadge + ' mb-1">Stage ' + (sIdx + 1) + '</span>' +
                  '<h3 class="card-title">' + escapeHtml(stage) + '</h3>' +
                '</div>' +
                '<div style="text-align:right;min-width:110px;">' +
                  '<strong class="small" style="color:var(--navy-900);">' + stageDone + ' / ' + milestones.length + ' done</strong>' +
                  '<div class="progress-track mt-1"><div class="progress-fill ' + (stagePct === 100 ? "progress-fill-success" : "") + '" style="width:' + stagePct + '%"></div></div>' +
                '</div>' +
              '</div>' +
              '<div class="milestone-list">' +
                milestones.map(function (m) {
                  var checked = Boolean(savedForRole[m.id]);
                  return (
                    '<label class="milestone-item' + (checked ? " completed" : "") + '">' +
                      '<input type="checkbox" data-milestone-id="' + escapeHtml(m.id) + '"' + (checked ? " checked" : "") + ' />' +
                      '<div>' +
                        '<div class="milestone-title">' + escapeHtml(m.title) + '</div>' +
                        '<div class="milestone-meta">' + escapeHtml(m.detail) + '</div>' +
                      '</div>' +
                    '</label>'
                  );
                }).join("") +
              '</div>' +
            '</div>'
          );
        }).join("") +
      '</div>' +

      '<div class="card mt-3">' +
        '<h3 class="card-title mb-2">Recommended Free Resources for ' + escapeHtml(role.title) + '</h3>' +
        '<div class="resource-list">' +
          role.resources.map(function (res) {
            return '<a class="resource-link" href="' + escapeHtml(res.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(res.title) + ' &#8599;</a>';
          }).join("") +
        '</div>' +
      '</div>';

    var roleSelect = container.querySelector("#roadmap-role-select");
    if (roleSelect) {
      roleSelect.addEventListener("change", function () {
        state.activeRoadmapRoleId = roleSelect.value;
        saveState();
        renderRoadmap();
      });
    }

    var detailsBtn = container.querySelector("#roadmap-role-details-btn");
    if (detailsBtn) {
      detailsBtn.addEventListener("click", function () {
        openRoleModal(role.id);
      });
    }

    var resetBtn = container.querySelector("#roadmap-reset-role-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        delete state.roadmapProgress[role.id];
        saveState();
        showToast("Reset progress for " + role.title + ".", "success");
        if (isCloudActive()) {
          window.DBService.upsertRoadmap(currentUser.id, role.id, {}, 0).then(function (r) {
            if (!r.ok) showToast("Roadmap reset sync failed: " + r.error, "danger");
          });
          window.DBService.logProgress(currentUser.id, "Reset " + role.title + " roadmap", "reset");
        }
        renderRoadmap();
      });
    }

    container.querySelectorAll("[data-milestone-id]").forEach(function (checkbox) {
      checkbox.addEventListener("change", function () {
        var mId = checkbox.getAttribute("data-milestone-id");
        if (!state.roadmapProgress[role.id]) state.roadmapProgress[role.id] = {};
        if (checkbox.checked) state.roadmapProgress[role.id][mId] = true;
        else delete state.roadmapProgress[role.id][mId];
        saveState();
        if (isCloudActive()) {
          var nextRp = getRoleProgress(role.id);
          window.DBService.upsertRoadmap(
            currentUser.id,
            role.id,
            state.roadmapProgress[role.id],
            nextRp.percentage
          ).then(function (r) {
            if (!r.ok) showToast("Roadmap sync failed: " + r.error, "danger");
          });
          if (checkbox.checked) {
            window.DBService.logProgress(currentUser.id, "Completed milestone in " + role.title, "completed");
          }
        }
        renderRoadmap();
      });
    });
  }

  /* ========================================================================
     6. JOB ROLE EXPLORER
     ======================================================================== */
  function renderExplorer() {
    var container = document.getElementById("view-explorer");
    var roles = window.CareerEngine.JOB_ROLES.slice();

    // Filter
    var q = explorerFilters.search.trim().toLowerCase();
    var filtered = roles.filter(function (role) {
      if (explorerFilters.category !== "All" && role.category !== explorerFilters.category) {
        return false;
      }
      if (explorerFilters.degree !== "All" && role.degrees.indexOf(explorerFilters.degree) === -1) {
        return false;
      }
      if (q) {
        var hay = (
          role.title + " " +
          role.category + " " +
          role.description + " " +
          role.requiredSkills.join(" ") + " " +
          role.tools.join(" ")
        ).toLowerCase();
        return hay.indexOf(q) !== -1;
      }
      return true;
    });

    if (explorerFilters.sort === "alpha") {
      filtered.sort(function (a, b) { return a.title.localeCompare(b.title); });
    } else if (explorerFilters.sort === "category") {
      filtered.sort(function (a, b) {
        return a.category.localeCompare(b.category) || a.title.localeCompare(b.title);
      });
    }

    container.innerHTML =
      '<div class="card mb-3">' +
        '<div class="filter-bar">' +
          '<div class="form-group">' +
            '<label for="explorer-search">Search Roles or Skills</label>' +
            '<input type="search" id="explorer-search" placeholder="e.g., Python, AutoCAD, Cloud, Embedded..." value="' + escapeHtml(explorerFilters.search) + '" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label for="explorer-category">Track</label>' +
            '<select id="explorer-category">' +
              '<option value="All"' + (explorerFilters.category === "All" ? " selected" : "") + '>All Tracks</option>' +
              '<option value="IT & Software"' + (explorerFilters.category === "IT & Software" ? " selected" : "") + '>IT &amp; Software</option>' +
              '<option value="Core Engineering"' + (explorerFilters.category === "Core Engineering" ? " selected" : "") + '>Core Engineering</option>' +
              '<option value="Hybrid"' + (explorerFilters.category === "Hybrid" ? " selected" : "") + '>Hybrid</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label for="explorer-degree">Degree</label>' +
            '<select id="explorer-degree">' +
              '<option value="All"' + (explorerFilters.degree === "All" ? " selected" : "") + '>All Degrees</option>' +
              window.CareerEngine.DEGREES.map(function (d) {
                return '<option value="' + escapeHtml(d.value) + '"' + (explorerFilters.degree === d.value ? " selected" : "") + '>' + escapeHtml(d.value) + '</option>';
              }).join("") +
            '</select>' +
          '</div>' +
          '<button type="button" class="btn btn-outline" id="explorer-clear-filters-btn">Clear Filters</button>' +
        '</div>' +
        '<div class="mt-2" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">' +
          '<span class="small muted">Showing <strong>' + filtered.length + '</strong> of ' + roles.length + ' job roles</span>' +
          '<div style="display:flex;align-items:center;gap:0.5rem;">' +
            '<label for="explorer-sort" class="xs muted" style="font-weight:500;">Sort:</label>' +
            '<select id="explorer-sort" style="width:auto;padding:0.35rem 0.6rem;font-size:0.82rem;">' +
              '<option value="default"' + (explorerFilters.sort === "default" ? " selected" : "") + '>Recommended Order</option>' +
              '<option value="alpha"' + (explorerFilters.sort === "alpha" ? " selected" : "") + '>A – Z</option>' +
              '<option value="category"' + (explorerFilters.sort === "category" ? " selected" : "") + '>By Track</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
      '</div>' +

      (filtered.length
        ? '<div class="grid-2">' +
            filtered.map(function (role) {
              var rp = getRoleProgress(role.id);
              return (
                '<article class="card role-card">' +
                  '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">' +
                    '<span class="badge ' + (role.category === "Core Engineering" ? "badge-warning" : role.category === "Hybrid" ? "badge-accent" : "badge-navy") + '">' + escapeHtml(role.category) + '</span>' +
                    (rp.completed > 0 ? '<span class="badge badge-success">' + rp.percentage + '% roadmap</span>' : "") +
                  '</div>' +
                  '<div>' +
                    '<h3 class="card-title" style="font-size:1.12rem;">' + escapeHtml(role.title) + '</h3>' +
                    '<p class="xs muted mt-1">' + escapeHtml(role.timeline) + '</p>' +
                  '</div>' +
                  '<p class="role-card-desc">' + escapeHtml(role.description) + '</p>' +
                  '<div>' +
                    '<strong class="xs" style="color:var(--navy-900);display:block;margin-bottom:0.35rem;">Required Skills</strong>' +
                    '<div class="tag-list">' +
                      role.requiredSkills.map(function (s) { return '<span class="tag">' + escapeHtml(s) + '</span>'; }).join("") +
                    '</div>' +
                  '</div>' +
                  '<div class="role-card-actions">' +
                    '<button type="button" class="btn btn-primary btn-sm" data-open-role="' + escapeHtml(role.id) + '">View Details</button>' +
                    '<button type="button" class="btn btn-outline btn-sm" data-open-roadmap="' + escapeHtml(role.id) + '">Open Roadmap</button>' +
                  '</div>' +
                '</article>'
              );
            }).join("") +
          '</div>'
        : '<div class="empty-state">' +
            '<h3>No matching roles found</h3>' +
            '<p>Try a broader search term or clear the track and degree filters to view all 8 roles.</p>' +
            '<button type="button" class="btn btn-primary btn-sm" id="explorer-empty-reset-btn">Show All Roles</button>' +
          '</div>');

    var searchEl = container.querySelector("#explorer-search");
    var catEl = container.querySelector("#explorer-category");
    var degEl = container.querySelector("#explorer-degree");
    var sortEl = container.querySelector("#explorer-sort");
    var clearBtn = container.querySelector("#explorer-clear-filters-btn");
    var emptyResetBtn = container.querySelector("#explorer-empty-reset-btn");

    if (searchEl) {
      searchEl.addEventListener("input", function () {
        explorerFilters.search = searchEl.value;
        var pos = searchEl.selectionStart || searchEl.value.length;
        renderExplorer();
        var nextInput = document.getElementById("explorer-search");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    if (catEl) {
      catEl.addEventListener("change", function () {
        explorerFilters.category = catEl.value;
        renderExplorer();
      });
    }
    if (degEl) {
      degEl.addEventListener("change", function () {
        explorerFilters.degree = degEl.value;
        renderExplorer();
      });
    }
    if (sortEl) {
      sortEl.addEventListener("change", function () {
        explorerFilters.sort = sortEl.value;
        renderExplorer();
      });
    }
    function resetFilters() {
      explorerFilters = { search: "", category: "All", degree: "All", sort: "default" };
      renderExplorer();
    }
    if (clearBtn) clearBtn.addEventListener("click", resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetFilters);

    container.querySelectorAll("[data-open-role]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openRoleModal(btn.getAttribute("data-open-role"));
      });
    });
    container.querySelectorAll("[data-open-roadmap]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeRoadmapRoleId = btn.getAttribute("data-open-roadmap");
        saveState();
        navigate("roadmap");
      });
    });
  }

  /* ========================================================================
     MODALS: Role Detail & Reset Data
     ======================================================================== */
  function openRoleModal(roleId) {
    var role = window.CareerEngine.getRoleById(roleId);
    if (!role) return;

    document.getElementById("role-modal-category").textContent = role.category;
    document.getElementById("role-modal-title").textContent = role.title;

    var body = document.getElementById("role-modal-body");
    body.innerHTML =
      '<p class="secondary">' + escapeHtml(role.description) + '</p>' +
      '<div class="grid-2">' +
        '<div>' +
          '<h4 class="small mb-1">Typical Responsibilities</h4>' +
          '<ul class="rec-reasons">' +
            role.responsibilities.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join("") +
          '</ul>' +
        '</div>' +
        '<div>' +
          '<h4 class="small mb-1">Common Tools &amp; Stack</h4>' +
          '<div class="tag-list mb-2">' +
            role.tools.map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; }).join("") +
          '</div>' +
          '<h4 class="small mb-1">Readiness Timeline</h4>' +
          '<p class="small muted">' + escapeHtml(role.timeline) + '</p>' +
        '</div>' +
      '</div>' +
      '<div>' +
        '<h4 class="small mb-1">Required Core Skills</h4>' +
        '<div class="tag-list mb-2">' +
          role.requiredSkills.map(function (s) { return '<span class="tag tag-match">' + escapeHtml(s) + '</span>'; }).join("") +
        '</div>' +
        '<h4 class="small mb-1">Common Entry Degrees</h4>' +
        '<div class="tag-list">' +
          role.degrees.map(function (d) { return '<span class="tag">' + escapeHtml(d) + '</span>'; }).join("") +
        '</div>' +
      '</div>' +
      '<div>' +
        '<h4 class="small mb-1">Free Learning Resources</h4>' +
        '<div class="resource-list">' +
          role.resources.map(function (res) {
            return '<a class="resource-link" href="' + escapeHtml(res.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(res.title) + ' &#8599;</a>';
          }).join("") +
        '</div>' +
      '</div>';

    var footer = document.getElementById("role-modal-footer");
    footer.innerHTML =
      '<button type="button" class="btn btn-outline" id="modal-close-action">Close</button>' +
      '<button type="button" class="btn btn-primary" id="modal-start-roadmap">Start Roadmap</button>';

    document.getElementById("modal-close-action").addEventListener("click", closeRoleModal);
    document.getElementById("modal-start-roadmap").addEventListener("click", function () {
      state.activeRoadmapRoleId = role.id;
      saveState();
      closeRoleModal();
      navigate("roadmap");
    });

    document.getElementById("role-modal").hidden = false;
  }

  function closeRoleModal() {
    document.getElementById("role-modal").hidden = true;
  }

  function openResetModal() {
    document.getElementById("reset-modal").hidden = false;
  }

  function closeResetModal() {
    document.getElementById("reset-modal").hidden = true;
  }

  function performReset(scope) {
    var defaults = createDefaultState();
    if (scope === "profile") {
      state.profile = defaults.profile;
      state.recommendations = [];
      advisorDraft = null;
      showToast("Cleared profile and career recommendations.", "success");
    } else if (scope === "assessment") {
      state.assessmentResult = null;
      window.SkillAssessment.resetSession();
      showToast("Cleared saved skill assessment results.", "success");
    } else if (scope === "resume") {
      state.resumeSummary = null;
      showToast("Cleared saved resume review summary.", "success");
    } else if (scope === "roadmap") {
      state.roadmapProgress = {};
      showToast("Cleared all roadmap milestone progress.", "success");
    } else if (scope === "all") {
      state = createDefaultState();
      advisorDraft = null;
      window.SkillAssessment.resetSession();
      localStorage.removeItem(STORAGE_KEY);
      showToast("All local data has been reset.", "success");
    }

    if (scope !== "all") saveState();
    if (isCloudActive()) {
      window.DBService.clearUserData(currentUser.id, scope).then(function (r) {
        if (!r.ok) showToast("Cloud clear failed: " + r.error, "danger");
      });
    }
    updateTopbarProfile();
    closeResetModal();
    renderCurrentView();
  }

  /* ========================================================================
     AUTHENTICATION MODAL (Supabase Auth)
     ======================================================================== */
  function setAuthFeedback(errorMsg, successMsg) {
    var errBox = document.getElementById("auth-error-box");
    var okBox = document.getElementById("auth-success-box");
    if (errBox) {
      errBox.hidden = !errorMsg;
      errBox.textContent = errorMsg || "";
    }
    if (okBox) {
      okBox.hidden = !successMsg;
      okBox.textContent = successMsg || "";
    }
  }

  function switchAuthTab(tab) {
    var tabsRow = document.getElementById("auth-tabs");
    var signinForm = document.getElementById("auth-signin-form");
    var signupForm = document.getElementById("auth-signup-form");
    var forgotForm = document.getElementById("auth-forgot-form");
    var resetForm = document.getElementById("auth-reset-form");
    var title = document.getElementById("auth-modal-title");

    setAuthFeedback("", "");
    if (signinForm) signinForm.hidden = tab !== "signin";
    if (signupForm) signupForm.hidden = tab !== "signup";
    if (forgotForm) forgotForm.hidden = tab !== "forgot";
    if (resetForm) resetForm.hidden = tab !== "reset";
    if (tabsRow) tabsRow.hidden = tab === "reset";

    document.querySelectorAll("[data-auth-tab]").forEach(function (btn) {
      var active = btn.getAttribute("data-auth-tab") === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (title) {
      if (tab === "signup") title.textContent = "Create Your Account";
      else if (tab === "forgot") title.textContent = "Reset Your Password";
      else if (tab === "reset") title.textContent = "Set a New Password";
      else title.textContent = "Sign In to CareerCompass AI";
    }
  }

  function openAuthModal(tab) {
    var modal = document.getElementById("auth-modal");
    var notice = document.getElementById("auth-unconfigured-notice");
    if (!modal) return;
    if (notice) {
      var report = window.SupabaseConfig && window.SupabaseConfig.getConfigReport
        ? window.SupabaseConfig.getConfigReport()
        : { status: "not_configured", reason: "" };
      notice.hidden = report.status === "configured";
      if (!notice.hidden && report.status !== "not_configured") {
        notice.innerHTML = "<div><strong>Configuration issue (" + escapeHtml(report.status) + "):</strong> " + escapeHtml(report.reason) + "</div>";
      }
    }
    switchAuthTab(tab || "signin");
    modal.hidden = false;
  }

  function closeAuthModal() {
    var modal = document.getElementById("auth-modal");
    if (modal) modal.hidden = true;
    setAuthFeedback("", "");
  }

  function setButtonLoading(btn, loading, loadingText, idleText) {
    if (!btn) return;
    btn.disabled = loading;
    btn.classList.toggle("btn-loading", loading);
    btn.textContent = loading ? loadingText : idleText;
  }

  async function handleSignOut() {
    if (!window.AuthService || !currentUser) return;
    var res = await window.AuthService.signOut();
    if (!res.ok) {
      showToast(res.error || "Could not sign out.", "danger");
      return;
    }
    currentUser = null;
    state = createDefaultState();
    advisorDraft = null;
    window.SkillAssessment.resetSession();
    localStorage.removeItem(STORAGE_KEY);
    updateTopbarProfile();
    updateCloudStatusUI();
    showToast("Signed out and cleared protected view data.", "success");
    navigate("landing");
  }

  /* ========================================================================
     GLOBAL EVENT WIRING & INITIALIZATION
     ======================================================================== */
  function bindGlobalEvents() {
    // Delegate navigation clicks anywhere in document
    document.addEventListener("click", function (e) {
      var navTrigger = e.target.closest("[data-nav]");
      if (navTrigger) {
        e.preventDefault();
        navigate(navTrigger.getAttribute("data-nav"));
        return;
      }

      var scrollTrigger = e.target.closest("[data-scroll]");
      if (scrollTrigger) {
        e.preventDefault();
        var sectionId = scrollTrigger.getAttribute("data-scroll");
        var mobileMenu = document.getElementById("landing-mobile-menu");
        if (mobileMenu) mobileMenu.hidden = true;
        var el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    });

    // Landing mobile menu toggle
    var landingMenuBtn = document.getElementById("landing-menu-btn");
    var landingMobileMenu = document.getElementById("landing-mobile-menu");
    if (landingMenuBtn && landingMobileMenu) {
      landingMenuBtn.addEventListener("click", function () {
        var isHidden = landingMobileMenu.hidden;
        landingMobileMenu.hidden = !isHidden;
        landingMenuBtn.setAttribute("aria-expanded", String(isHidden));
      });
    }

    // Sidebar mobile drawer toggles
    var sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
    var sidebarCloseBtn = document.getElementById("sidebar-close-btn");
    var sidebarBackdrop = document.getElementById("sidebar-backdrop");
    if (sidebarToggleBtn) sidebarToggleBtn.addEventListener("click", openMobileSidebar);
    if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
    if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    // Role modal close
    var roleModal = document.getElementById("role-modal");
    document.getElementById("role-modal-close").addEventListener("click", closeRoleModal);
    roleModal.addEventListener("click", function (e) {
      if (e.target === roleModal) closeRoleModal();
    });

    // Reset modal open/close/actions
    var resetModal = document.getElementById("reset-modal");
    document.getElementById("open-reset-modal-btn").addEventListener("click", openResetModal);
    document.getElementById("reset-modal-close").addEventListener("click", closeResetModal);
    document.getElementById("reset-modal-cancel").addEventListener("click", closeResetModal);
    resetModal.addEventListener("click", function (e) {
      if (e.target === resetModal) closeResetModal();
    });
    resetModal.querySelectorAll("[data-reset-scope]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        performReset(btn.getAttribute("data-reset-scope"));
      });
    });

    // Escape key closes open modals/drawers
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeRoleModal();
        closeResetModal();
        closeAuthModal();
        closeMobileSidebar();
      }
    });

    // Auth modal & sidebar auth buttons
    var landingSigninBtn = document.getElementById("landing-signin-btn");
    var landingMobileSigninBtn = document.getElementById("landing-mobile-signin-btn");
    var sidebarAuthBtn = document.getElementById("sidebar-auth-btn");
    var authModal = document.getElementById("auth-modal");
    var authClose = document.getElementById("auth-modal-close");
    var authLocalBtn = document.getElementById("auth-continue-local-btn");

    function onLandingAuthClick() {
      if (currentUser) navigate("dashboard");
      else openAuthModal("signin");
    }
    if (landingSigninBtn) landingSigninBtn.addEventListener("click", onLandingAuthClick);
    if (landingMobileSigninBtn) landingMobileSigninBtn.addEventListener("click", onLandingAuthClick);
    if (sidebarAuthBtn) {
      sidebarAuthBtn.addEventListener("click", function () {
        if (currentUser) handleSignOut();
        else openAuthModal("signin");
      });
    }
    if (authClose) authClose.addEventListener("click", closeAuthModal);
    if (authLocalBtn) authLocalBtn.addEventListener("click", closeAuthModal);
    if (authModal) {
      authModal.addEventListener("click", function (e) {
        if (e.target === authModal) closeAuthModal();
      });
    }
    document.querySelectorAll("[data-auth-tab]").forEach(function (tabBtn) {
      tabBtn.addEventListener("click", function () {
        switchAuthTab(tabBtn.getAttribute("data-auth-tab"));
      });
    });

    // Auth form submissions with duplicate-submit guards
    var signinForm = document.getElementById("auth-signin-form");
    if (signinForm) {
      signinForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (isAuthBusy || !window.AuthService) return;
        isAuthBusy = true;
        var btn = document.getElementById("signin-submit-btn");
        setAuthFeedback("", "");
        setButtonLoading(btn, true, "Signing in...", "Sign In");
        var res = await window.AuthService.signIn(
          document.getElementById("signin-email").value,
          document.getElementById("signin-password").value
        );
        setButtonLoading(btn, false, "Signing in...", "Sign In");
        isAuthBusy = false;
        if (!res.ok) {
          setAuthFeedback(res.error, "");
          return;
        }
        currentUser = res.user;
        closeAuthModal();
        showToast("Signed in successfully!", "success");
        await loadCloudData(currentUser);
        navigate("dashboard");
      });
    }

    var signupForm = document.getElementById("auth-signup-form");
    if (signupForm) {
      signupForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (isAuthBusy || !window.AuthService) return;
        isAuthBusy = true;
        var btn = document.getElementById("signup-submit-btn");
        setAuthFeedback("", "");
        setButtonLoading(btn, true, "Creating...", "Create Account");
        var res = await window.AuthService.signUp(
          document.getElementById("signup-name").value,
          document.getElementById("signup-email").value,
          document.getElementById("signup-password").value
        );
        setButtonLoading(btn, false, "Creating...", "Create Account");
        isAuthBusy = false;
        if (!res.ok) {
          setAuthFeedback(res.error, "");
          return;
        }
        if (res.needsConfirmation) {
          setAuthFeedback("", "Account created! Please check your email inbox to confirm your address before signing in.");
          return;
        }
        currentUser = res.user;
        closeAuthModal();
        showToast("Account created and signed in!", "success");
        await loadCloudData(currentUser);
        navigate("dashboard");
      });
    }

    var forgotForm = document.getElementById("auth-forgot-form");
    if (forgotForm) {
      forgotForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (isAuthBusy || !window.AuthService) return;
        isAuthBusy = true;
        var btn = document.getElementById("forgot-submit-btn");
        setAuthFeedback("", "");
        setButtonLoading(btn, true, "Sending...", "Send Reset Link");
        var res = await window.AuthService.resetPasswordForEmail(
          document.getElementById("forgot-email").value
        );
        setButtonLoading(btn, false, "Sending...", "Send Reset Link");
        isAuthBusy = false;
        if (!res.ok) {
          setAuthFeedback(res.error, "");
          return;
        }
        setAuthFeedback("", "Password reset link sent! Check your email inbox.");
      });
    }

    var resetForm = document.getElementById("auth-reset-form");
    if (resetForm) {
      resetForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (isAuthBusy || !window.AuthService) return;
        isAuthBusy = true;
        var btn = document.getElementById("reset-submit-btn");
        setAuthFeedback("", "");
        setButtonLoading(btn, true, "Updating...", "Update Password");
        var res = await window.AuthService.updatePassword(
          document.getElementById("reset-new-password").value
        );
        setButtonLoading(btn, false, "Updating...", "Update Password");
        isAuthBusy = false;
        if (!res.ok) {
          setAuthFeedback(res.error, "");
          return;
        }
        closeAuthModal();
        showToast("Password updated successfully!", "success");
      });
    }

    // Hash change routing
    window.addEventListener("hashchange", function () {
      var hashView = window.location.hash.replace(/^#/, "");
      if (VALID_VIEWS.indexOf(hashView) !== -1 && hashView !== currentView) {
        navigate(hashView, { fromHash: true });
      }
    });
  }

  async function init() {
    bindGlobalEvents();
    updateCloudStatusUI();

    if (window.AuthService && window.SupabaseConfig && window.SupabaseConfig.isConfigured()) {
      var sessionRes = await window.AuthService.getSession();
      if (sessionRes.ok && sessionRes.session && sessionRes.session.user) {
        currentUser = sessionRes.session.user;
        await loadCloudData(currentUser);
      }

      window.AuthService.onAuthStateChange(function (event, session) {
        if (event === "PASSWORD_RECOVERY") {
          openAuthModal("reset");
        } else if (event === "SIGNED_IN" && session && session.user) {
          currentUser = session.user;
          updateCloudStatusUI();
        } else if (event === "SIGNED_OUT") {
          currentUser = null;
          updateCloudStatusUI();
        }
      });
    }

    var initialHash = window.location.hash.replace(/^#/, "");
    if (VALID_VIEWS.indexOf(initialHash) !== -1) {
      navigate(initialHash, { fromHash: true });
    } else {
      navigate("landing", { fromHash: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
