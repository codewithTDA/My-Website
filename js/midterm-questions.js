const language = document.body.dataset.language === 'hi' ? 'hi' : 'en';
const copy = language === 'hi'
    ? {
        allQuestions: 'सभी प्रश्न',
        noQuestions: 'इस भाषा में अभी कोई प्रश्न प्रकाशित नहीं है।',
        noSubjectQuestions: 'इस विषय के लिए अभी कोई प्रश्न प्रकाशित नहीं है।',
        question: 'प्रश्न',
        answer: 'उत्तर',
        judgments: 'प्रमुख निर्णय',
        loadingAnswer: 'उत्तर लोड हो रहा है…',
        loadError: 'उत्तर लोड नहीं हो सका। कृपया फिर से खोलकर प्रयास करें।',
        listError: 'प्रश्न लोड नहीं हो सके। कृपया बाद में पुनः प्रयास करें।',
        subjectError: 'विषय लोड नहीं हो सके। कृपया बाद में पुनः प्रयास करें।',
        questionCount: (count) => `${count} प्रश्न`,
        submitting: 'प्रश्न जमा हो रहा है…',
        published: 'प्रश्न सफलतापूर्वक प्रकाशित हुआ।',
        submitError: 'प्रश्न प्रकाशित नहीं हो सका। कृपया पुनः प्रयास करें।'
    }
    : {
        allQuestions: 'All questions',
        noQuestions: 'No questions are published in this language yet.',
        noSubjectQuestions: 'No questions have been published for this subject yet.',
        question: 'QUESTION',
        answer: 'Answer',
        judgments: 'Landmark judgments',
        loadingAnswer: 'Loading answer…',
        loadError: 'Unable to load this answer. Close and reopen the question to try again.',
        listError: 'Unable to load questions. Please try again later.',
        subjectError: 'Unable to load subjects. Please try again later.',
        questionCount: (count) => `${count} questions`,
        submitting: 'Publishing question…',
        published: 'Question published successfully.',
        submitError: 'Unable to publish the question. Please try again.'
    };

const results = document.getElementById('question-results');
const message = document.getElementById('questions-message');
const count = document.getElementById('question-count');
const subjectList = document.getElementById('subject-list');
const filteredEmpty = document.getElementById('filtered-empty');
const questionDialog = document.getElementById('question-dialog');
const questionForm = document.getElementById('question-form');
const questionFormMessage = document.getElementById('question-form-message');
const subjectOptions = document.getElementById('question-subject-options');
let questions = [];
let selectedSubject = '';

function appendAnswerParagraphs(container, text) {
    text.split(/\n{2,}/).filter(Boolean).forEach((paragraphText) => {
        const paragraph = document.createElement('p');
        paragraph.textContent = paragraphText;
        container.appendChild(paragraph);
    });
}

function createJudgments(answer, container) {
    if (!Array.isArray(answer.landmarkJudgments) || answer.landmarkJudgments.length === 0) return;

    const heading = document.createElement('h4');
    heading.textContent = copy.judgments;
    container.appendChild(heading);

    answer.landmarkJudgments.forEach((judgment) => {
        const card = document.createElement('article');
        card.className = 'judgment-card';
        const name = document.createElement('h3');
        name.textContent = judgment.name;
        const citation = document.createElement('p');
        citation.className = 'judgment-citation';
        citation.textContent = judgment.citation || '';
        const principle = document.createElement('p');
        principle.textContent = judgment.principle;
        card.append(name, citation, principle);
        container.appendChild(card);
    });
}

async function loadAnswer(question, answerContainer) {
    answerContainer.replaceChildren();
    const status = document.createElement('p');
    status.className = 'notice';
    status.setAttribute('role', 'status');
    status.textContent = copy.loadingAnswer;
    answerContainer.appendChild(status);

    try {
        const response = await fetch(
            `${window.API_BASE_URL}/ictanswer/${encodeURIComponent(question.slug)}?language=${language}`
        );
        const answer = await response.json();
        if (!response.ok) {
            throw new Error(answer.message || copy.loadError);
        }

        answerContainer.replaceChildren();
        const heading = document.createElement('h4');
        heading.textContent = copy.answer;
        answerContainer.appendChild(heading);
        appendAnswerParagraphs(answerContainer, answer.answer);
        createJudgments(answer, answerContainer);
        answerContainer.dataset.loaded = 'true';
    } catch (error) {
        status.textContent = error instanceof Error ? error.message : copy.loadError;
        status.dataset.state = 'error';
    }
}

function renderQuestion(question) {
    const item = document.createElement('details');
    item.className = 'midterm-question';
    item.dataset.subject = question.subject || 'Indian Contract Act, 1872';

    const questionHeader = document.createElement('summary');
    const number = document.createElement('span');
    number.className = 'midterm-question-number';
    number.textContent = `${copy.question} ${question.questionNumber}`;
    const title = document.createElement('h3');
    title.textContent = question.question;
    const summary = document.createElement('p');
    summary.className = 'midterm-question-summary';
    summary.textContent = question.summary;
    questionHeader.append(number, title, summary);

    const answerContainer = document.createElement('div');
    answerContainer.className = 'midterm-answer';
    item.append(questionHeader, answerContainer);
    item.addEventListener('toggle', () => {
        if (item.open && answerContainer.dataset.loaded !== 'true') {
            loadAnswer(question, answerContainer);
        }
    });
    results.appendChild(item);
}

