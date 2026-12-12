const ratingEls = document.querySelectorAll(".feedback_rating");
const feedbackButton = document.getElementById("feedback_btn");
const feedbackContainer = document.getElementById("feedback_container");
const feedbackApiUrl =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000/api/reviewData"
    : "https://backend-v8t8.onrender.com/api/reviewData";

let selectedRating = "";
let feedbackStatus = feedbackContainer.querySelector(".feedback-status");

if (!feedbackStatus) {
  feedbackStatus = document.createElement("p");
  feedbackStatus.className = "feedback-status";
  feedbackStatus.setAttribute("role", "status");
  feedbackStatus.setAttribute("aria-live", "polite");
  feedbackButton.insertAdjacentElement("afterend", feedbackStatus);
}

ratingEls.forEach((ratingEl) => {
  ratingEl.addEventListener("click", (event) => {
    const clickedRating = event.target.closest(".feedback_rating");
    if (!clickedRating) {
      return;
    }

    ratingEls.forEach((element) => element.classList.remove("active"));
    selectedRating = clickedRating.querySelector("small").textContent.trim();
    clickedRating.classList.add("active");
    feedbackStatus.textContent = "";
    feedbackStatus.dataset.state = "";
  });
});

feedbackButton.addEventListener("click", async () => {
  if (!selectedRating || feedbackButton.disabled) {
    return;
  }

  feedbackButton.disabled = true;
  feedbackContainer.setAttribute("aria-busy", "true");
  feedbackStatus.dataset.state = "pending";
  feedbackStatus.textContent = "Sending your feedback...";

  try {
    const response = await fetch(feedbackApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ rating: selectedRating })
    });
    const responseText = await response.text();
    let result = {};

    if (responseText) {
      try {
        const parsedResult = JSON.parse(responseText);
        if (parsedResult && typeof parsedResult === "object") {
          result = parsedResult;
        }
      } catch {
        result = {};
      }
    }

    if (!response.ok || result.success === false) {
      throw new Error(
        typeof result.message === "string"
          ? result.message
          : "Your feedback could not be sent. Please try again."
      );
    }

    feedbackContainer.innerHTML = "";
    const thankYou = document.createElement("strong");
    thankYou.textContent = "Thank You!";
    const rating = document.createElement("p");
    rating.textContent = `Feedback: ${selectedRating}`;
    const message = document.createElement("p");
    message.textContent = "We'll use your feedback to improve our customer support.";
    feedbackContainer.append(thankYou, rating, message);
  } catch (error) {
    console.error("Feedback submission failed:", error);
    feedbackStatus.dataset.state = "error";
    feedbackStatus.textContent =
      error instanceof Error && error.message
        ? error.message
        : "Something went wrong while sending your feedback. Please try again.";
  } finally {
    feedbackButton.disabled = false;
    feedbackContainer.removeAttribute("aria-busy");
  }
});
