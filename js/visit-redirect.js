const visitStartedAtKey = "legalNotesVisitStartedAt";
const redirectDelayMs = 15 * 60 * 1000;
const visitStartedAt = Number(sessionStorage.getItem(visitStartedAtKey)) || Date.now();
const registrationUrl = new URL("../LoginPage/Register.html", document.currentScript.src);
const remainingTimeMs = redirectDelayMs - (Date.now() - visitStartedAt);

sessionStorage.setItem(visitStartedAtKey, String(visitStartedAt));

if (remainingTimeMs <= 0) {
    window.location.replace(registrationUrl.href);
} else {
    window.setTimeout(() => {
        window.location.replace(registrationUrl.href);
    }, remainingTimeMs);
}
