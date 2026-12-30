const publishForm = document.getElementById('publish-form');
const publishMessage = document.getElementById('publish-message');
const adminListMessage = document.getElementById('admin-list-message');
const adminPostsList = document.getElementById('admin-posts-list');
const adminKeyInput = document.getElementById('admin-key');
const submitArticleButton = document.getElementById('submit-article');
const cancelEditButton = document.getElementById('cancel-edit');
const coverImageFile = document.getElementById('cover-image-file');
const coverImageUrl = publishForm.elements.namedItem('imageUrl');
const coverImagePreview = document.getElementById('cover-image-preview');
const coverImageName = document.getElementById('cover-image-name');
const articlePdfFile = document.getElementById('article-pdf-file');
const currentArticlePdf = document.getElementById('article-pdf-current');
const removeArticlePdfWrap = document.getElementById('remove-article-pdf-wrap');
const articleHtmlSource = publishForm.elements.namedItem('htmlContent');
const articleHtmlPreview = document.getElementById('article-html-preview');
const draftStorageKey = 'legalnotes-blog-draft-v1';
const Delta = Quill.import('delta');
const articleEditor = new Quill('#article-editor', {
    theme: 'snow',
    placeholder: 'Write your article here...',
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

let editingId = null;
let draftTimer;
let previewObjectUrl = '';

function showMessage(element, message, state) {
    element.textContent = message;
    if (state) element.dataset.state = state;
    else delete element.dataset.state;
}

function clearSavedDraft() {
    try {
        localStorage.removeItem(draftStorageKey);
        return true;
    } catch (error) {
        console.error('Unable to clear the local blog draft:', error);
        return false;
    }
}

function showCoverPreview(url, name) {
    if (previewObjectUrl && previewObjectUrl !== url) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = '';
    }
    if (!url) {
        coverImagePreview.hidden = true;
        coverImagePreview.removeAttribute('src');
        coverImageName.textContent = '';
        return;
    }
    coverImagePreview.src = url;
    coverImagePreview.hidden = false;
    coverImageName.textContent = name || '';
}

function showArticlePdf(url, name) {
    currentArticlePdf.replaceChildren();
    currentArticlePdf.hidden = !url;
    removeArticlePdfWrap.hidden = !url;
    publishForm.elements.namedItem('removeArticlePdf').checked = false;
    if (!url) return;

    currentArticlePdf.append(document.createTextNode('Current article PDF: '));
    currentArticlePdf.append(document.createTextNode(name || 'PDF'));
}

function updateHtmlPreview() {
    const source = articleHtmlSource.value.trim();
    articleHtmlPreview.hidden = !source;
    if (source) window.setSandboxedHtml(articleHtmlPreview, source);
    else articleHtmlPreview.srcdoc = '';
}

function coverPreviewUrl(imageUrl) {
    if (imageUrl.startsWith('/uploads/blog-images/')) {
        const backendOrigin = window.BACKEND_PUBLIC_URL ||
            window.BLOG_API_BASE.replace(/\/api\/?$/, '');
        return `${backendOrigin}${imageUrl}`;
    }
    return imageUrl;
}

function resetArticleForm() {
    const adminKey = adminKeyInput.value;
    publishForm.reset();
    adminKeyInput.value = adminKey;
    articleEditor.setText('');
    updateHtmlPreview();
    showCoverPreview('', '');
    showArticlePdf('', '');
}

function getArticlePayload() {
    const formData = new FormData(publishForm);
    return {
        title: String(formData.get('title') || '').trim(),
        summary: String(formData.get('summary') || '').trim(),
        body: articleEditor.root.innerHTML,
        htmlContent: String(formData.get('htmlContent') || ''),
        author: String(formData.get('author') || '').trim(),
        imageUrl: String(formData.get('imageUrl') || '').trim(),
        tags: String(formData.get('tags') || '').split(',').map((tag) => tag.trim()).filter(Boolean)
    };
}

function toMultipartPayload(payload) {
    const multipart = new FormData();
    multipart.append('title', payload.title);
    multipart.append('summary', payload.summary);
    multipart.append('body', payload.body);
    multipart.append('htmlContent', payload.htmlContent);
    multipart.append('author', payload.author);
    multipart.append('imageUrl', payload.imageUrl);
    multipart.append('tags', JSON.stringify(payload.tags));
    if (coverImageFile.files[0]) multipart.append('image', coverImageFile.files[0]);
    if (articlePdfFile.files[0]) multipart.append('articlePdf', articlePdfFile.files[0]);
    multipart.append(
        'removeArticlePdf',
        publishForm.elements.namedItem('removeArticlePdf').checked ? 'true' : 'false'
    );
    return multipart;
}

function saveDraft() {
    const draft = getArticlePayload();
    try {
        if (!draft.title && !draft.summary && !draft.author && !draft.imageUrl &&
            !draft.tags.length && !draft.htmlContent.trim() &&
            articleEditor.getText().trim().length === 0) {
            clearSavedDraft();
            return;
        }
        delete draft.body;
        localStorage.setItem(draftStorageKey, JSON.stringify({
            draft,
            delta: articleEditor.getContents(),
            editingId,
            savedAt: new Date().toISOString()
        }));
        showMessage(publishMessage, `Draft saved in this browser at ${new Date().toLocaleTimeString()}.`);
    } catch (error) {
        console.error('Unable to save blog draft locally:', error);
        showMessage(publishMessage, 'The browser could not save this draft. Publish it before closing this page.', 'error');
    }
}

function scheduleDraftSave() {
    window.clearTimeout(draftTimer);
    draftTimer = window.setTimeout(saveDraft, 250);
}

function restoreDraft() {
    try {
        const saved = localStorage.getItem(draftStorageKey);
        if (!saved) return;
        const { draft, delta, editingId: savedEditingId, savedAt } = JSON.parse(saved);
        if (!draft || typeof draft !== 'object') throw new Error('Invalid saved draft');
        for (const name of ['title', 'summary', 'author', 'imageUrl', 'tags', 'htmlContent']) {
            const field = publishForm.elements.namedItem(name);
            if (field && typeof draft[name] === 'string') field.value = draft[name];
        }
        if (delta && Array.isArray(delta.ops)) articleEditor.setContents(delta);
        else articleEditor.setText('');
        if (typeof draft.imageUrl === 'string') {
            showCoverPreview(coverPreviewUrl(draft.imageUrl), '');
        }
        updateHtmlPreview();
        editingId = typeof savedEditingId === 'string' ? savedEditingId : null;
        if (editingId) setEditMode(true);
        const date = savedAt ? new Date(savedAt).toLocaleString() : 'earlier';
        showMessage(publishMessage, `Recovered your unsent draft saved ${date}.`);
    } catch (error) {
        console.error('Unable to restore saved blog draft:', error);
        clearSavedDraft();
        showMessage(publishMessage, 'The saved draft could not be restored and was removed.', 'error');
    }
}

function setEditMode(isEditing) {
    submitArticleButton.innerHTML = isEditing
        ? 'Save changes <span aria-hidden="true">→</span>'
        : 'Publish article <span aria-hidden="true">→</span>';
    cancelEditButton.hidden = !isEditing;
}

function adminRequest(path, options) {
    const settings = options || {};
    settings.headers = {
        ...(settings.headers || {}),
        'x-admin-key': adminKeyInput.value
    };
    return window.blogApi(path, settings);
}

function renderAdminPosts(posts) {
    adminPostsList.replaceChildren();
    if (!posts.length) {
        showMessage(adminListMessage, 'No articles have been published yet.');
        return;
    }
    showMessage(adminListMessage, `${posts.length} article${posts.length === 1 ? '' : 's'} loaded.`);
    posts.forEach((post) => {
        const item = document.createElement('article');
        item.className = 'admin-post';
        const details = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = post.title;
        const meta = document.createElement('p');
        meta.className = 'field-help';
        meta.textContent = `Updated ${new Date(post.updatedAt || post.createdAt).toLocaleDateString()} · ${post.slug}`;
        details.append(title, meta);

        const actions = document.createElement('div');
        actions.className = 'admin-post-actions';
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'secondary-button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => beginEdit(post));
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'danger-button';
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => deletePost(post));
        actions.append(editButton, deleteButton);
        item.append(details, actions);
        adminPostsList.append(item);
    });
}

