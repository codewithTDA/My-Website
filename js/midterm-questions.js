const language = document.body.dataset.language === 'hi' ? 'hi' : 'en';
const copy = language === 'hi'
    ? {
        allQuestions: 'सभी प्रश्न',
        noQuestions: 'इस भाषा में अभी कोई प्रश्न प्रकाशित नहीं है।',
        noSubjectQuestions: 'इस विषय के लिए अभी कोई प्रश्न प्रकाशित नहीं है।',
        question: 'प्रश्न',
        answer: 'उत्तर',
        enterFullscreen: 'पूरी स्क्रीन खोलें',
        exitFullscreen: 'पूरी स्क्रीन से बाहर आएँ',
        attachedPdf: 'संलग्न PDF',
        currentPdf: 'मौजूदा PDF: ',
        removePdf: 'मौजूदा PDF हटाएँ',
        pdfViewerTitle: 'उत्तर PDF दर्शक',
        answerPlaceholder: 'यहाँ उत्तर लिखें…',
        answerRequired: 'कृपया उत्तर लिखें।',
        answerTooLong: 'उत्तर 40,000 अक्षरों से छोटा होना चाहिए।',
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
        deleteTitle: 'प्रश्न हटाएँ?',
        confirmDelete: (question) => `क्या आप इस प्रश्न को हमेशा के लिए हटाना चाहते हैं? ${question}`,
        deleting: 'प्रश्न हटाया जा रहा है…',
        deleted: 'प्रश्न सफलतापूर्वक हटा दिया गया।',
        deleteError: 'प्रश्न हटाया नहीं जा सका। कृपया पुनः प्रयास करें।',
        deleteEndpointUnavailable: 'Delete API सर्वर पर उपलब्ध नहीं है। Backend को latest code के साथ restart/deploy करें।',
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
        enterFullscreen: 'Open full screen',
        exitFullscreen: 'Exit full screen',
        attachedPdf: 'Attached PDF',
        currentPdf: 'Current PDF: ',
        removePdf: 'Remove current PDF',
        pdfViewerTitle: 'Answer PDF viewer',
        answerPlaceholder: 'Write your answer here...',
        answerRequired: 'Please write an answer.',
        answerTooLong: 'The answer must be 40,000 characters or fewer.',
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
        deleteTitle: 'Delete question?',
        confirmDelete: (question) => `Permanently delete this question? ${question}`,
        deleting: 'Deleting question…',
        deleted: 'Question deleted successfully.',
        deleteError: 'Unable to delete the question. Please try again.',
        deleteEndpointUnavailable: 'The delete API is not available on the server. Restart/deploy the backend with the latest code.',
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
const deleteEditedQuestionButton = document.getElementById('delete-edit-question');
const questionDeleteDialog = document.getElementById('question-delete-dialog');
const questionDeleteForm = document.getElementById('question-delete-form');
const questionDeleteMessage = document.getElementById('question-delete-message');
const subjectSelect = document.getElementById('question-subject-options');
const currentPdfMessage = document.getElementById('question-pdf-current');
const removePdfLabel = document.getElementById('question-pdf-remove-wrap');
const questionHtmlSource = questionForm.elements.namedItem('htmlContent');
const questionHtmlPreview = document.getElementById('question-html-preview');
document.getElementById('question-pdf-remove-label').textContent = copy.removePdf;
const Delta = Quill.import('delta');
const questionAnswerEditor = new Quill('#question-answer-editor', {
    theme: 'snow',
    placeholder: copy.answerPlaceholder,
    modules: {
        toolbar: [
            [{ header: [2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ color: [] }, { background: [] }],
            [{ list: 'ordered' }],
            ['blockquote', 'link'],
            ['clean']
        ],
        clipboard: {
            matchers: [
                ['[color], [bgcolor]', (node, delta) => {
                    const formats = {};
                    if (node.hasAttribute('color')) formats.color = node.getAttribute('color');
                    if (node.hasAttribute('bgcolor')) formats.background = node.getAttribute('bgcolor');
                    return Object.keys(formats).length
                        ? delta.compose(new Delta().retain(delta.length(), formats))
                        : delta;
                }]
            ]
        }
    }
});
questionAnswerEditor.root.setAttribute('aria-label', language === 'hi' ? 'उत्तर' : 'Answer');
questionAnswerEditor.root.setAttribute('aria-required', 'true');
let questions = [];
let selectedSubject = '';
let editingSlug = '';
let editingQuestion = null;
let deletingQuestion = null;

function updateQuestionHtmlPreview() {
    const source = questionHtmlSource.value.trim();
    questionHtmlPreview.hidden = !source;
    if (source) window.setSandboxedHtml(questionHtmlPreview, source);
    else questionHtmlPreview.srcdoc = '';
}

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

function showCurrentPdf(url, name) {
    currentPdfMessage.replaceChildren();
    currentPdfMessage.hidden = !url;
    removePdfLabel.hidden = !url;
    questionForm.elements.removeAnswerPdf.checked = false;
    if (!url) return;

    currentPdfMessage.append(document.createTextNode(copy.currentPdf));
    currentPdfMessage.append(document.createTextNode(name || 'PDF'));
}

function appendAnswerPdf(answer, container) {
    if (!answer.answerPdfUrl) return;

    const section = document.createElement('section');
    section.className = 'midterm-answer-pdf';
    const heading = document.createElement('h4');
    heading.textContent = copy.attachedPdf;
    const viewer = document.createElement('iframe');
    viewer.src = `${answer.answerPdfUrl}#toolbar=0&navpanes=0`;
    viewer.title = answer.answerPdfName || copy.pdfViewerTitle;
    viewer.loading = 'lazy';
    section.append(heading, viewer);
    container.appendChild(section);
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
        const pastedHtml = answer.htmlContent ||
            window.extractEscapedHtmlDocument(answer.answer);
        if (pastedHtml) {
            const preview = document.createElement('iframe');
            preview.className = 'html-source-content';
            preview.title = language === 'hi' ? 'अलग-थलग HTML सामग्री' : 'Isolated HTML content';
            window.setSandboxedHtml(preview, pastedHtml);
            answerContainer.appendChild(preview);
        } else {
            appendAnswerContent(answerContainer, answer.answer);
        }
        appendAnswerPdf(answer, answerContainer);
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

    const viewActions = document.createElement('div');
    viewActions.className = 'question-view-actions';
    const fullscreenButton = document.createElement('button');
    fullscreenButton.type = 'button';
    fullscreenButton.className = 'question-fullscreen-button';
    fullscreenButton.textContent = copy.enterFullscreen;
    fullscreenButton.setAttribute('aria-pressed', 'false');
    fullscreenButton.addEventListener('click', () => {
        const entering = !item.classList.contains('is-fullscreen');
        if (entering) {
            document.querySelectorAll('.midterm-question.is-fullscreen').forEach((activeItem) => {
                activeItem.classList.remove('is-fullscreen');
                activeItem.querySelector('.question-fullscreen-button').textContent = copy.enterFullscreen;
                activeItem.querySelector('.question-fullscreen-button').setAttribute('aria-pressed', 'false');
            });
        }
        item.classList.toggle('is-fullscreen', entering);
        fullscreenButton.textContent = entering ? copy.exitFullscreen : copy.enterFullscreen;
        fullscreenButton.setAttribute('aria-pressed', String(entering));
        document.body.classList.toggle('question-fullscreen-open', entering);
    });
    viewActions.appendChild(fullscreenButton);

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
    details.append(questionHeader, viewActions, answerContainer);
    item.append(details, actions);
    details.addEventListener('toggle', () => {
        if (!details.open && item.classList.contains('is-fullscreen')) {
            item.classList.remove('is-fullscreen');
            fullscreenButton.textContent = copy.enterFullscreen;
            fullscreenButton.setAttribute('aria-pressed', 'false');
            document.body.classList.remove('question-fullscreen-open');
        }
        if (details.open && answerContainer.dataset.loaded !== 'true') {
            loadAnswer(question, answerContainer);
        }
    });
    results.appendChild(item);
}

document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    const fullscreenItem = document.querySelector('.midterm-question.is-fullscreen');
    if (!fullscreenItem) return;

    fullscreenItem.classList.remove('is-fullscreen');
    const fullscreenButton = fullscreenItem.querySelector('.question-fullscreen-button');
    fullscreenButton.textContent = copy.enterFullscreen;
    fullscreenButton.setAttribute('aria-pressed', 'false');
    document.body.classList.remove('question-fullscreen-open');
});

