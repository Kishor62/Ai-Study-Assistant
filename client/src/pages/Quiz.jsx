import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ListChecks, Upload } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import QuizSetup from "../components/quiz/QuizSetup";
import QuizSkeleton from "../components/quiz/QuizSkeleton";
import QuizProgress from "../components/quiz/QuizProgress";
import QuizQuestion from "../components/quiz/QuizQuestion";
import QuizResult from "../components/quiz/QuizResult";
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

/**
 * Options को फिर से shuffle करता है और correctIndex को सही option के पीछे
 * ले जाता है, ताकि retry में भी जवाब सही रहे.
 */
function shuffleQuestionOptions(question) {
  const correctOption = question.options[question.correctIndex];
  const options = [...question.options];

  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return { ...question, options, correctIndex: options.indexOf(correctOption) };
}

export default function Quiz() {
  const [material] = useState(getCurrentMaterial);

  const [status, setStatus] = useState("setup"); // setup | loading | playing | result
  const [difficulty, setDifficulty] = useState("easy");
  const [count, setCount] = useState(5);
  const [language, setLanguage] = useState("english");

  const [quiz, setQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [summary, setSummary] = useState(null);
  // एक attempt का result सिर्फ एक बार save हो (double click / double save से बचाव)
  const savedRef = useRef(false);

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
      savedRef.current = false;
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
    if (status !== "playing" || !quiz || savedRef.current) return;
    if (answers[currentIndex] === undefined) return;

    const isLast = currentIndex === quiz.questions.length - 1;
    if (!isLast) {
      setCurrentIndex((index) => index + 1);
      return;
    }

    const { score, topicBreakdown } = buildSummary(quiz.questions, answers);
    const total = quiz.questions.length;

    savedRef.current = true; // इस attempt का result अब सिर्फ एक बार save होगा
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

    setSummary({ score, total, topicBreakdown });
    setStatus("result");
  }

  /** वही सवाल, options नए order में — कोई नई API call नहीं */
  function handleRetry() {
    if (!quiz) return;
    setQuiz({
      ...quiz,
      questions: quiz.questions.map(shuffleQuestionOptions),
    });
    setCurrentIndex(0);
    setAnswers({});
    setSummary(null);
    savedRef.current = false;
    setStatus("playing");
  }

  function handleNewQuiz() {
    setStatus("setup");
    setQuiz(null);
    setCurrentIndex(0);
    setAnswers({});
    setSummary(null);
    savedRef.current = false;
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

  if (status === "result" && summary && quiz) {
    return (
      <QuizResult
        questions={quiz.questions}
        answers={answers}
        score={summary.score}
        total={summary.total}
        topicBreakdown={summary.topicBreakdown}
        onRetry={handleRetry}
        onNewQuiz={handleNewQuiz}
      />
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
