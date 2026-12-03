import { Lightbulb, Volume2 } from "lucide-react";
import React from "react";

const QuestionSection = ({ mockInterviewQuestion, activeQuestionIndex }) => {
  const textToSpeech = (text) => {
    if ("speechSynthesis" in window) {
      const speech = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech);
    } else {
      alert("Sorry, your browser does not support text to speech.");
    }
  };
  return (
    mockInterviewQuestion && (
      <section className="flex min-w-0 flex-col rounded-lg border bg-secondary p-4 sm:p-5">
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1">
          {mockInterviewQuestion &&
            mockInterviewQuestion.map((question, index) => (
              <h2
                key={`${question.Question}-${index}`}
                className={`shrink-0 rounded-full px-3 py-2 text-center text-xs ${
                  activeQuestionIndex === index
                    ? "bg-black text-white"
                    : "bg-secondary"
                }`}
              >
                Question #{index + 1}
              </h2>
            ))}
        </div>
        <h2 className="my-4 break-words text-base font-semibold leading-relaxed sm:text-lg">
          {mockInterviewQuestion[activeQuestionIndex]?.Question}
        </h2>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Question {activeQuestionIndex + 1} of {mockInterviewQuestion.length}
          </span>
          <button
            type="button"
            className="rounded-md p-2 text-slate-600 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Read question aloud"
            onClick={() =>
              textToSpeech(mockInterviewQuestion[activeQuestionIndex]?.Question)
            }
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>
        {process.env.NEXT_PUBLIC_QUESTION_NOTE && (
          <div className="mt-3 flex items-start gap-2 rounded-md border bg-blue-50 p-3 text-xs text-blue-800">
            <Lightbulb className="h-4 w-4 shrink-0" />
            <p>{process.env.NEXT_PUBLIC_QUESTION_NOTE}</p>
          </div>
        )}
      </section>
    )
  );
};

export default QuestionSection;
