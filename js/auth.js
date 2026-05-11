// ═══════════════════════════════
//  STARK BLOG — Auth Module
// ═══════════════════════════════

const Auth = (() => {
  const USERS_KEY    = 'starkblog_users';
  const SESSION_KEY  = 'starkblog_session';

  /** Obtiene todos los usuarios registrados */
  function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  }

  /** Guarda la lista de usuarios */
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  /** Hash simple (djb2) — suficiente para proyectos escolares sin backend */
  function hashPassword(str) {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 33) ^ str.charCodeAt(i);
    }
    return (hash >>> 0).toString(16);
  }

  /** Registra un nuevo usuario */
  function register(username, email, password) {
    const users = getUsers();

    if (!username || !email || !password) {
      return { ok: false, msg: 'Todos los campos son requeridos.' };
    }
    if (username.length < 3) {
      return { ok: false, msg: 'El nombre de usuario debe tener al menos 3 caracteres.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, msg: 'Formato de email inválido.' };
    }
    if (password.length < 6) {
      return { ok: false, msg: 'La contraseña debe tener al menos 6 caracteres.' };
    }
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { ok: false, msg: 'Ese nombre de usuario ya está en uso.' };
    }
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, msg: 'Ese email ya está registrado.' };
    }

    const newUser = {
      id:       Date.now().toString(),
      username: username.trim(),
      email:    email.trim().toLowerCase(),
      password: hashPassword(password),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    return { ok: true, user: { id: newUser.id, username: newUser.username, email: newUser.email } };
  }

  /** Inicia sesión */
  function login(emailOrUser, password) {
    if (!emailOrUser || !password) {
      return { ok: false, msg: 'Completa todos los campos.' };
    }

    const users = getUsers();
    const user  = users.find(u =>
      u.email === emailOrUser.trim().toLowerCase() ||
      u.username.toLowerCase() === emailOrUser.trim().toLowerCase()
    );

    if (!user || user.password !== hashPassword(password)) {
      return { ok: false, msg: 'Credenciales incorrectas. Acceso denegado.' };
    }

    const session = { id: user.id, username: user.username, email: user.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return { ok: true, user: session };
  }

  /** Cierra sesión */
  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  /** Devuelve el usuario activo o null */
  function currentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  /** Verifica si hay sesión activa */
  function isLoggedIn() {
    return currentUser() !== null;
  }

  return { register, login, logout, currentUser, isLoggedIn };
})();