function resetFormForNewQuestion() {
    editingSlug = '';
    editingQuestion = null;
    deleteEditedQuestionButton.hidden = true;
    deleteEditedQuestionButton.disabled = false;
    questionForm.elements.question.value = '';
    questionForm.elements.summary.value = '';
    questionHtmlSource.value = '';
    updateQuestionHtmlPreview();
    questionForm.elements.answerPdf.value = '';
    showCurrentPdf('', '');
    questionAnswerEditor.setContents([]);
    questionForm.elements.adminKey.value = '';
    document.getElementById('question-form-title').textContent = copy.addTitle;
    questionForm.querySelector('[type="submit"]').textContent = copy.publishButton;
    questionForm.querySelector('[type="submit"]').disabled = false;
}

function beginDeleteQuestion(question) {
    deletingQuestion = question;
    questionDeleteForm.elements.adminKey.value = '';
    document.getElementById('question-delete-title').textContent = copy.deleteTitle;
    document.getElementById('question-delete-description').textContent = copy.confirmDelete(question.question);
    questionDeleteMessage.textContent = '';
    questionDeleteMessage.removeAttribute('data-state');
    questionDeleteForm.querySelector('[type="submit"]').disabled = false;
    questionDeleteDialog.showModal();
    questionDeleteForm.elements.adminKey.focus();
}