async function loadAdminPosts() {
    showMessage(adminListMessage, 'Loading articles…');
    try {
        const data = await adminRequest('/admin/blogs');
        renderAdminPosts(data.results);
    } catch (error) {
        showMessage(adminListMessage, error.message, 'error');
    }
}

function beginEdit(post) {
    editingId = post.id;
    publishForm.elements.namedItem('title').value = post.title;
    publishForm.elements.namedItem('summary').value = post.summary;
    publishForm.elements.namedItem('author').value = post.author || '';
    coverImageUrl.value = post.storedImageUrl || post.imageUrl || '';
    publishForm.elements.namedItem('tags').value = (post.tags || []).join(', ');
    articleHtmlSource.value = post.htmlContent || '';
    coverImageFile.value = '';
    articlePdfFile.value = '';
    publishForm.elements.namedItem('removeArticlePdf').checked = false;
    showCoverPreview(post.imageUrl || '', '');
    updateHtmlPreview();
    showArticlePdf(post.articlePdfUrl || '', post.articlePdfName || '');
    articleEditor.root.innerHTML = post.body || '';
    setEditMode(true);
    showMessage(publishMessage, `Editing “${post.title}”.`);
    publishForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function deletePost(post) {
    if (!window.confirm(`Delete “${post.title}” permanently?`)) return;
    try {
        const data = await adminRequest(`/admin/blogs/${encodeURIComponent(post.id)}`, { method: 'DELETE' });
        showMessage(adminListMessage, data.message, 'success');
        await loadAdminPosts();
    } catch (error) {
        showMessage(adminListMessage, error.message, 'error');
    }
}

publishForm.addEventListener('input', scheduleDraftSave);
articleEditor.on('text-change', scheduleDraftSave);
articleHtmlSource.addEventListener('input', updateHtmlPreview);
document.getElementById('load-posts').addEventListener('click', loadAdminPosts);
coverImageFile.addEventListener('change', () => {
    const file = coverImageFile.files[0];
    if (file) {
        if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = URL.createObjectURL(file);
        showCoverPreview(previewObjectUrl, file.name);
    } else {
        showCoverPreview(coverPreviewUrl(coverImageUrl.value), '');
    }
    scheduleDraftSave();
});
coverImageUrl.addEventListener('change', () => {
    if (coverImageFile.files[0]) coverImageFile.value = '';
    showCoverPreview(coverPreviewUrl(coverImageUrl.value), '');
});
articlePdfFile.addEventListener('change', scheduleDraftSave);

cancelEditButton.addEventListener('click', () => {
    editingId = null;
    resetArticleForm();
    setEditMode(false);
    clearSavedDraft();
    showMessage(publishMessage, 'Edit cancelled.');
});

publishForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    window.clearTimeout(draftTimer);
    if (!articleEditor.getText().trim() && !articleHtmlSource.value.trim()) {
        showMessage(publishMessage, 'Please add article content before publishing.', 'error');
        return;
    }
    showMessage(publishMessage, editingId ? 'Saving changes…' : 'Publishing…', 'pending');
    const path = editingId ? `/admin/blogs/${encodeURIComponent(editingId)}` : '/admin/blogs';
    try {
        const data = await adminRequest(path, {
            method: editingId ? 'PUT' : 'POST',
            body: toMultipartPayload(getArticlePayload())
        });
        const draftCleared = clearSavedDraft();
        editingId = null;
        resetArticleForm();
        setEditMode(false);
        const draftNote = draftCleared ? '' : ' Your local draft could not be cleared.';
        const statusMessage = data.message.endsWith('.') ? data.message : `${data.message}.`;
        const articleUrl = new URL(
            `blog-post.html?slug=${encodeURIComponent(data.post.slug)}`,
            window.location.href
        ).href;
        showMessage(publishMessage, `${statusMessage} Open your article: ${articleUrl}.${draftNote}`, 'success');
        await loadAdminPosts();
    } catch (error) {
        showMessage(publishMessage, error.message, 'error');
    }
});

window.addEventListener('pagehide', () => {
    window.clearTimeout(draftTimer);
    saveDraft();
});

restoreDraft();