function applySubjectFilter(subject) {
    selectedSubject = subject;
    results.querySelectorAll('.midterm-question').forEach((question) => {
        question.hidden = Boolean(subject) && question.dataset.subject !== subject;
    });
    subjectList.querySelectorAll('.subject-chip').forEach((chip) => {
        chip.classList.toggle('active', chip.dataset.subject === subject);
        chip.setAttribute('aria-pressed', String(chip.dataset.subject === subject));
    });

    const visibleCount = questions.filter((question) =>
        !subject || (question.subject || 'Indian Contract Act, 1872') === subject
    ).length;
    document.getElementById('questions-heading').textContent =
        subject || copy.allQuestions;
    count.textContent = copy.questionCount(visibleCount);
    filteredEmpty.hidden = !subject || visibleCount > 0;
    if (subject && visibleCount === 0) {
        filteredEmpty.textContent = copy.noSubjectQuestions;
    }
}

function renderSubjects(subjects) {
    subjectList.replaceChildren();
    subjectOptions.replaceChildren();
    subjects.forEach((subject) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'subject-chip';
        button.textContent = subject;
        button.dataset.subject = subject;
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
            applySubjectFilter(subject);
            document.getElementById('question-results').scrollIntoView({ behavior: 'smooth' });
        });
        subjectList.appendChild(button);

        const option = document.createElement('option');
        option.value = subject;
        subjectOptions.appendChild(option);
    });
    if (selectedSubject && !subjects.includes(selectedSubject)) {
        selectedSubject = '';
    }
}

async function loadQuestions() {
    try {
        const [subjectsResponse, questionsResponse] = await Promise.all([
            fetch(`${window.API_BASE_URL}/ictanswer/subjects?language=${language}`),
            fetch(`${window.API_BASE_URL}/ictanswer?language=${language}`)
        ]);
        const subjectsPayload = await subjectsResponse.json();
        if (!subjectsResponse.ok || !Array.isArray(subjectsPayload.subjects)) {
            throw new Error(subjectsPayload.message || copy.subjectError);
        }
        renderSubjects(subjectsPayload.subjects);

        const payload = await questionsResponse.json();
        if (!questionsResponse.ok || !Array.isArray(payload.results)) {
            throw new Error(payload.message || copy.listError);
        }

        results.replaceChildren();
        questions = payload.results;
        questions.forEach(renderQuestion);
        message.hidden = questions.length > 0;
        if (questions.length === 0) {
            message.textContent = copy.noQuestions;
            count.textContent = '';
        } else {
            applySubjectFilter(selectedSubject);
        }
    } catch (error) {
        message.textContent = error instanceof Error ? error.message : copy.listError;
        message.dataset.state = 'error';
    }
}

document.querySelectorAll('[data-open-question-form]').forEach((button) => {
    button.addEventListener('click', () => {
        questionForm.elements.subject.value = selectedSubject;
        questionFormMessage.textContent = '';
        questionFormMessage.removeAttribute('data-state');
        questionDialog.showModal();
        questionForm.elements.adminKey.focus();
    });
});

document.querySelectorAll('[data-close-question-form]').forEach((button) => {
    button.addEventListener('click', () => questionDialog.close());
});

questionDialog.addEventListener('click', (event) => {
    if (event.target === questionDialog) questionDialog.close();
});

questionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(questionForm);
    const adminKey = formData.get('adminKey').trim();
    const subject = formData.get('subject').trim();
    const submitButton = questionForm.querySelector('[type="submit"]');
    submitButton.disabled = true;
    questionFormMessage.textContent = copy.submitting;
    questionFormMessage.dataset.state = 'pending';

    try {
        const response = await fetch(`${window.API_BASE_URL}/admin/ictanswer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-admin-key': adminKey
            },
            body: JSON.stringify({
                language,
                subject,
                question: formData.get('question').trim(),
                summary: formData.get('summary').trim(),
                answer: formData.get('answer').trim()
            })
        });
        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.message || copy.submitError);
        }

        questionForm.elements.adminKey.value = '';
        questionForm.elements.question.value = '';
        questionForm.elements.summary.value = '';
        questionForm.elements.answer.value = '';
        selectedSubject = subject;
        questionFormMessage.textContent = copy.published;
        questionFormMessage.dataset.state = 'success';
        await loadQuestions();
    } catch (error) {
        questionFormMessage.textContent = error instanceof Error ? error.message : copy.submitError;
        questionFormMessage.dataset.state = 'error';
    } finally {
        submitButton.disabled = false;
    }
});

loadQuestions();
