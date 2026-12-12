window.BLOG_API_BASE = window.BLOG_API_BASE || window.API_BASE_URL;
if (!window.BLOG_API_BASE) {
    throw new Error('Load js/api-config.js before the blog scripts.');
}

window.blogApi = async function (path, options) {
    const response = await fetch(`${window.BLOG_API_BASE}${path}`, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`);
    }
    return data;
};

window.createArticleCard = function (post) {
    const card = document.createElement('article');
    card.className = 'article-card';
    const link = document.createElement('a');
    link.className = 'card-link';
    link.href = `blog-post.html?slug=${encodeURIComponent(post.slug)}`;

    if (post.imageUrl) {
        const image = document.createElement('img');
        image.className = 'card-image';
        image.src = post.imageUrl;
        image.alt = '';
        image.loading = 'lazy';
        link.append(image);
    }

    const content = document.createElement('div');
    content.className = 'card-content';
    const date = document.createElement('p');
    date.className = 'card-date';
    date.textContent = post.createdAt ? new Date(post.createdAt).toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric'
    }) : '';
    const heading = document.createElement('h3');
    heading.textContent = post.title;
    const summary = document.createElement('p');
    summary.className = 'card-summary';
    summary.textContent = post.summary;
    const readMore = document.createElement('span');
    readMore.className = 'read-more';
    readMore.textContent = 'Read article →';
    content.append(date, heading, summary, readMore);
    link.append(content);
    card.append(link);
    return card;
};
