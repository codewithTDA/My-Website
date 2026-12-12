const contactForm = document.getElementById("form");
const contactNotification = document.getElementById("contact-notification");
const contactApiUrl =
  window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000/api/contactFormData"
    : "https://backend-v8t8.onrender.com/api/contactFormData";

if (contactForm && contactNotification) {
  const submitButton = contactForm.querySelector('button[type="submit"]');

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!submitButton || submitButton.disabled) {
      return;
    }

    contactNotification.hidden = false;
    contactNotification.dataset.state = "pending";
    contactNotification.textContent = "Sending your message...";
    submitButton.disabled = true;
    contactForm.setAttribute("aria-busy", "true");

    try {
      const formData = new FormData(contactForm);
      const response = await fetch(contactApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message")
        })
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
          result && typeof result.message === "string"
            ? result.message
            : "Your message could not be sent. Please try again."
        );
      }

      contactNotification.dataset.state = "success";
      contactNotification.textContent =
        "Thank you for reaching out! Your message has been received. I’ll connect with you shortly.";
      contactForm.reset();
    } catch (error) {
      console.error("Contact form submission failed:", error);
      contactNotification.dataset.state = "error";
      contactNotification.textContent =
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong while sending your message. Please try again.";
    } finally {
      submitButton.disabled = false;
      contactForm.removeAttribute("aria-busy");
    }
  });
}
