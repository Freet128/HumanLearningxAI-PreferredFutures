/* Discussion board
 *
 * All reads and writes go through `BoardStore`. It currently uses the
 * browser's localStorage, so posts are visible only on the device that
 * made them. To make the board shared, replace the two methods below
 * with calls to a backend (e.g. a Vercel serverless function + database):
 *
 *   list()      -> Promise<Post[]>   newest first
 *   add(post)   -> Promise<Post>     returns the saved post
 *
 * Post shape: { id, name, topic, comment, createdAt (ISO string) }
 */
const BoardStore = {
  KEY: 'plf-discussion-posts-v1',

  async list() {
    try {
      const posts = JSON.parse(localStorage.getItem(this.KEY) || '[]');
      return posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch {
      return [];
    }
  },

  async add({ name, topic, comment }) {
    const post = {
      id: (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()),
      name, topic, comment,
      createdAt: new Date().toISOString(),
    };
    const posts = await this.list();
    posts.unshift(post);
    localStorage.setItem(this.KEY, JSON.stringify(posts));
    return post;
  },
};

(function () {
  'use strict';
  const form = document.getElementById('post-form');
  const postsEl = document.getElementById('posts');
  const countEl = document.getElementById('post-count');
  const filterEl = document.getElementById('filter');
  const errEl = document.getElementById('form-error');

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  const fmt = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

  async function render() {
    const all = await BoardStore.list();
    const f = filterEl.value;
    const posts = f ? all.filter((p) => p.topic === f) : all;
    countEl.textContent = posts.length;
    if (!posts.length) {
      postsEl.innerHTML = '<div class="empty">' + (f ? 'No posts on this topic yet.' : 'No posts yet. Be the first to share your feedback.') + '</div>';
      return;
    }
    postsEl.innerHTML = posts.map((p) =>
      '<article class="card post fade-in">' +
        '<div class="who" aria-hidden="true">' + esc(initials(p.name)) + '</div>' +
        '<div><header><strong>' + esc(p.name) + '</strong><span class="tag navy">' + esc(p.topic) + '</span>' +
        '<time datetime="' + esc(p.createdAt) + '">' + esc(fmt(p.createdAt)) + '</time></header>' +
        '<p>' + esc(p.comment) + '</p></div>' +
      '</article>'
    ).join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.elements.namedItem("name").value.trim();
    const comment = form.elements.namedItem("comment").value.trim();
    const topic = form.elements.namedItem("topic").value;
    if (!name || !comment) {
      errEl.textContent = 'Please add your name and a comment.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    await BoardStore.add({ name, topic, comment });
    localStorage.setItem('plf-discussion-name', name);
    form.elements.namedItem("comment").value = '';
    filterEl.value = '';
    render();
  });

  filterEl.addEventListener('change', render);
  form.elements.namedItem("name").value = localStorage.getItem('plf-discussion-name') || '';
  render();
})();
