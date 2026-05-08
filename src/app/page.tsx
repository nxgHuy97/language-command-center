"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { AuthScreen } from "@/components/AuthScreen";
import { Dashboard } from "@/components/Dashboard";
import { QuizCard } from "@/components/QuizCard";
import { MockTestScreen } from "@/components/MockTestScreen";
import { MockTestReport } from "@/components/MockTestReport";
import { SessionReport } from "@/components/SessionReport";
import { MistakeReplay } from "@/components/MistakeReplay";
import { DuelMode } from "@/components/DuelMode";
import { diagnosticN4Items, japaneseN4Items } from "@/data/japanese-n4";
import { analyzeSession, generateTomorrowPlan } from "@/lib/adaptive";
import { getGrammarDuelItems, getParticleDuelItems } from "@/lib/duel";
import { getCurrentUser, listenToAuthChanges, logout } from "@/lib/auth";
import {
  getDashboardData,
  type DashboardData,
} from "@/lib/dashboard-service";
import { getDailyMissionStudyItems } from "@/lib/daily-plan";
import { getMiniMockTestItems } from "@/lib/mock-test";
import { generateReplayItems, type ReplayItem } from "@/lib/replay";
import { getReactionType } from "@/lib/scoring";
import { MINI_MOCK_TIME_LIMIT_SECONDS } from "@/lib/timer";
import {
  clearLastSession,
  loadLastSession,
  saveLastSession,
} from "@/lib/storage";
import { saveStudySession, type StudyMode } from "@/lib/study-service";
import { getStudyItemsSafe } from "@/lib/study-items-service";
import type { LastSessionData, StudyItem, StudyResult } from "@/types/study";

type Screen =
  | "dashboard"
  | "quiz"
  | "report"
  | "replay"
  | "grammarDuel"
  | "particleDuel"
  | "dailyMission"
  | "miniMock";

