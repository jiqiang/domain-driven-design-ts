/**
 * Shared interactive widgets for DDD lessons:
 * 1. Immediate-feedback multiple-choice quizzes (.quiz)
 * 2. Active-recall worked-example toggles (.recall-box)
 */
(function () {
  "use strict";

  function initQuizzes() {
    var quizzes = document.querySelectorAll(".quiz");

    quizzes.forEach(function (quiz) {
      var questions = Array.prototype.slice.call(
        quiz.querySelectorAll(".quiz-question[data-answer]")
      );
      var summary = quiz.querySelector(".quiz-summary");
      var resetBtn = quiz.querySelector(".quiz-reset");

      var firstAttemptCorrect = new Map();
      var attemptedSet = new Set();
      var solvedSet = new Set();

      function updateSummary() {
        if (!summary) return;
        if (solvedSet.size === 0) {
          summary.textContent = "Answer all " + questions.length + " questions to check your recall.";
          return;
        }
        if (solvedSet.size < questions.length) {
          summary.textContent =
            solvedSet.size + " of " + questions.length + " answered.";
          return;
        }
        var score = 0;
        firstAttemptCorrect.forEach(function (wasFirstTry) {
          if (wasFirstTry) score += 1;
        });
        summary.textContent =
          "Score: " + score + " / " + questions.length + " on first attempt.";
      }

      questions.forEach(function (question, index) {
        var correctChoice = question.getAttribute("data-answer");
        var options = Array.prototype.slice.call(
          question.querySelectorAll(".quiz-option[data-choice]")
        );
        var feedbackEl = question.querySelector(".quiz-feedback");

        options.forEach(function (option) {
          option.addEventListener("click", function () {
            var chosen = option.getAttribute("data-choice");
            var feedbackText = option.getAttribute("data-feedback") || "";
            var isRight = chosen === correctChoice;

            if (!attemptedSet.has(index)) {
              firstAttemptCorrect.set(index, isRight);
              attemptedSet.add(index);
            }

            options.forEach(function (btn) {
              btn.classList.remove("is-wrong");
              if (btn !== option && !btn.classList.contains("is-correct")) {
                btn.classList.remove("is-correct");
              }
            });

            if (isRight) {
              option.classList.add("is-correct");
              solvedSet.add(index);
              options.forEach(function (btn) {
                btn.disabled = true;
              });
            } else {
              option.classList.add("is-wrong");
            }

            if (feedbackEl) {
              feedbackEl.textContent = feedbackText;
              feedbackEl.classList.remove("is-correct", "is-wrong");
              feedbackEl.classList.add(
                "is-visible",
                isRight ? "is-correct" : "is-wrong"
              );
            }

            updateSummary();
          });
        });
      });

      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          firstAttemptCorrect.clear();
          attemptedSet.clear();
          solvedSet.clear();
          questions.forEach(function (question) {
            var options = question.querySelectorAll(".quiz-option");
            var feedbackEl = question.querySelector(".quiz-feedback");
            options.forEach(function (btn) {
              btn.disabled = false;
              btn.classList.remove("is-correct", "is-wrong");
            });
            if (feedbackEl) {
              feedbackEl.textContent = "";
              feedbackEl.classList.remove("is-visible", "is-correct", "is-wrong");
            }
          });
          updateSummary();
        });
      }

      updateSummary();
    });
  }

  function initRecallBoxes() {
    var boxes = document.querySelectorAll(".recall-box");

    boxes.forEach(function (box) {
      var toggle = box.querySelector(".recall-toggle");
      var answer = box.querySelector(".recall-answer");
      if (!toggle || !answer) return;

      var showLabel = toggle.getAttribute("data-show-label") || "Reveal Worked Example";
      var hideLabel = toggle.getAttribute("data-hide-label") || "Hide Worked Example";

      toggle.addEventListener("click", function () {
        var isHidden = answer.hasAttribute("hidden");
        if (isHidden) {
          answer.removeAttribute("hidden");
          toggle.setAttribute("aria-expanded", "true");
          toggle.textContent = hideLabel;
        } else {
          answer.setAttribute("hidden", "");
          toggle.setAttribute("aria-expanded", "false");
          toggle.textContent = showLabel;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initQuizzes();
    initRecallBoxes();
  });
})();
