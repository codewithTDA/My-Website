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
        submitError: 'प्रश्न प्रकाशित नहीं हो सका। कृपया पुनः प्रयास करें।',
        editQuestion: 'संपादित करें',
        addTitle: 'प्रश्न प्रकाशित करें',
        editTitle: 'प्रश्न संपादित करें',
        publishButton: 'प्रश्न प्रकाशित करें',
        saveButton: 'बदलाव सहेजें',
        loadingEdit: 'प्रश्न लोड हो रहा है…',
        editLoadError: 'प्रश्न संपादन के लिए लोड नहीं हो सका।',
        updating: 'बदलाव सहेजे जा रहे हैं…',
        updated: 'प्रश्न सफलतापूर्वक अपडेट हुआ।',
        updateError: 'प्रश्न अपडेट नहीं हो सका। कृपया पुनः प्रयास करें।'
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
        submitError: 'Unable to publish the question. Please try again.',
        editQuestion: 'Edit',
        addTitle: 'Add a public question',
        editTitle: 'Edit public question',
        publishButton: 'Publish question',
        saveButton: 'Save changes',
        loadingEdit: 'Loading question…',
        editLoadError: 'Unable to load this question for editing.',
        updating: 'Saving changes…',
        updated: 'Question updated successfully.',
        updateError: 'Unable to update the question. Please try again.'
    };

const results = document.getElementById('question-results');
const message = document.getElementById('questions-message');
const count = document.getElementById('question-count');
const subjectList = document.getElementById('subject-list');
const filteredEmpty = document.getElementById('filtered-empty');
const questionDialog = document.getElementById('question-dialog');
const questionForm = document.getElementById('question-form');
const questionFormMessage = document.getElementById('question-form-message');
const subjectSelect = document.getElementById('question-subject-options');
let questions = [];
let selectedSubject = '';
let editingSlug = '';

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
    const item = document.createElement('article');
    item.className = 'midterm-question';
    item.dataset.subject = question.subject || 'Indian Contract Act, 1872';

    const details = document.createElement('details');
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

    const actions = document.createElement('div');
    actions.className = 'question-actions';
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'edit-question';
    editButton.textContent = copy.editQuestion;
    editButton.addEventListener('click', () => loadQuestionForEditing(question, editButton));
    actions.appendChild(editButton);

    const answerContainer = document.createElement('div');
    answerContainer.className = 'midterm-answer';
    details.append(questionHeader, answerContainer);
    item.append(details, actions);
    details.addEventListener('toggle', () => {
        if (details.open && answerContainer.dataset.loaded !== 'true') {
            loadAnswer(question, answerContainer);
        }
    });
    results.appendChild(item);
}

function resetFormForNewQuestion() {
    editingSlug = '';
    questionForm.elements.question.value = '';
    questionForm.elements.summary.value = '';
    questionForm.elements.answer.value = '';
    questionForm.elements.adminKey.value = '';
    document.getElementById('question-form-title').textContent = copy.addTitle;
    questionForm.querySelector('[type="submit"]').textContent = copy.publishButton;
    questionForm.querySelector('[type="submit"]').disabled = false;
}

async function loadQuestionForEditing(question, editButton) {
    editingSlug = question.slug;
    questionForm.elements.subject.value = question.subject || 'Indian Contract Act, 1872';
    questionForm.elements.question.value = question.question;
    questionForm.elements.summary.value = question.summary || '';
    questionForm.elements.answer.value = '';
    questionForm.elements.adminKey.value = '';
    document.getElementById('question-form-title').textContent = copy.editTitle;
    questionForm.querySelector('[type="submit"]').textContent = copy.saveButton;
    questionForm.querySelector('[type="submit"]').disabled = true;
    questionFormMessage.textContent = copy.loadingEdit;
    questionFormMessage.dataset.state = 'pending';
    questionDialog.showModal();
    editButton.disabled = true;

    try {
        const response = await fetch(
            `${window.API_BASE_URL}/ictanswer/${encodeURIComponent(question.slug)}?language=${language}`
        );
        const answer = await response.json();
        if (!response.ok) {
            throw new Error(answer.message || copy.editLoadError);
        }

        questionForm.elements.subject.value = answer.subject || question.subject || 'Indian Contract Act, 1872';
        questionForm.elements.question.value = answer.question;
        questionForm.elements.summary.value = answer.summary || '';
        questionForm.elements.answer.value = answer.answer;
        questionFormMessage.textContent = '';
        questionFormMessage.removeAttribute('data-state');
        questionForm.querySelector('[type="submit"]').disabled = false;
        questionForm.elements.adminKey.focus();
    } catch (error) {
        questionFormMessage.textContent = error instanceof Error ? error.message : copy.editLoadError;
        questionFormMessage.dataset.state = 'error';
    } finally {
        editButton.disabled = false;
    }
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
    subjectSelect.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = language === 'hi' ? 'विषय चुनें' : 'Select a subject';
    subjectSelect.appendChild(placeholder);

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
        option.textContent = subject;
        subjectSelect.appendChild(option);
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
        resetFormForNewQuestion();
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
    const isEditing = Boolean(editingSlug);
    let saved = false;
    submitButton.disabled = true;
    questionFormMessage.textContent = isEditing ? copy.updating : copy.submitting;
    questionFormMessage.dataset.state = 'pending';

    try {
        const endpoint = isEditing
            ? `${window.API_BASE_URL}/admin/ictanswer/${encodeURIComponent(editingSlug)}`
            : `${window.API_BASE_URL}/admin/ictanswer`;
        const response = await fetch(endpoint, {
            method: isEditing ? 'PUT' : 'POST',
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
        selectedSubject = subject;
        saved = true;
        if (isEditing) {
            questionFormMessage.textContent = copy.updated;
            questionFormMessage.dataset.state = 'success';
        } else {
            questionForm.elements.question.value = '';
            questionForm.elements.summary.value = '';
            questionForm.elements.answer.value = '';
            questionFormMessage.textContent = copy.published;
            questionFormMessage.dataset.state = 'success';
        }
        await loadQuestions();
    } catch (error) {
        const fallbackMessage = isEditing ? copy.updateError : copy.submitError;
        questionFormMessage.textContent = error instanceof Error ? error.message : fallbackMessage;
        questionFormMessage.dataset.state = 'error';
    } finally {
        submitButton.disabled = saved && isEditing;
    }
});

loadQuestions();
