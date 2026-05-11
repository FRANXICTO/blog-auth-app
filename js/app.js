// ═══════════════════════════════
//  STARK BLOG — App / Router
// ═══════════════════════════════

(() => {

  /* ───────── TOAST ───────── */
  function toast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    const icons = { success: '✓', error: '✕', info: '◈' };
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${icons[type] || '◈'}</span> ${msg}`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3100);
  }

  /* ───────── ROUTER ───────── */
  const pages = {
    login:    document.getElementById('page-login'),
    register: document.getElementById('page-register'),
    blog:     document.getElementById('page-blog'),
    editor:   document.getElementById('page-editor'),
    detail:   document.getElementById('page-detail'),
  };

  let currentEditId = null;
  let currentDetailId = null;

  function navigate(page) {
    Object.values(pages).forEach(p => p && p.classList.add('hidden'));
    if (pages[page]) pages[page].classList.remove('hidden');

    // actualizar nav
    const user = Auth.currentUser();
    const navUser  = document.getElementById('nav-user');
    const navLogout = document.getElementById('nav-logout');
    const navNew   = document.getElementById('nav-new');

    if (user) {
      navUser.textContent  = user.username;
      navUser.classList.remove('hidden');
      navLogout.classList.remove('hidden');
      navNew.classList.remove('hidden');
    } else {
      navUser.classList.add('hidden');
      navLogout.classList.add('hidden');
      navNew.classList.add('hidden');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ───────── AUTH GUARDS ───────── */
  function requireAuth(then) {
    if (!Auth.isLoggedIn()) { navigate('login'); return; }
    then();
  }

  /* ════════════════════════
     LOGIN
  ════════════════════════ */
  document.getElementById('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const id  = document.getElementById('login-id').value.trim();
    const pwd = document.getElementById('login-pwd').value;
    const err = document.getElementById('login-error');

    const result = Auth.login(id, pwd);
    if (result.ok) {
      err.classList.remove('visible');
      toast(`Bienvenido, ${result.user.username}`, 'success');
      navigate('blog');
      renderPosts();
    } else {
      err.textContent = result.msg;
      err.classList.add('visible');
    }
  });

  document.getElementById('go-register').addEventListener('click', () => navigate('register'));

  /* ════════════════════════
     REGISTRO
  ════════════════════════ */
  document.getElementById('register-form').addEventListener('submit', e => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const email    = document.getElementById('reg-email').value.trim();
    const pwd      = document.getElementById('reg-pwd').value;
    const pwd2     = document.getElementById('reg-pwd2').value;
    const err      = document.getElementById('register-error');

    if (pwd !== pwd2) {
      err.textContent = 'Las contraseñas no coinciden.';
      err.classList.add('visible');
      return;
    }

    const result = Auth.register(username, email, pwd);
    if (result.ok) {
      err.classList.remove('visible');
      toast('Cuenta creada. Inicia sesión.', 'success');
      navigate('login');
      document.getElementById('register-form').reset();
    } else {
      err.textContent = result.msg;
      err.classList.add('visible');
    }
  });

  document.getElementById('go-login').addEventListener('click', () => navigate('login'));

  /* ════════════════════════
     NAV
  ════════════════════════ */
  document.getElementById('nav-logo').addEventListener('click', () => {
    if (Auth.isLoggedIn()) { navigate('blog'); renderPosts(); }
    else navigate('login');
  });

  document.getElementById('nav-logout').addEventListener('click', () => {
    Auth.logout();
    toast('Sesión cerrada.', 'info');
    navigate('login');
  });

  document.getElementById('nav-new').addEventListener('click', () => {
    requireAuth(() => openEditor(null));
  });

  /* ════════════════════════
     BLOG / POSTS LIST
  ════════════════════════ */
  function renderPosts() {
    const grid = document.getElementById('posts-grid');
    const posts = Posts.list();
    const user  = Auth.currentUser();
    grid.innerHTML = '';

    if (posts.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⬡</div>
          <h3>NO HAY PUBLICACIONES</h3>
          <p>Sé el primero en transmitir algo al mundo.</p>
        </div>`;
      return;
    }

    posts.forEach((post, i) => {
      const card = document.createElement('div');
      card.className = 'post-card';
      card.style.animationDelay = `${i * 0.06}s`;

      const isOwner = user && post.authorId === user.id;

      card.innerHTML = `
        <div class="post-card-body">
          <div class="post-card-meta">
            <span class="post-tag">STARK</span>
            <span class="post-date">${Posts.formatDate(post.createdAt)}</span>
          </div>
          <h3>${escHtml(post.title)}</h3>
          <p>${escHtml(Posts.excerpt(post.content))}</p>
        </div>
        <div class="post-card-footer">
          <button class="btn-read" data-id="${post.id}">Leer más</button>
          <div class="post-card-actions">
            ${isOwner ? `
              <button class="btn btn-ghost btn-sm" data-edit="${post.id}">Editar</button>
              <button class="btn btn-danger btn-sm" data-del="${post.id}">Eliminar</button>
            ` : ''}
          </div>
        </div>`;

      // Eventos
      card.querySelector('.btn-read').addEventListener('click', () => openDetail(post.id));

      if (isOwner) {
        card.querySelector(`[data-edit]`).addEventListener('click', e => {
          e.stopPropagation();
          openEditor(post.id);
        });
        card.querySelector(`[data-del]`).addEventListener('click', e => {
          e.stopPropagation();
          deletePost(post.id);
        });
      }

      grid.appendChild(card);
    });
  }

  function deletePost(id) {
    if (!confirm('¿Confirmas la eliminación de esta publicación?')) return;
    const user   = Auth.currentUser();
    const result = Posts.remove(id, user.id);
    if (result.ok) {
      toast('Publicación eliminada.', 'success');
      renderPosts();
    } else {
      toast(result.msg, 'error');
    }
  }

  /* ════════════════════════
     EDITOR (crear / editar)
  ════════════════════════ */
  function openEditor(postId) {
    currentEditId = postId;
    const titleEl   = document.getElementById('editor-title-input');
    const contentEl = document.getElementById('editor-content-input');
    const heading   = document.getElementById('editor-heading');
    const subheading = document.getElementById('editor-subheading');

    if (postId) {
      const post = Posts.getById(postId);
      titleEl.value   = post.title;
      contentEl.value = post.content;
      heading.textContent   = 'EDITAR TRANSMISIÓN';
      subheading.textContent = 'Modifica y retransmite.';
    } else {
      document.getElementById('editor-form').reset();
      heading.textContent    = 'NUEVA TRANSMISIÓN';
      subheading.textContent = 'Comparte algo con el mundo.';
    }

    navigate('editor');
  }

  document.getElementById('editor-form').addEventListener('submit', e => {
    e.preventDefault();
    requireAuth(() => {
      const user    = Auth.currentUser();
      const title   = document.getElementById('editor-title-input').value;
      const content = document.getElementById('editor-content-input').value;
      const err     = document.getElementById('editor-error');

      let result;
      if (currentEditId) {
        result = Posts.update(currentEditId, { title, content }, user.id);
      } else {
        result = Posts.create({ title, content, authorId: user.id, authorName: user.username });
      }

      if (result.ok) {
        err.classList.remove('visible');
        toast(currentEditId ? 'Publicación actualizada.' : 'Publicación creada.', 'success');
        currentEditId = null;
        navigate('blog');
        renderPosts();
      } else {
        err.textContent = result.msg;
        err.classList.add('visible');
      }
    });
  });

  document.getElementById('editor-cancel').addEventListener('click', () => {
    currentEditId = null;
    navigate('blog');
    renderPosts();
  });

  /* ════════════════════════
     DETALLE
  ════════════════════════ */
  function openDetail(postId) {
    currentDetailId = postId;
    const post = Posts.getById(postId);
    if (!post) { toast('Publicación no encontrada.', 'error'); return; }

    document.getElementById('detail-title').textContent   = post.title;
    document.getElementById('detail-author').textContent  = post.authorName;
    document.getElementById('detail-date').textContent    = Posts.formatDate(post.createdAt);
    document.getElementById('detail-content').textContent = post.content;

    // acciones del autor
    const user    = Auth.currentUser();
    const actions = document.getElementById('detail-actions');
    const isOwner = user && post.authorId === user.id;
    actions.innerHTML = '';

    if (isOwner) {
      const btnEdit = document.createElement('button');
      btnEdit.className = 'btn btn-gold';
      btnEdit.textContent = 'Editar';
      btnEdit.addEventListener('click', () => openEditor(post.id));

      const btnDel = document.createElement('button');
      btnDel.className = 'btn btn-danger';
      btnDel.textContent = 'Eliminar';
      btnDel.addEventListener('click', () => {
        deletePost(post.id);
        navigate('blog');
      });

      actions.appendChild(btnEdit);
      actions.appendChild(btnDel);
    }

    navigate('detail');
  }

  document.getElementById('detail-back').addEventListener('click', () => {
    navigate('blog');
    renderPosts();
  });

  /* ════════════════════════
     UTILS
  ════════════════════════ */
  function escHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ════════════════════════
     BOOT
  ════════════════════════ */
  function init() {
    if (Auth.isLoggedIn()) {
      navigate('blog');
      renderPosts();
    } else {
      navigate('login');
    }
  }

  init();
})();