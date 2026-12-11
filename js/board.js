/* Discussion board
 *
 * Two kinds of posts:
 *  1. Synthetic respondents: hard-coded as static <article data-seed> elements
 *     in discuss.html, so they are readable without JavaScript. This script
 *     reads them once and then renders them together with visitor posts.
 *  2. Visitor posts: all reads and writes go through `BoardStore`. It currently
 *     uses the browser's localStorage, so these posts are visible only on the
 *     device that made them. To make the board shared, replace the two methods
 *     below with calls to a backend (e.g. a Vercel serverless function + database):
 *
 *       list()      -> Promise<Post[]>   newest first
 *       add(post)   -> Promise<Post>     returns the saved post
 *
 * Post shape: { id, name, topic, comment, createdAt (ISO string), replyTo? }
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

  async add({ name, topic, comment, replyTo }) {
    const post = {
      id: (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()),
      name, topic, comment,
      createdAt: new Date().toISOString(),
    };
    if (replyTo) post.replyTo = replyTo;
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
  const byEl = document.getElementById('by');
  const errEl = document.getElementById('form-error');
  const replyBox = document.getElementById('reply-box');
  const replyName = document.getElementById('reply-name');
  const replyCancel = document.getElementById('reply-cancel');
  const formTitle = document.getElementById('form-title');
  if (!form || !postsEl) return;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  const fmt = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // ---------- Read the hard-coded synthetic posts from the page ----------
  const seed = [...postsEl.querySelectorAll('article[data-seed]')].map((el) => ({
    id: el.id,
    name: el.dataset.name,
    topic: el.dataset.topic,
    createdAt: el.querySelector('time').getAttribute('datetime'),
    replyTo: el.dataset.replyTo || '',
    synthetic: true,
    html: el.querySelector('.post-body').innerHTML,
  }));

  let replyTo = null;

  function postHtml(p, byId) {
    const parent = p.replyTo && byId.get(p.replyTo);
    const body = p.synthetic ? p.html : '<p>' + esc(p.comment) + '</p>';
    return '<article class="card post' + (p.synthetic ? ' synthetic' : '') + (p.replyTo ? ' reply' : '') + '" id="' + esc(p.id) + '">' +
      '<div class="who" aria-hidden="true">' + esc(initials(p.name)) + '</div>' +
      '<div><header><strong>' + esc(p.name) + '</strong>' +
      (p.synthetic ? '<span class="tag synth">Synthetic respondent</span>' : '<span class="tag green">Visitor</span>') +
      '<span class="tag navy">' + esc(p.topic) + '</span>' +
      '<time datetime="' + esc(p.createdAt) + '">' + esc(fmt(p.createdAt)) + '</time></header>' +
      (parent ? '<p class="reply-to">Replying to <a href="#' + esc(parent.id) + '">' + esc(parent.name) + '</a></p>' : '') +
      '<div class="post-body">' + body + '</div>' +
      '<button type="button" class="reply-btn" data-reply="' + esc(p.id) + '">Reply<span class="sr-only"> to ' + esc(p.name) + '</span></button>' +
      '</div></article>';
  }

  async function render() {
    const visitor = await BoardStore.list();
    const all = seed.concat(visitor);
    const byId = new Map(all.map((p) => [p.id, p]));
    const rootOf = (p) => { let r = p; const seen = new Set(); while (r.replyTo && byId.has(r.replyTo) && !seen.has(r.id)) { seen.add(r.id); r = byId.get(r.replyTo); } return r; };

    const topic = filterEl.value;
    const by = byEl ? byEl.value : '';
    const match = (p) => (!topic || p.topic === topic) &&
      (!by || (by === 'synthetic' ? p.synthetic : by === 'visitor' ? !p.synthetic : slug(p.name) === by));

    // Group into threads: a root post plus every reply under it, oldest reply first.
    const threads = new Map();
    all.forEach((p) => {
      const root = rootOf(p);
      if (!threads.has(root.id)) threads.set(root.id, { root, replies: [] });
      if (root !== p) threads.get(root.id).replies.push(p);
    });
    const list = [...threads.values()]
      .filter((t) => match(t.root) || t.replies.some(match))
      .sort((a, b) => {
        const la = [a.root, ...a.replies].reduce((m, p) => (p.createdAt > m ? p.createdAt : m), '');
        const lb = [b.root, ...b.replies].reduce((m, p) => (p.createdAt > m ? p.createdAt : m), '');
        return lb.localeCompare(la);
      });

    const shown = list.reduce((n, t) => n + 1 + t.replies.length, 0);
    countEl.textContent = shown;
    if (!list.length) {
      postsEl.innerHTML = '<div class="empty">No posts match these filters yet.</div>';
      return;
    }
    postsEl.innerHTML = list.map((t) =>
      '<div class="thread">' + postHtml(t.root, byId) +
      (t.replies.length ? '<div class="replies">' + t.replies.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((r) => postHtml(r, byId)).join('') + '</div>' : '') +
      '</div>'
    ).join('');
  }

  function setReply(id, name) {
    replyTo = id;
    if (replyBox) { replyBox.hidden = !id; replyName.textContent = name || ''; }
    if (formTitle) formTitle.textContent = id ? 'Reply to a post' : 'Add a post';
  }

  postsEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('.reply-btn');
    if (!btn) return;
    const all = seed.concat(await BoardStore.list());
    const p = all.find((x) => x.id === btn.dataset.reply);
    if (!p) return;
    setReply(p.id, p.name);
    form.elements.namedItem('topic').value = p.topic;
    if (!form.elements.namedItem('topic').value) form.elements.namedItem('topic').value = 'General';
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    form.elements.namedItem('comment').focus({ preventScroll: true });
  });
  if (replyCancel) replyCancel.addEventListener('click', () => setReply(null));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.elements.namedItem('name').value.trim();
    const comment = form.elements.namedItem('comment').value.trim();
    const topic = form.elements.namedItem('topic').value;
    if (!name || !comment) {
      errEl.textContent = 'Please add your name and a comment.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    const post = await BoardStore.add({ name, topic, comment, replyTo });
    localStorage.setItem('plf-discussion-name', name);
    form.elements.namedItem('comment').value = '';
    filterEl.value = '';
    if (byEl) byEl.value = '';
    setReply(null);
    await render();
    const el = document.getElementById(post.id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  filterEl.addEventListener('change', render);
  if (byEl) byEl.addEventListener('change', render);

  // Deep links: discuss.html?by=annie-atticus or ?topic=Assumption%202
  const params = new URLSearchParams(location.search);
  if (byEl && params.get('by')) byEl.value = params.get('by');
  if (params.get('topic')) filterEl.value = params.get('topic');

  form.elements.namedItem('name').value = localStorage.getItem('plf-discussion-name') || '';
  render().then(() => {
    if (location.hash) { const el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
  });
})();
