const articleElement = document.getElementById('article');
const articleMessage = document.getElementById('article-message');
const slug = new URLSearchParams(window.location.search).get('slug');

function appendArticleContent(body) {
    const container = document.getElementById('article-body');
    const toc = document.getElementById('article-toc');
    if (/<\/?[a-z][\s\S]*>/i.test(body)) {
        container.innerHTML = body;
        const headings = container.querySelectorAll('h2, h3');
        headings.forEach((heading, index) => {
            const id = `section-${index + 1}`;
            heading.id = id;
            const link = document.createElement('a');
            link.href = `#${id}`;
            link.textContent = heading.textContent;
            toc.append(link);
        });
        if (!headings.length) document.querySelector('.toc').hidden = true;
        return;
    }

    const lines = body.split(/\r?\n/);
    let paragraphLines = [];
    let headingCount = 0;

    function flushParagraph() {
        if (!paragraphLines.length) return;
        const paragraph = document.createElement('p');
        paragraph.textContent = paragraphLines.join(' ');
        container.append(paragraph);
        paragraphLines = [];
    }

    lines.forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed) {
            flushParagraph();
            return;
        }
        if (trimmed.startsWith('## ')) {
            flushParagraph();
            const title = trimmed.slice(3).trim();
            if (!title) return;
            headingCount += 1;
            const id = `section-${headingCount}`;
            const heading = document.createElement('h2');
            heading.id = id;
            heading.textContent = title;
            container.append(heading);
            const link = document.createElement('a');
            link.href = `#${id}`;
            link.textContent = title;
            toc.append(link);
            return;
        }
        paragraphLines.push(trimmed);
    });
    flushParagraph();
    if (!headingCount) {
        document.querySelector('.toc').hidden = true;
    }
}

function appendArticlePdf(post) {
    if (!post.articlePdfUrl) return;

    const section = document.createElement('section');
    section.className = 'article-pdf';
    const heading = document.createElement('h2');
    heading.textContent = 'Attached PDF';
    const viewer = document.createElement('iframe');
    viewer.src = `${post.articlePdfUrl}#toolbar=0&navpanes=0`;
    viewer.title = post.articlePdfName || 'Article PDF viewer';
    viewer.loading = 'lazy';
    section.append(heading, viewer);
    document.getElementById('article-body').appendChild(section);
}

async function loadArticle() {
    if (!slug) {
        articleMessage.textContent = 'No article was selected. Return to the article list to choose one.';
        return;
    }

    try {
        const post = await window.blogApi(`/blogs/${encodeURIComponent(slug)}`);
        document.title = `${post.title} | LegalNotes`;
        document.getElementById('article-title').textContent = post.title;
        document.getElementById('article-summary').textContent = post.summary;
        document.getElementById('article-byline').textContent =
            `${post.author} · ${new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`;
        const tags = document.getElementById('article-tags');
        (post.tags || []).forEach((tag) => {
            const item = document.createElement('span');
            item.className = 'tag';
            item.textContent = tag;
            tags.append(item);
        });
        if (post.imageUrl) {
            const cover = document.getElementById('article-cover');
            cover.src = post.imageUrl;
            cover.alt = post.title;
            cover.hidden = false;
        }
        if (post.htmlContent) {
            const preview = document.createElement('iframe');
            preview.className = 'html-source-content';
            preview.title = 'Isolated HTML article content';
            window.setSandboxedHtml(preview, post.htmlContent);
            document.getElementById('article-body').appendChild(preview);
            document.querySelector('.toc').hidden = true;
        } else {
            appendArticleContent(post.body);
        }
        appendArticlePdf(post);
        articleElement.hidden = false;
        articleMessage.hidden = true;

        const related = await window.blogApi('/blogs?limit=4');
        const relatedPosts = related.results.filter((item) => item.slug !== post.slug).slice(0, 3);
        if (relatedPosts.length) {
            const relatedSection = document.getElementById('related-section');
            relatedPosts.forEach((item) => document.getElementById('related-articles').append(window.createArticleCard(item)));
            relatedSection.hidden = false;
        }
    } catch (error) {
        articleMessage.textContent = `${error.message}. The article may have been removed or the backend may be unavailable.`;
    }
}

loadArticle();
