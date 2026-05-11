# STARK BLOG

> Blog personal con autenticación básica — estilo Stark Industries / Iron Man

---

# Tecnologías

- HTML5, CSS3 (variables, animaciones, grid)
- JavaScript ES6+ (módulos IIFE, LocalStorage)
- Sin frameworks ni dependencias externas

---

# Estructura

```
stark-blog/
├── index.html          ← Página principal (SPA)
├── css/
│   └── style.css       ← Estilos completos (tema Iron Man)
├── js/
│   ├── auth.js         ← Registro, login, logout
│   ├── posts.js        ← CRUD de publicaciones
│   └── app.js          ← Router y lógica de UI
└── README.md
```

---

# Funcionalidades

# Autenticación
- ✅ Registro con validación de campos
- ✅ Hash de contraseña (djb2)
- ✅ Login por email o nombre de usuario
- ✅ Logout con eliminación de sesión

# Blog (CRUD)
- ✅ Crear publicación (título + contenido + fecha automática)
- ✅ Listar todas las publicaciones
- ✅ Ver detalle de publicación
- ✅ Editar publicación (solo el autor)
- ✅ Eliminar publicación (solo el autor)

# Persistencia
- LocalStorage para usuarios y publicaciones
- Sin backend requerido

---

# Despliegue en GitHub Pages

# Paso 1 — Inicializar repositorio
```bash
git init
git add .
git commit -m "feat: estructura inicial del proyecto"
```

# Paso 2 — Crear ramas de trabajo
```bash
git checkout -b feature/auth
git add js/auth.js
git commit -m "feat: módulo de autenticación con LocalStorage"

git checkout main
git checkout -b feature/blog
git add js/posts.js
git commit -m "feat: módulo CRUD de publicaciones"
git add js/app.js
git commit -m "feat: router y UI principal del blog"

git checkout main
```

# Paso 3 — Subir a GitHub
```bash
git remote add origin https://github.com/TU_USUARIO/stark-blog.git
git push -u origin main
git push origin feature/auth
git push origin feature/blog
```

### Paso 4 — Pull Requests (en GitHub)
1. Ir a tu repositorio en GitHub
2. Click en **"Compare & pull request"** para `feature/auth`
3. Descripción: "Agrega sistema de registro, login y logout con LocalStorage"
4. Merge a `main`
5. Repetir para `feature/blog`

### Paso 5 — GitHub Pages
1. Ir a **Settings** → **Pages**
2. Source: `Deploy from a branch`
3. Branch: `main` / `/ (root)`
4. ¡Tu blog estará en `https://TU_USUARIO.github.io/stark-blog/`!

---

## 📋 Historial de commits sugerido (15+)

```bash
git commit -m "feat: estructura HTML base de la SPA"
git commit -m "feat: sistema de navegación con arc reactor"
git commit -m "feat: estilos globales tema Iron Man"
git commit -m "feat: página de login con validación"
git commit -m "feat: página de registro con confirmación"
git commit -m "feat: módulo auth — registro con hash de contraseña"
git commit -m "feat: módulo auth — inicio de sesión"
git commit -m "feat: módulo auth — cierre de sesión"
git commit -m "feat: módulo posts — crear publicación"
git commit -m "feat: módulo posts — listar publicaciones"
git commit -m "feat: módulo posts — editar publicación"
git commit -m "feat: módulo posts — eliminar publicación"
git commit -m "feat: router SPA con guardas de autenticación"
git commit -m "feat: sistema de toast notifications"
git commit -m "feat: vista de detalle de publicación"
git commit -m "style: animaciones HUD y fondo de cuadrícula"
git commit -m "style: diseño responsivo para móviles"
git commit -m "fix: escapar HTML en contenido de posts"
git commit -m "docs: README con instrucciones de despliegue"
```

---

## 🎨 Créditos de diseño

Paleta inspirada en Stark Industries / Iron Man:
- **Rojo**: `#c0392b` — armadura
- **Dorado**: `#f0b429` — detalles
- **Azul HUD**: `#00d4ff` — arc reactor
- **Fondo**: `#07090f` — oscuridad del espacio