async function loadQuestionForEditing(question, editButton) {
    editingSlug = question.slug;
    editingQuestion = question;
    deleteEditedQuestionButton.hidden = false;
    deleteEditedQuestionButton.disabled = true;
    questionForm.elements.subject.value = question.subject || 'Indian Contract Act, 1872';
    questionForm.elements.question.value = question.question;
    questionForm.elements.summary.value = question.summary || '';
    questionHtmlSource.value = '';
    updateQuestionHtmlPreview();
    questionForm.elements.answerPdf.value = '';
    showCurrentPdf('', '');
    questionAnswerEditor.setContents([]);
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
        const pastedHtml = answer.htmlContent ||
            window.extractEscapedHtmlDocument(answer.answer);
        if (pastedHtml) {
            questionAnswerEditor.setText('');
            questionHtmlSource.value = pastedHtml;
        } else {
            questionAnswerEditor.root.innerHTML = answer.answer;
            questionHtmlSource.value = '';
        }
        updateQuestionHtmlPreview();
        showCurrentPdf(answer.answerPdfUrl, answer.answerPdfName);
        questionFormMessage.textContent = '';
        questionFormMessage.removeAttribute('data-state');
        questionForm.querySelector('[type="submit"]').disabled = false;
        questionForm.elements.adminKey.focus();
    } catch (error) {
        questionFormMessage.textContent = error instanceof Error ? error.message : copy.editLoadError;
        questionFormMessage.dataset.state = 'error';
    } finally {
        editButton.disabled = false;
        deleteEditedQuestionButton.disabled = false;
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

document.querySelectorAll('[data-close-question-delete]').forEach((button) => {
    button.addEventListener('click', () => questionDeleteDialog.close());
});

deleteEditedQuestionButton.addEventListener('click', () => {
    if (editingQuestion) beginDeleteQuestion(editingQuestion);
});

questionDialog.addEventListener('click', (event) => {
    if (event.target === questionDialog) questionDialog.close();
});

questionDeleteDialog.addEventListener('click', (event) => {
    if (event.target === questionDeleteDialog) questionDeleteDialog.close();
});

questionDeleteDialog.addEventListener('close', () => {
    questionDeleteForm.elements.adminKey.value = '';
    deletingQuestion = null;
});

questionDeleteForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!deletingQuestion) {
        questionDeleteMessage.textContent = copy.deleteError;
        questionDeleteMessage.dataset.state = 'error';
        return;
    }

    const adminKey = questionDeleteForm.elements.adminKey.value.trim();
    const submitButton = questionDeleteForm.querySelector('[type="submit"]');
    submitButton.disabled = true;
    questionDeleteMessage.textContent = copy.deleting;
    questionDeleteMessage.dataset.state = 'pending';

    try {
        const deletedSlug = deletingQuestion.slug;
        const response = await fetch(
            `${window.API_BASE_URL}/admin/ictanswer/${encodeURIComponent(deletedSlug)}`,
            {
                method: 'DELETE',
                headers: { 'x-admin-key': adminKey }
            }
        );
        let payload;
        try {
            payload = JSON.parse(await response.text());
        } catch {
            throw new Error(copy.deleteEndpointUnavailable);
        }
        if (!response.ok) {
            throw new Error(payload.message || copy.deleteError);
        }

        questionDeleteMessage.textContent = copy.deleted;
        questionDeleteMessage.dataset.state = 'success';
        questionDeleteDialog.close();
        if (editingSlug === deletedSlug) {
            questionDialog.close();
            resetFormForNewQuestion();
        }
        await loadQuestions();
    } catch (error) {
        questionDeleteMessage.textContent = error instanceof Error ? error.message : copy.deleteError;
        questionDeleteMessage.dataset.state = 'error';
    } finally {
        submitButton.disabled = false;
    }
});

questionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(questionForm);
    const adminKey = formData.get('adminKey').trim();
    const subject = formData.get('subject').trim();
    const answer = questionAnswerEditor.root.innerHTML.trim();
    const htmlContent = questionHtmlSource.value.trim();
    const submitButton = questionForm.querySelector('[type="submit"]');
    const isEditing = Boolean(editingSlug);
    let saved = false;
    if (!questionAnswerEditor.getText().trim() && !htmlContent) {
        questionFormMessage.textContent = copy.answerRequired;
        questionFormMessage.dataset.state = 'error';
        return;
    }
    if (answer.length > 40000) {
        questionFormMessage.textContent = copy.answerTooLong;
        questionFormMessage.dataset.state = 'error';
        return;
    }
    formData.delete('answerPdf');
    const answerPdf = questionForm.elements.answerPdf.files[0];
    if (answerPdf) formData.append('answerPdf', answerPdf);
    formData.set('language', language);
    formData.set('answer', answer);
    formData.set('htmlContent', htmlContent);
    formData.set(
        'removeAnswerPdf',
        questionForm.elements.removeAnswerPdf.checked ? 'true' : 'false'
    );
    submitButton.disabled = true;
    questionFormMessage.textContent = isEditing ? copy.updating : copy.submitting;
    questionFormMessage.dataset.state = 'pending';

    try {
        const endpoint = isEditing
            ? `${window.API_BASE_URL}/admin/ictanswer/${encodeURIComponent(editingSlug)}`
            : `${window.API_BASE_URL}/admin/ictanswer`;
        const response = await fetch(endpoint, {
            method: isEditing ? 'PUT' : 'POST',
            headers: { 'x-admin-key': adminKey },
            body: formData
        });
        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.message || copy.submitError);
        }

        questionForm.elements.adminKey.value = '';
        selectedSubject = subject;
        saved = true;
        if (isEditing) {
            questionForm.elements.answerPdf.value = '';
            showCurrentPdf(payload.question.answerPdfUrl, payload.question.answerPdfName);
            questionFormMessage.textContent = copy.updated;
            questionFormMessage.dataset.state = 'success';
        } else {
            questionForm.elements.question.value = '';
            questionForm.elements.summary.value = '';
            questionHtmlSource.value = '';
            updateQuestionHtmlPreview();
            questionForm.elements.answerPdf.value = '';
            showCurrentPdf('', '');
            questionAnswerEditor.setContents([]);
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

questionHtmlSource.addEventListener('input', updateQuestionHtmlPreview);
loadQuestions();
