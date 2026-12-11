import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ListChecks, Trophy, Upload } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../components/Card";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import QuizSetup from "../components/quiz/QuizSetup";
import QuizSkeleton from "../components/quiz/QuizSkeleton";
import QuizProgress from "../components/quiz/QuizProgress";
import QuizQuestion from "../components/quiz/QuizQuestion";
import { generateQuiz } from "../services/api";
import { getCurrentMaterial, saveQuizResult } from "../services/storage";

/**
 * Score + topic-wise गिनती निकालता है.
 * answers = { [questionIndex]: chosenOptionIndex }
 */
function buildSummary(questions, answers) {
  let score = 0;
  const topicBreakdown = {};

  questions.forEach((question, index) => {
    const topic = question.topic || "General";
    if (!topicBreakdown[topic]) topicBreakdown[topic] = { correct: 0, total: 0 };
    topicBreakdown[topic].total += 1;

    if (answers[index] === question.correctIndex) {
      score += 1;
      topicBreakdown[topic].correct += 1;
    }
  });

  return { score, topicBreakdown };
}

export default function Quiz() {
  const [material] = useState(getCurrentMaterial);

  const [status, setStatus] = useState("setup"); // setup | loading | playing | result
  const [difficulty, setDifficulty] = useState("easy");
  const [count, setCount] = useState(5);
  const [language, setLanguage] = useState("english");

  const [quiz, setQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // next task इसे mistakes review में इस्तेमाल करेगा
  const [summary, setSummary] = useState(null);

  if (!material) {
    return (
      <EmptyState
        icon={ListChecks}
        title="No study material yet"
        description="Upload a PDF first — your quiz will be generated from that text."
      >
        <Link
          to="/notes"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <Upload size={16} />
          Upload a PDF
        </Link>
      </EmptyState>
    );
  }

  async function handleStart() {
    setStatus("loading");
    try {
      const data = await generateQuiz({
        text: material.text,
        difficulty,
        count,
        language,
      });

      if (!data?.questions?.length) {
        throw new Error("The AI did not return any questions. Please try again.");
      }

      setQuiz(data);
      setCurrentIndex(0);
      setAnswers({});
      setSummary(null);
      setStatus("playing");
    } catch (err) {
      toast.error(err.message);
      setStatus("setup"); // choices वैसी ही रहेंगी
    }
  }

  function handleSelect(optionIndex) {
    // एक बार जवाब देने के बाद बदलना नहीं (options lock)
    setAnswers((prev) =>
      prev[currentIndex] === undefined
        ? { ...prev, [currentIndex]: optionIndex }
        : prev,
    );
  }

  function handleNext() {
    // quiz खत्म होने के बाद दोबारा save न हो
    if (status !== "playing" || !quiz) return;
    if (answers[currentIndex] === undefined) return;

    const isLast = currentIndex === quiz.questions.length - 1;
    if (!isLast) {
      setCurrentIndex((index) => index + 1);
      return;
    }

    const { score, topicBreakdown } = buildSummary(quiz.questions, answers);
    const total = quiz.questions.length;
    const saved = saveQuizResult({
      fileName: material.fileName,
      difficulty: quiz.difficulty,
      score,
      total,
      topicBreakdown,
    });

    if (!saved) {
      toast.error("Your score could not be saved in browser storage.");
    }

    setSummary({ score, total });
    setStatus("result");
  }

  function handleNewQuiz() {
    setStatus("setup");
    setQuiz(null);
    setCurrentIndex(0);
    setAnswers({});
    setSummary(null);
  }

  if (status === "loading") {
    return (
      <div className="space-y-6">
        <QuizSetup
          fileName={material.fileName}
          poorQuality={material.quality === "poor"}
          difficulty={difficulty}
          count={count}
          language={language}
          onDifficultyChange={setDifficulty}
          onCountChange={setCount}
          onLanguageChange={setLanguage}
          onStart={handleStart}
          loading
        />
        <QuizSkeleton />
      </div>
    );
  }

  if (status === "setup") {
    return (
      <QuizSetup
        fileName={material.fileName}
        poorQuality={material.quality === "poor"}
        difficulty={difficulty}
        count={count}
        language={language}
        onDifficultyChange={setDifficulty}
        onCountChange={setCount}
        onLanguageChange={setLanguage}
        onStart={handleStart}
      />
    );
  }

  if (status === "result" && summary) {
    const percent = Math.round((summary.score / summary.total) * 100);

    return (
      <Card className="mx-auto max-w-xl">
        <div className="flex flex-col items-center py-6 text-center">
          <div className="mb-4 rounded-2xl bg-indigo-50 p-4 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
            <Trophy size={32} />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You scored
          </p>
          <p className="mt-1 text-4xl font-bold tracking-tight">
            {summary.score}
            <span className="text-xl font-semibold text-slate-400">
              /{summary.total}
            </span>
          </p>
          <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            {percent}%
          </p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            A detailed review of your answers is coming in the next update.
          </p>
          <Button onClick={handleNewQuiz} className="mt-6 w-full sm:w-auto">
            New quiz
          </Button>
        </div>
      </Card>
    );
  }

  const question = quiz.questions[currentIndex];
  const selected = answers[currentIndex];
  const isLast = currentIndex === quiz.questions.length - 1;
  const scoreSoFar = quiz.questions.reduce(
    (total, item, index) => total + (answers[index] === item.correctIndex ? 1 : 0),
    0,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <QuizProgress
        current={currentIndex + 1}
        total={quiz.questions.length}
        score={scoreSoFar}
      />

      <QuizQuestion
        question={question}
        selected={selected}
        onSelect={handleSelect}
        onNext={handleNext}
        isLast={isLast}
      />

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
          {material.fileName} · {quiz.difficulty} · {quiz.language}
        </p>
        <Button onClick={handleNext} disabled={selected === undefined}>
          {isLast ? "See result" : "Next question"}
          <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
