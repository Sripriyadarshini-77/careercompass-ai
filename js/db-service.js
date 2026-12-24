/* ==========================================================================
   CareerCompass AI — Supabase Database Service
   Real PostgreSQL operations guarded by Supabase Row Level Security (RLS).
   No mock/fake backend responses.
   ========================================================================== */

(function (global) {
  "use strict";

  function requireClient() {
    var client = global.SupabaseConfig ? global.SupabaseConfig.getClient() : null;
    if (!client) {
      throw new Error("Supabase is not configured.");
    }
    return client;
  }

  function formatDbError(error) {
    if (!error) return "Database request failed.";
    var msg = String(error.message || error);
    if (/row-level security/i.test(msg)) {
      return "Access denied by security policy. Please sign in again.";
    }
    if (/failed to fetch|network/i.test(msg)) {
      return "Network error while syncing with database.";
    }
    return msg;
  }

  async function safeQuery(fn) {
    try {
      return await fn();
    } catch (err) {
      return { ok: false, error: formatDbError(err) };
    }
  }

  /* ------------------------------------------------------------------------
     1. profiles
     ------------------------------------------------------------------------ */
  function getProfile(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("profiles")
        .select("id, full_name, email, education, skills, interests, created_at, updated_at")
        .eq("id", userId)
        .maybeSingle();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || null };
    });
  }

  function upsertProfile(userId, email, profile) {
    return safeQuery(async function () {
      var client = requireClient();
      var payload = {
        id: userId,
        full_name: String(profile.name || "").trim(),
        email: String(email || "").trim().toLowerCase(),
        education: {
          degree: String(profile.degree || ""),
          experience: String(profile.experience || "Beginner"),
          goal: String(profile.goal || "Both")
        },
        skills: Array.isArray(profile.skills) ? profile.skills : [],
        interests: Array.isArray(profile.interests) ? profile.interests : []
      };

      var res = await client
        .from("profiles")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data };
    });
  }

  /* ------------------------------------------------------------------------
     2. assessments
     ------------------------------------------------------------------------ */
  function saveAssessment(userId, assessmentResult, rawAnswers) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("assessments")
        .insert({
          user_id: userId,
          answers: rawAnswers && typeof rawAnswers === "object" ? rawAnswers : {},
          score: Number(assessmentResult.overallPercentage || 0),
          result: assessmentResult
        })
        .select()
        .single();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data };
    });
  }

  function getLatestAssessment(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("assessments")
        .select("id, answers, score, result, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || null };
    });
  }

  function getAssessmentHistory(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("assessments")
        .select("id, score, result, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20);

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || [] };
    });
  }

  /* ------------------------------------------------------------------------
     3. career_recommendations
     ------------------------------------------------------------------------ */
  function saveRecommendations(userId, recommendations) {
    return safeQuery(async function () {
      var client = requireClient();

      // Replace previous snapshot for this user so rankings stay fresh
      var delRes = await client
        .from("career_recommendations")
        .delete()
        .eq("user_id", userId);
      if (delRes.error) return { ok: false, error: formatDbError(delRes.error) };

      if (!Array.isArray(recommendations) || recommendations.length === 0) {
        return { ok: true, data: [] };
      }

      var rows = recommendations.map(function (rec) {
        return {
          user_id: userId,
          career_role: rec.role ? rec.role.id : rec.roleId,
          match_score: Number(rec.score || 0),
          recommendation_details: {
            title: rec.role ? rec.role.title : "",
            matchedCount: rec.matchedSkills ? rec.matchedSkills.length : Number(rec.matchedCount || 0),
            matchedSkills: rec.matchedSkills || [],
            missingSkills: rec.missingSkills || [],
            reasons: rec.reasons || [],
            breakdown: rec.breakdown || {}
          }
        };
      });

      var insRes = await client
        .from("career_recommendations")
        .insert(rows)
        .select();

      if (insRes.error) return { ok: false, error: formatDbError(insRes.error) };
      return { ok: true, data: insRes.data || [] };
    });
  }

  function getRecommendations(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("career_recommendations")
        .select("id, career_role, match_score, recommendation_details, created_at")
        .eq("user_id", userId)
        .order("match_score", { ascending: false });

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || [] };
    });
  }

  /* ------------------------------------------------------------------------
     4. learning_roadmaps
     ------------------------------------------------------------------------ */
  function upsertRoadmap(userId, roleId, milestonesObj, completionPct) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("learning_roadmaps")
        .upsert(
          {
            user_id: userId,
            career_role: roleId,
            milestones: milestonesObj && typeof milestonesObj === "object" ? milestonesObj : {},
            completion_percentage: Math.max(0, Math.min(100, Math.round(completionPct || 0)))
          },
          { onConflict: "user_id,career_role" }
        )
        .select()
        .single();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data };
    });
  }

  function getRoadmaps(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("learning_roadmaps")
        .select("id, career_role, milestones, completion_percentage, updated_at")
        .eq("user_id", userId);

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || [] };
    });
  }

  /* ------------------------------------------------------------------------
     5. resume_analysis
     ------------------------------------------------------------------------ */
  function saveResumeAnalysis(userId, summary) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("resume_analysis")
        .insert({
          user_id: userId,
          file_name: String(summary.fileName || "Resume Review"),
          analysis_result: summary,
          ats_score: Math.max(0, Math.min(100, Math.round(summary.keywordMatchPct || 0)))
        })
        .select()
        .single();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data };
    });
  }

  function getLatestResumeAnalysis(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("resume_analysis")
        .select("id, file_name, analysis_result, ats_score, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || null };
    });
  }

  function getResumeHistory(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("resume_analysis")
        .select("id, file_name, ats_score, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20);

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || [] };
    });
  }

  function deleteResumeAnalysis(userId, recordId) {
    return safeQuery(async function () {
      var client = requireClient();
      var q = client.from("resume_analysis").delete().eq("user_id", userId);
      if (recordId) q = q.eq("id", recordId);
      var res = await q;
      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true };
    });
  }

  /* ------------------------------------------------------------------------
     6. user_progress
     ------------------------------------------------------------------------ */
  function logProgress(userId, activityName, status) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("user_progress")
        .insert({
          user_id: userId,
          activity_name: String(activityName || "Updated career plan"),
          status: status || "completed"
        })
        .select()
        .single();

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data };
    });
  }

  function getUserProgress(userId) {
    return safeQuery(async function () {
      var client = requireClient();
      var res = await client
        .from("user_progress")
        .select("id, activity_name, status, completed_at")
        .eq("user_id", userId)
        .order("completed_at", { ascending: false })
        .limit(20);

      if (res.error) return { ok: false, error: formatDbError(res.error) };
      return { ok: true, data: res.data || [] };
    });
  }

  /* ------------------------------------------------------------------------
     Scoped Cloud Clear / Reset
     ------------------------------------------------------------------------ */
  function clearUserData(userId, scope) {
    return safeQuery(async function () {
      var client = requireClient();
      var ops = [];

      if (scope === "profile" || scope === "all") {
        ops.push(
          client
            .from("profiles")
            .update({ education: {}, skills: [], interests: [] })
            .eq("id", userId)
        );
        ops.push(client.from("career_recommendations").delete().eq("user_id", userId));
      }
      if (scope === "assessment" || scope === "all") {
        ops.push(client.from("assessments").delete().eq("user_id", userId));
      }
      if (scope === "resume" || scope === "all") {
        ops.push(client.from("resume_analysis").delete().eq("user_id", userId));
      }
      if (scope === "roadmap" || scope === "all") {
        ops.push(client.from("learning_roadmaps").delete().eq("user_id", userId));
      }
      if (scope === "all") {
        ops.push(client.from("user_progress").delete().eq("user_id", userId));
      }

      var results = await Promise.all(ops);
      var failed = results.find(function (r) { return r && r.error; });
      if (failed) return { ok: false, error: formatDbError(failed.error) };
      return { ok: true };
    });
  }

  global.DBService = {
    getProfile: getProfile,
    upsertProfile: upsertProfile,
    saveAssessment: saveAssessment,
    getLatestAssessment: getLatestAssessment,
    getAssessmentHistory: getAssessmentHistory,
    saveRecommendations: saveRecommendations,
    getRecommendations: getRecommendations,
    upsertRoadmap: upsertRoadmap,
    getRoadmaps: getRoadmaps,
    saveResumeAnalysis: saveResumeAnalysis,
    getLatestResumeAnalysis: getLatestResumeAnalysis,
    getResumeHistory: getResumeHistory,
    deleteResumeAnalysis: deleteResumeAnalysis,
    logProgress: logProgress,
    getUserProgress: getUserProgress,
    clearUserData: clearUserData
  };
})(window);
