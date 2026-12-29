"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Flame,
  Play,
  RotateCcw,
  Share2,
  Timer,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { playComboPop, playErrorTone, playSuccessChime } from "@/lib/sound-fx";

export interface SpeedrunQuestion {
  id: string;
  title: string;
  questionType: string;
  difficulty: string;
  description: string;
  promptSql: string | null;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

const BEST_SCORE_KEY = "queryquest_speedrun_best_v1";
const ROUND_SECONDS = 180;

export function SpeedrunClient({
  questions,
  initialSeed,
}: {
  questions: SpeedrunQuestion[];
  initialSeed?: number;
}) {
  const [phase, setPhase] = React.useState<"lobby" | "playing" | "summary">("lobby");
  const [deck, setDeck] = React.useState<SpeedrunQuestion[]>(questions);
  const [index, setIndex] = React.useState(0);
  const [timeLeft, setTimeLeft] = React.useState(ROUND_SECONDS);
  const [score, setScore] = React.useState(0);
  const [combo, setCombo] = React.useState(0);
  const [maxCombo, setMaxCombo] = React.useState(0);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [answeredCount, setAnsweredCount] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [bestScore, setBestScore] = React.useState(0);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = Number(window.localStorage.getItem(BEST_SCORE_KEY) || "0");
        if (Number.isFinite(saved)) setBestScore(saved);
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  React.useEffect(() => {
    if (phase !== "playing") return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase("summary");
          playSuccessChime();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const effectiveBestScore = Math.max(bestScore, phase === "summary" ? score : 0);

  React.useEffect(() => {
    if (phase === "summary" && score > bestScore) {
      try {
        window.localStorage.setItem(BEST_SCORE_KEY, String(score));
      } catch {
        // Ignore
      }
    }
  }, [phase, score, bestScore]);

  const startRound = (seedOverride?: number) => {
    const seed = seedOverride ?? initialSeed ?? Math.floor(Math.random() * 99999);
    // Deterministic seeded shuffle so friends sharing ?seed= get the exact same questions!
    let s = seed;
    const nextRand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    const shuffled = [...questions].sort(() => nextRand() - 0.5);
    setDeck(shuffled);
    setIndex(0);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setPicked(null);
    setPhase("playing");
    playComboPop(1);
  };

  const handleShareDuel = async () => {
    const seed = Math.floor(Math.random() * 99999);
    const url = `${window.location.origin}/speedrun?seed=${seed}`;
    await navigator.clipboard.writeText(url);
    toast.success("Duel link copied! Friends get the exact same question order.");
  };

  const current = deck[index];
  const multiplier = combo >= 8 ? 4 : combo >= 5 ? 3 : combo >= 3 ? 2 : 1;

  const handlePick = (choiceIdx: number) => {
    if (!current || picked !== null) return;
    setPicked(choiceIdx);
    setAnsweredCount((c) => c + 1);
    const isRight = choiceIdx === current.correctIndex;

    if (isRight) {
      const nextCombo = combo + 1;
      const nextMult = nextCombo >= 8 ? 4 : nextCombo >= 5 ? 3 : nextCombo >= 3 ? 2 : 1;
      const basePts =
        current.difficulty === "HARD" ? 200 : current.difficulty === "MEDIUM" ? 150 : 100;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + basePts * nextMult);
      playComboPop(nextCombo);
    } else {
      setCombo(0);
      playErrorTone();
    }

    setTimeout(() => {
      if (index + 1 >= deck.length) {
        setPhase("summary");
        playSuccessChime();
      } else {
        setIndex((i) => i + 1);
        setPicked(null);
      }
    }, 950);
  };

  const mins = Math.floor(timeLeft / 60);
  const secs = String(timeLeft % 60).padStart(2, "0");
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <Zap className="h-6 w-6 text-[#FBBF24]" />
            SQL Speedrun Blitz
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            3-minute rapid-fire mix of Predict Output and SQL concept challenges with combo multipliers.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3.5 py-2 text-xs font-mono text-[#FBBF24]">
          <Trophy className="h-4 w-4" /> Best Score: <strong>{effectiveBestScore}</strong>
        </div>
      </div>

      {phase === "lobby" && (
        <Card className="p-8 text-center space-y-5 bg-[#151A24] border-[#8B5CF6]/30">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#8B5CF6]/15 text-[#C4B5FD]">
            <Flame className="h-8 w-8" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-white">Ready for 180 Seconds of SQL?</h2>
            <p className="text-sm text-[#9AA4B8]">
              We loaded <strong className="text-white">{questions.length}</strong> real challenges. Chain right answers for <strong className="text-[#FBBF24]">2x / 3x / 4x</strong> streak multipliers!
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Button size="lg" onClick={() => startRound()} disabled={questions.length === 0}>
              <Play className="h-4 w-4" />
              Start 3-Minute Blitz
            </Button>
            <Button size="lg" variant="outline" onClick={handleShareDuel}>
              <Share2 className="h-4 w-4" />
              Challenge a Friend
            </Button>
          </div>
        </Card>
      )}

      {phase === "playing" && current && (
        <div className="space-y-4">
          {/* HUD Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-3 flex items-center gap-2.5 bg-[#151A24]">
              <Timer
                className={`h-5 w-5 ${
                  timeLeft <= 30 ? "text-[#F87171] animate-pulse" : "text-[#22D3EE]"
                }`}
              />
              <div>
                <p className="text-[10px] uppercase text-[#687389]">Time</p>
                <p
                  className={`font-mono text-base font-bold ${
                    timeLeft <= 30 ? "text-[#F87171]" : "text-white"
                  }`}
                >
                  {mins}:{secs}
                </p>
              </div>
            </Card>
            <Card className="p-3 bg-[#151A24]">
              <p className="text-[10px] uppercase text-[#687389]">Score</p>
              <p className="font-mono text-base font-bold text-[#C4B5FD]">{score}</p>
            </Card>
            <Card className="p-3 bg-[#151A24]">
              <p className="text-[10px] uppercase text-[#687389]">Streak</p>
              <p className="font-mono text-base font-bold text-[#FBBF24] flex items-center gap-1">
                <Flame className="h-4 w-4" /> {combo} ({multiplier}x)
              </p>
            </Card>
            <Card className="p-3 bg-[#151A24]">
              <p className="text-[10px] uppercase text-[#687389]">Solved</p>
              <p className="font-mono text-base font-bold text-[#4ADE80]">
                {correctCount}/{answeredCount}
              </p>
            </Card>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="p-5 space-y-4 bg-[#151A24]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="muted">Q{index + 1}</Badge>
                    <Badge
                      variant={
                        current.difficulty === "HARD"
                          ? "destructive"
                          : current.difficulty === "MEDIUM"
                          ? "warning"
                          : "success"
                      }
                    >
                      {current.difficulty}
                    </Badge>
                    <Badge variant="cyan">{current.questionType.replace("_", " ")}</Badge>
                  </div>
                </div>

                <h2 className="text-base font-bold text-white">{current.title}</h2>
                <p className="text-sm text-[#CBD5E1]">{current.description}</p>

                {current.promptSql && (
                  <SqlCodeBlock sql={current.promptSql} language="postgresql" showCopy={false} />
                )}

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {current.choices.map((ch, cIdx) => {
                    const isPicked = picked === cIdx;
                    const isCorrect = cIdx === current.correctIndex;
                    const showOutcome = picked !== null;
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        disabled={showOutcome}
                        onClick={() => handlePick(cIdx)}
                        className={`rounded-xl border p-3.5 text-left text-xs font-medium transition-all cursor-pointer flex items-start gap-2.5 ${
                          showOutcome && isCorrect
                            ? "border-[#22C55E] bg-[#22C55E]/15 text-[#86EFAC]"
                            : showOutcome && isPicked && !isCorrect
                            ? "border-[#EF4444] bg-[#EF4444]/15 text-[#FCA5A5]"
                            : "border-white/[0.1] bg-[#0D1117] text-[#E2E8F0] hover:border-[#8B5CF6]/60"
                        }`}
                      >
                        <span className="font-mono text-[#9AA4B8] shrink-0">
                          {String.fromCharCode(65 + cIdx)}.
                        </span>
                        <span className="flex-1">{ch}</span>
                        {showOutcome && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0" />
                        )}
                        {showOutcome && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 text-[#F87171] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {phase === "summary" && (
        <Card className="p-8 text-center space-y-5 bg-[#151A24] border-[#22D3EE]/30">
          <Trophy className="mx-auto h-10 w-10 text-[#FBBF24]" />
          <div>
            <h2 className="text-2xl font-bold text-white">Blitz Complete!</h2>
            <p className="text-sm text-[#9AA4B8] mt-1">
              Final Score: <strong className="text-[#C4B5FD]">{score}</strong> pts
              {score >= effectiveBestScore && score > 0 && " — New High Score!"}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3">
              <p className="text-[10px] uppercase text-[#687389]">Correct</p>
              <p className="font-mono text-lg font-bold text-[#4ADE80]">
                {correctCount}/{answeredCount}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3">
              <p className="text-[10px] uppercase text-[#687389]">Accuracy</p>
              <p className="font-mono text-lg font-bold text-[#22D3EE]">{accuracy}%</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3">
              <p className="text-[10px] uppercase text-[#687389]">Max Combo</p>
              <p className="font-mono text-lg font-bold text-[#FBBF24]">{maxCombo}x</p>
            </div>
          </div>
          <Button size="lg" onClick={() => startRound()}>
            <RotateCcw className="h-4 w-4" />
            Play Again
          </Button>
        </Card>
      )}
    </div>
  );
}
