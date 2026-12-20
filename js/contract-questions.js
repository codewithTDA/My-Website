const results = document.getElementById('question-results');
const message = document.getElementById('questions-message');
const count = document.getElementById('question-count');

async function loadQuestions() {
    try {
        const response = await fetch(`${window.API_BASE_URL}/ictanswer`);
        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.message || 'Unable to load questions.');
        }
        if (!Array.isArray(payload.results) || payload.results.length === 0) {
            message.textContent = 'No questions are available yet.';
            count.textContent = '';
            return;
        }

        results.replaceChildren();
        payload.results.forEach((question) => {
            const card = document.createElement('article');
            card.className = 'question-card';

            const link = document.createElement('a');
            link.className = 'question-card-link';
            link.href = `contract-question.html?slug=${encodeURIComponent(question.slug)}`;

            const number = document.createElement('span');
            number.className = 'question-number';
            number.textContent = `QUESTION ${question.questionNumber}`;

            const title = document.createElement('h3');
            title.textContent = question.question;

            const summary = document.createElement('p');
            summary.textContent = question.summary;

            const readMore = document.createElement('span');
            readMore.className = 'read-more';
            readMore.textContent = 'Read answer →';

            link.append(number, title, summary, readMore);
            card.appendChild(link);
            results.appendChild(card);
        });
        count.textContent = `${payload.results.length} questions`;
        message.hidden = true;
    } catch (error) {
        message.textContent = error instanceof Error ? error.message : 'Unable to load questions.';
        message.dataset.state = 'error';
    }
}

loadQuestions();
