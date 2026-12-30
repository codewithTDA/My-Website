const answerMessage = document.getElementById('answer-message');
const answerContent = document.getElementById('answer-content');

function appendAnswerParagraphs(container, text) {
    text.split(/\n{2,}/).filter(Boolean).forEach((paragraphText) => {
        const paragraph = document.createElement('p');
        paragraph.textContent = paragraphText;
        container.appendChild(paragraph);
    });
}

function appendAnswerContent(container, content) {
    if (/<(?:h2|h3|p|strong|em|u|s|ol|ul|li|blockquote|a|br)(?:\s|>|\/)/i.test(content)) {
        container.insertAdjacentHTML('beforeend', content);
        return;
    }
    appendAnswerParagraphs(container, content);
}

async function loadAnswer() {
    const slug = new URLSearchParams(window.location.search).get('slug');
    if (!slug) {
        answerMessage.textContent = 'Choose a question from the questions page.';
        return;
    }

    try {
        const response = await fetch(`${window.API_BASE_URL}/ictanswer/${encodeURIComponent(slug)}`);
        const answer = await response.json();
        if (!response.ok) {
            throw new Error(answer.message || 'Unable to load this answer.');
        }

        document.title = `${answer.question} | LegalNotes`;
        document.getElementById('question-number').textContent = `QUESTION ${answer.questionNumber}`;
        document.getElementById('question-title').textContent = answer.question;
        document.getElementById('question-summary').textContent = answer.summary;
        const pastedHtml = answer.htmlContent ||
            window.extractEscapedHtmlDocument(answer.answer);
        if (pastedHtml) {
            const preview = document.createElement('iframe');
            preview.className = 'html-source-content';
            preview.title = 'Isolated HTML answer content';
            window.setSandboxedHtml(preview, pastedHtml);
            document.getElementById('answer-body').appendChild(preview);
        } else {
            appendAnswerContent(document.getElementById('answer-body'), answer.answer);
        }

        const judgmentResults = document.getElementById('judgment-results');
        answer.landmarkJudgments.forEach((judgment) => {
            const item = document.createElement('article');
            item.className = 'judgment-card';
            const name = document.createElement('h3');
            name.textContent = judgment.name;
            const citation = document.createElement('p');
            citation.className = 'judgment-citation';
            citation.textContent = judgment.citation || 'Citation not supplied';
            const principle = document.createElement('p');
            principle.textContent = judgment.principle;
            item.append(name, citation, principle);
            judgmentResults.appendChild(item);
        });

        answerMessage.hidden = true;
        answerContent.hidden = false;
    } catch (error) {
        answerMessage.textContent = error instanceof Error ? error.message : 'Unable to load this answer.';
        answerMessage.dataset.state = 'error';
    }
}

loadAnswer();