const MODE_LABELS: Record<StudyMode, string> = {
  diagnostic: "Diagnostic Test",
  mistake_replay: "Mistake Replay",
  grammar_duel: "Grammar Duel",
  particle_duel: "Particle Duel",
  daily_mission: "Daily Mission",
  mini_mock: "Mini Mock Test",
};

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [savingSession, setSavingSession] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [sessionFinished, setSessionFinished] = useState(false);

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");

  const [questionBankItems, setQuestionBankItems] = useState<StudyItem[]>([]);
  const [questionBankLoading, setQuestionBankLoading] = useState(false);
  const [questionBankError, setQuestionBankError] = useState("");

  const [screen, setScreen] = useState<Screen>("dashboard");
  const [currentMode, setCurrentMode] = useState<StudyMode>("diagnostic");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [duelIndex, setDuelIndex] = useState(0);
  const [dailyMissionIndex, setDailyMissionIndex] = useState(0);
  const [miniMockIndex, setMiniMockIndex] = useState(0);

  const [questionStartedAt, setQuestionStartedAt] = useState(Date.now());
  const [results, setResults] = useState<StudyResult[]>([]);
  const [lastSession, setLastSession] = useState<LastSessionData | null>(null);
  const [replayItems, setReplayItems] = useState<ReplayItem[]>([]);
  const [dailyMissionItems, setDailyMissionItems] = useState<StudyItem[]>([]);
  const [miniMockItems, setMiniMockItems] = useState<StudyItem[]>([]);

  const activeStudyItems = useMemo(() => {
    if (questionBankItems.length > 0) {
      return questionBankItems;
    }

    return japaneseN4Items;
  }, [questionBankItems]);

  const diagnosticItems = useMemo(() => {
    if (questionBankItems.length > 0) {
      return questionBankItems;
    }

    return diagnosticN4Items;
  }, [questionBankItems]);

  const grammarDuelItems = useMemo(
    () => getGrammarDuelItems(activeStudyItems, "grammar-sou-you-rashii"),
    [activeStudyItems]
  );

  const particleDuelItems = useMemo(
    () => getParticleDuelItems(activeStudyItems, "particle-ni-de-wo-e"),
    [activeStudyItems]
  );

  const defaultMiniMockItems = useMemo(
    () => getMiniMockTestItems(activeStudyItems, "N4"),
    [activeStudyItems]
  );

  const currentItem =
    screen === "grammarDuel"
      ? grammarDuelItems[duelIndex]
      : screen === "particleDuel"
      ? particleDuelItems[duelIndex]
      : screen === "dailyMission"
      ? dailyMissionItems[dailyMissionIndex]
      : screen === "miniMock"
      ? miniMockItems[miniMockIndex]
      : diagnosticItems[currentIndex];

  const stats = useMemo(() => analyzeSession(results), [results]);

  const tomorrowPlan = useMemo(
    () => generateTomorrowPlan(results, stats),
    [results, stats]
  );

  const isMiniMockReport = screen === "report" && currentMode === "mini_mock";

  const questionBankSource =
    questionBankItems.length > 0 ? "Supabase study_items" : "Local fallback";

  const loadDashboardData = useCallback(async (userId: string) => {
    setDashboardLoading(true);
    setDashboardError("");

    try {
      const data = await getDashboardData(userId);
      setDashboardData(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Không tải được dashboard từ Supabase.";

      console.error(error);
      setDashboardError(message);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const loadQuestionBankItems = useCallback(async () => {
    setQuestionBankLoading(true);
    setQuestionBankError("");

    const result = await getStudyItemsSafe();

    setQuestionBankItems(result.items);
    setQuestionBankError(result.error);
    setQuestionBankLoading(false);
  }, []);

  useEffect(() => {
    async function loadUser() {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        void loadDashboardData(currentUser.id);
        void loadQuestionBankItems();
      }
    }

    loadUser();

    const { data } = listenToAuthChanges((_event, session) => {
      const nextUser = session?.user ?? null;

      setUser(nextUser);
      setAuthLoading(false);

      if (nextUser) {
        void loadDashboardData(nextUser.id);
        void loadQuestionBankItems();
      } else {
        setDashboardData(null);
        setQuestionBankItems([]);
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, [loadDashboardData, loadQuestionBankItems]);

  useEffect(() => {
    const savedSession = loadLastSession();

    if (savedSession) {
      setLastSession(savedSession);
    }
  }, []);

  function resetLearningState() {
    setSaveError("");
    setSessionFinished(false);
    setResults([]);
    setReplayItems([]);
    setCurrentIndex(0);
    setDuelIndex(0);
    setDailyMissionIndex(0);
    setMiniMockIndex(0);
    setQuestionStartedAt(Date.now());
  }

  function startDiagnosticTest() {
    if (diagnosticItems.length === 0) {
      alert("Chưa có câu hỏi Diagnostic.");
      return;
    }

    setCurrentMode("diagnostic");
    resetLearningState();
    setScreen("quiz");
  }

  function startGrammarDuel() {
    if (grammarDuelItems.length === 0) {
      alert(
        "Chưa có câu Grammar Duel trong question bank. Hãy thêm câu có duelGroupId = grammar-sou-you-rashii hoặc dùng fallback data."
      );
      return;
    }

    setCurrentMode("grammar_duel");
    resetLearningState();
    setScreen("grammarDuel");
  }

  function startParticleDuel() {
    if (particleDuelItems.length === 0) {
      alert(
        "Chưa có câu Particle Duel trong question bank. Hãy thêm câu có duelGroupId = particle-ni-de-wo-e hoặc dùng fallback data."
      );
      return;
    }

    setCurrentMode("particle_duel");
    resetLearningState();
    setScreen("particleDuel");
  }

  function startTodayMission() {
    const missionItems = dashboardData?.dailyMission?.items ?? [];

    const studyItems = getDailyMissionStudyItems(
      missionItems,
      activeStudyItems
    );

    if (studyItems.length === 0) {
      alert(
        "Today Mission chưa có câu hỏi. Hãy làm Diagnostic hoặc Duel trước để app có dữ liệu SRS."
      );
      return;
    }

    setCurrentMode("daily_mission");
    resetLearningState();
    setDailyMissionItems(studyItems);
    setScreen("dailyMission");
  }

  function startMiniMockTest() {
    if (defaultMiniMockItems.length === 0) {
      alert(
        "Chưa có câu Mini Mock Test. Hãy thêm câu có examSection vocabulary/kanji/grammar/reading/listening trong study_items."
      );
      return;
    }

    setCurrentMode("mini_mock");
    resetLearningState();
    setMiniMockItems(defaultMiniMockItems);
    setScreen("miniMock");
  }

  function saveAnswerForItem(item: StudyItem, choice: string) {
    const responseTimeMs = Date.now() - questionStartedAt;
    const isCorrect = choice === item.correctAnswer;
    const reactionType = getReactionType(isCorrect, responseTimeMs);

    const nextResults: StudyResult[] = [
      ...results,
      {
        itemId: item.id,
        type: item.type,
        mistakeType: item.mistakeType,
        selectedAnswer: choice,
        correctAnswer: item.correctAnswer,
        isCorrect,
        responseTimeMs,
        reactionType,
        tags: item.tags,
      },
    ];

    setResults(nextResults);

    return nextResults;
  }

  function handleDiagnosticAnswer(choice: string) {
    const item = diagnosticItems[currentIndex];

    if (!item) {
      return;
    }

    const nextResults = saveAnswerForItem(item, choice);

    if (currentIndex >= diagnosticItems.length - 1) {
      void finishSession(nextResults, "diagnostic");
      return;
    }

    setCurrentIndex((index) => index + 1);
    setQuestionStartedAt(Date.now());
  }

  function handleGrammarDuelAnswer(choice: string) {
    const item = grammarDuelItems[duelIndex];

    if (!item) {
      return;
    }

    const nextResults = saveAnswerForItem(item, choice);

    if (duelIndex >= grammarDuelItems.length - 1) {
      void finishSession(nextResults, "grammar_duel");
      return;
    }

    setDuelIndex((index) => index + 1);
    setQuestionStartedAt(Date.now());
  }

  function handleParticleDuelAnswer(choice: string) {
    const item = particleDuelItems[duelIndex];

    if (!item) {
      return;
    }

    const nextResults = saveAnswerForItem(item, choice);

    if (duelIndex >= particleDuelItems.length - 1) {
      void finishSession(nextResults, "particle_duel");
      return;
    }

    setDuelIndex((index) => index + 1);
    setQuestionStartedAt(Date.now());
  }

  function handleDailyMissionAnswer(choice: string) {
    const item = dailyMissionItems[dailyMissionIndex];

    if (!item) {
      return;
    }

    const nextResults = saveAnswerForItem(item, choice);

    if (dailyMissionIndex >= dailyMissionItems.length - 1) {
      void finishSession(nextResults, "daily_mission");
      return;
    }

    setDailyMissionIndex((index) => index + 1);
    setQuestionStartedAt(Date.now());
  }

  function handleMiniMockAnswer(choice: string) {
    const item = miniMockItems[miniMockIndex];

    if (!item) {
      return;
    }

    const nextResults = saveAnswerForItem(item, choice);

    if (miniMockIndex >= miniMockItems.length - 1) {
      void finishSession(nextResults, "mini_mock");
      return;
    }

    setMiniMockIndex((index) => index + 1);
    setQuestionStartedAt(Date.now());
  }

  function handleMiniMockTimeUp() {
    void finishSession(results, "mini_mock");
  }

  async function finishSession(finalResults: StudyResult[], mode: StudyMode) {
    if (sessionFinished) {
      return;
    }

    setSessionFinished(true);

    const finalStats = analyzeSession(finalResults);
    const finalTomorrowPlan = generateTomorrowPlan(finalResults, finalStats);

    const sessionData: LastSessionData = {
      lastSessionAt: new Date().toISOString(),
      results: finalResults,
      stats: finalStats,
      tomorrowPlan: finalTomorrowPlan,
    };

    saveLastSession(sessionData);
    setLastSession(sessionData);
    setScreen("report");

    if (!user) {
      setSaveError("Chưa đăng nhập nên không thể lưu session vào database.");
      return;
    }

    setSavingSession(true);
    setSaveError("");

    try {
      await saveStudySession({
        userId: user.id,
        mode,
        results: finalResults,
        stats: finalStats,
        tomorrowPlan: finalTomorrowPlan,
      });

      await loadDashboardData(user.id);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Không lưu được session vào database.";

      console.error(error);
      setSaveError(message);
    } finally {
      setSavingSession(false);
    }
  }

  function backToDashboard() {
    setScreen("dashboard");

    if (user) {
      void loadDashboardData(user.id);
      void loadQuestionBankItems();
    }
  }

  function viewLastReport() {
    if (!lastSession) {
      return;
    }

    setResults(lastSession.results);
    setScreen("report");
  }

  function clearSavedData() {
    clearLastSession();
    setLastSession(null);
    setResults([]);
    setReplayItems([]);
    setCurrentIndex(0);
    setDuelIndex(0);
    setDailyMissionIndex(0);
    setMiniMockIndex(0);
    setDailyMissionItems([]);
    setMiniMockItems([]);
    setSessionFinished(false);
    setScreen("dashboard");
  }

  function startMistakeReplay() {
    const itemsToReplay = generateReplayItems(results, activeStudyItems);

    setCurrentMode("mistake_replay");
    setReplayItems(itemsToReplay);
    setScreen("replay");
  }

  function finishReplay() {
    setScreen("report");
  }

  async function handleLogout() {
    await logout();
    setUser(null);
    setDashboardData(null);
    setQuestionBankItems([]);
    setScreen("dashboard");
    setResults([]);
    setReplayItems([]);
    setDailyMissionItems([]);
    setMiniMockItems([]);
    setSessionFinished(false);
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 px-6 py-5 text-cyan-100">
          Đang kiểm tra đăng nhập...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthSuccess={async () => {
          const currentUser = await getCurrentUser();
          setUser(currentUser);

          if (currentUser) {
            void loadDashboardData(currentUser.id);
            void loadQuestionBankItems();
          }
        }}
      />
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <header className="mb-6 overflow-hidden rounded-3xl border border-cyan-300/15 bg-slate-900/90 shadow-2xl shadow-cyan-950/20">
          <div className="border-b border-white/10 bg-white/[0.03] px-5 py-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.35em] text-cyan-300">
                  JLPT N4 Adaptive Learning
                </div>

                <h1 className="mt-2 text-2xl font-bold md:text-3xl">
                  Language Command Center
                </h1>

                <p className="mt-1 text-sm text-slate-400">
                  Học thích nghi, luyện lỗi sai, thi thử mini mock và quản lý
                  ngân hàng câu hỏi từ Supabase.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href="/admin"
                  className="rounded-2xl border border-cyan-300/20 px-5 py-3 font-bold text-cyan-100 transition hover:bg-cyan-300/10"
                >
                  Admin
                </a>

                <button
                  onClick={handleLogout}
                  className="rounded-2xl border border-red-300/20 px-5 py-3 font-bold text-red-200 transition hover:bg-red-300/10"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 px-5 py-4 md:grid-cols-4">
            <HeaderStatusCard
              label="Logged in as"
              value={user.email ?? "Unknown user"}
            />

            <HeaderStatusCard
              label="Mode"
              value={MODE_LABELS[currentMode] ?? currentMode}
            />

            <HeaderStatusCard
              label="Question Bank"
              value={questionBankSource}
              tone={questionBankItems.length > 0 ? "success" : "warning"}
            />

            <HeaderStatusCard
              label="Active Items"
              value={
                questionBankLoading
                  ? "Loading..."
                  : `${activeStudyItems.length} items`
              }
            />
          </div>

          {questionBankError && (
            <div className="mx-5 mb-4 rounded-2xl border border-red-300/20 bg-red-300/10 px-4 py-3 text-sm text-red-100">
              Question bank error: {questionBankError}
            </div>
          )}
        </header>

        {savingSession && (
          <div className="mb-6 rounded-3xl border border-cyan-300/15 bg-cyan-300/10 px-5 py-4 text-cyan-100">
            Đang lưu session vào Supabase...
          </div>
        )}

        {saveError && (
          <div className="mb-6 rounded-3xl border border-red-300/15 bg-red-300/10 px-5 py-4 text-red-100">
            {saveError}
          </div>
        )}

        {screen === "dashboard" && (
          <Dashboard
            lastSession={lastSession}
            dashboardData={dashboardData}
            dashboardLoading={dashboardLoading}
            dashboardError={dashboardError}
            onStart={startDiagnosticTest}
            onStartGrammarDuel={startGrammarDuel}
            onStartParticleDuel={startParticleDuel}
            onStartTodayMission={startTodayMission}
            onStartMiniMock={startMiniMockTest}
            onViewLastReport={viewLastReport}
            onClearLastSession={clearSavedData}
            onRefreshDashboard={() => {
              if (user) {
                void loadDashboardData(user.id);
                void loadQuestionBankItems();
              }
            }}
          />
        )}

        {screen === "quiz" && currentItem && (
          <QuizCard
            item={currentItem}
            currentIndex={currentIndex}
            total={diagnosticItems.length}
            onAnswer={handleDiagnosticAnswer}
          />
        )}

        {screen === "dailyMission" && currentItem && (
          <QuizCard
            item={currentItem}
            currentIndex={dailyMissionIndex}
            total={dailyMissionItems.length}
            onAnswer={handleDailyMissionAnswer}
          />
        )}

        {screen === "miniMock" && currentItem && (
          <MockTestScreen
            item={currentItem}
            currentIndex={miniMockIndex}
            total={miniMockItems.length}
            timeLimitSeconds={MINI_MOCK_TIME_LIMIT_SECONDS}
            onAnswer={handleMiniMockAnswer}
            onTimeUp={handleMiniMockTimeUp}
            onExit={backToDashboard}
          />
        )}

        {screen === "grammarDuel" && currentItem && (
          <DuelMode
            modeLabel="GRAMMAR DUEL"
            title="〜そう vs 〜よう vs 〜らしい"
            subtitle="Luyện nhóm ngữ pháp dễ nhầm: dấu hiệu trực tiếp, suy đoán và nguồn tin/nghe nói."
            groupLabel="そう/よう/らしい"
            items={grammarDuelItems}
            currentIndex={duelIndex}
            onAnswer={handleGrammarDuelAnswer}
            onExit={backToDashboard}
          />
        )}

        {screen === "particleDuel" && currentItem && (
          <DuelMode
            modeLabel="PARTICLE DUEL"
            title="に vs で vs を vs へ"
            subtitle="Luyện trợ từ người Việt hay nhầm: nơi xảy ra hành động, điểm đến, tân ngữ và hướng đi."
            groupLabel="に/で/を/へ"
            items={particleDuelItems}
            currentIndex={duelIndex}
            onAnswer={handleParticleDuelAnswer}
            onExit={backToDashboard}
          />
        )}

        {screen === "report" &&
          (isMiniMockReport ? (
            <MockTestReport
              stats={stats}
              results={results}
              allItems={activeStudyItems}
              onRestart={startMiniMockTest}
              onBackHome={backToDashboard}
            />
          ) : (
            <SessionReport
              stats={stats}
              results={results}
              tomorrowPlan={tomorrowPlan}
              onRestart={startDiagnosticTest}
              onBackHome={backToDashboard}
              onStartReplay={startMistakeReplay}
            />
          ))}

        {screen === "replay" && (
          <MistakeReplay
            items={replayItems}
            onFinish={finishReplay}
            onBackToReport={() => setScreen("report")}
          />
        )}
      </div>
    </main>
  );
}

function HeaderStatusCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "success" | "warning";
}) {
  const toneClass =
    tone === "success"
      ? "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
      : tone === "warning"
      ? "border-yellow-300/20 bg-yellow-300/10 text-yellow-100"
      : "border-white/10 bg-white/[0.03] text-slate-100";

  return (
    <div className={`rounded-2xl border px-4 py-3 ${toneClass}`}>
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 truncate font-bold">{value}</div>
    </div>
  );
}