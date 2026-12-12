const resultsElement = document.getElementById('blog-results');
const messageElement = document.getElementById('blog-message');
const countElement = document.getElementById('result-count');

function showBlogResults(posts, label) {
    resultsElement.replaceChildren();
    countElement.textContent = label;
    posts.forEach((post) => resultsElement.append(window.createArticleCard(post)));
    messageElement.textContent = posts.length ? '' : 'No articles found. Try another search or check back soon.';
    messageElement.hidden = posts.length > 0;
}

async function loadLatestArticles() {
    try {
        const data = await window.blogApi('/blogs');
        showBlogResults(data.results, `${data.pagination.total} article${data.pagination.total === 1 ? '' : 's'}`);
    } catch (error) {
        messageElement.textContent = `${error.message}. Check that the backend is running and MongoDB is connected.`;
        countElement.textContent = '';
    }
}

document.getElementById('blog-search').addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = document.getElementById('search-query').value.trim();
    if (query.length < 2) {
        document.getElementById('search-query').focus();
        return;
    }

    messageElement.hidden = false;
    messageElement.textContent = 'Searching…';
    try {
        const data = await window.blogApi(`/blogs/search?q=${encodeURIComponent(query)}`);
        showBlogResults(data.results, `${data.results.length} result${data.results.length === 1 ? '' : 's'} for “${data.query}”`);
    } catch (error) {
        messageElement.hidden = false;
        messageElement.textContent = error.message;
    }
});

loadLatestArticles();
