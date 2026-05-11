// ═══════════════════════════════
//  STARK BLOG — Posts Module
// ═══════════════════════════════

const Posts = (() => {
  const POSTS_KEY = 'starkblog_posts';

  function getAll() {
    return JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
  }

  function save(posts) {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  }

  /** Crea nueva publicación */
  function create({ title, content, authorId, authorName }) {
    if (!title.trim() || !content.trim()) {
      return { ok: false, msg: 'Título y contenido son obligatorios.' };
    }
    if (title.trim().length < 5) {
      return { ok: false, msg: 'El título debe tener al menos 5 caracteres.' };
    }

    const post = {
      id:         Date.now().toString(),
      title:      title.trim(),
      content:    content.trim(),
      authorId,
      authorName,
      createdAt:  new Date().toISOString(),
      updatedAt:  null
    };

    const posts = getAll();
    posts.unshift(post);           // más reciente primero
    save(posts);

    return { ok: true, post };
  }

  /** Obtiene una publicación por ID */
  function getById(id) {
    return getAll().find(p => p.id === id) || null;
  }

  /** Lista publicaciones (opcionalmente filtradas por autor) */
  function list(authorId = null) {
    const all = getAll();
    return authorId ? all.filter(p => p.authorId === authorId) : all;
  }

  /** Actualiza una publicación */
  function update(id, { title, content }, userId) {
    if (!title.trim() || !content.trim()) {
      return { ok: false, msg: 'Título y contenido son obligatorios.' };
    }

    const posts = getAll();
    const idx   = posts.findIndex(p => p.id === id);

    if (idx === -1) return { ok: false, msg: 'Publicación no encontrada.' };
    if (posts[idx].authorId !== userId) return { ok: false, msg: 'No tienes permiso para editar esto.' };

    posts[idx] = {
      ...posts[idx],
      title:     title.trim(),
      content:   content.trim(),
      updatedAt: new Date().toISOString()
    };

    save(posts);
    return { ok: true, post: posts[idx] };
  }

  /** Elimina una publicación */
  function remove(id, userId) {
    const posts = getAll();
    const post  = posts.find(p => p.id === id);

    if (!post) return { ok: false, msg: 'Publicación no encontrada.' };
    if (post.authorId !== userId) return { ok: false, msg: 'No tienes permiso para eliminar esto.' };

    const filtered = posts.filter(p => p.id !== id);
    save(filtered);

    return { ok: true };
  }

  /** Formatea fecha en español */
  function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('es-PE', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  /** Extracto corto del contenido */
  function excerpt(content, maxLen = 120) {
    return content.length > maxLen
      ? content.substring(0, maxLen).trimEnd() + '…'
      : content;
  }

  return { create, getById, list, update, remove, formatDate, excerpt };
})();