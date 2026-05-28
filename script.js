// Elementos clave del DOM para interacciones del feed dinamico.
const dynamicCardsContainer = document.getElementById('dynamic-cards');

// Datos base para generar 5 posts extra en el feed.
const extraPosts = [
  {
    username: 'Gabinhov7',
    location: 'Caracas, Venezuela',
    imageUrl: 'https://picsum.photos/seed/post-1/800/800',
    caption: 'Practicando maquetas tipo Instagram con HTML, CSS y JS.',
    likes: 428,
    time: 'Hace 1 hora'
  },
  {
    username: 'Gabinhov7',
    location: 'Valencia, Venezuela',
    imageUrl: 'https://picsum.photos/seed/post-2/800/800',
    caption: 'Tomando ideas para el siguiente diseño del feed.',
    likes: 512,
    time: 'Hace 3 horas'
  },
  {
    username: 'Gabinhov7',
    location: 'Margarita, Venezuela',
    imageUrl: 'https://picsum.photos/seed/post-3/800/800',
    caption: 'Probando nuevos componentes reutilizables para cards.',
    likes: 689,
    time: 'Hace 5 horas'
  },
  {
    username: 'Gabinhov7',
    location: 'Medellin, Colombia',
    imageUrl: 'https://picsum.photos/seed/post-4/800/800',
    caption: 'Subiendo contenido del proceso de aprendizaje diario.',
    likes: 741,
    time: 'Hace 8 horas'
  },
  {
    username: 'Gabinhov7',
    location: 'Bogota, Colombia',
    imageUrl: 'https://picsum.photos/seed/post-5/800/800',
    caption: 'Pequenos avances que construyen proyectos grandes.',
    likes: 893,
    time: 'Hace 1 dia'
  }
];

if (dynamicCardsContainer) {
  // Convierte el array de datos en HTML reutilizando la estructura del post principal.
  const cardsMarkup = extraPosts
    .map((post, index) => {
      return `
        <article class="post-card generated-post">
          <header class="post-header">
            <div class="post-user">
              <img class="profile-photo" src="https://picsum.photos/40" alt="Foto de perfil de ${post.username}">
              <div class="user-meta">
                <h2>${post.username}</h2>
                <p class="location">${post.location}</p>
              </div>
            </div>
            <button class="more-btn" type="button" aria-label="Mas opciones">...</button>
          </header>
          <section class="post-image-wrap">
            <img class="post-image" src="${post.imageUrl}" alt="Publicacion de ${post.username}">
          </section>
          <section class="post-actions">
            <button class="action-btn action-like" type="button" aria-label="Me gusta" aria-pressed="false">
              <i class="fa-regular fa-heart" aria-hidden="true"></i>
            </button>
            <button class="action-btn" type="button" aria-label="Comentar">
              <i class="fa-regular fa-comment" aria-hidden="true"></i>
            </button>
            <button class="action-btn" type="button" aria-label="Compartir">
              <i class="fa-regular fa-paper-plane" aria-hidden="true"></i>
            </button>
            <button class="action-btn action-save" type="button" aria-label="Guardar">
              <i class="fa-regular fa-bookmark" aria-hidden="true"></i>
            </button>
          </section>
          <section class="post-content">
            <p class="likes-row">
              <i class="fa-solid fa-heart likes-heart" aria-hidden="true"></i>
              <strong class="likes-count" data-base-likes="${post.likes}" data-like-key="generated-post-${index + 1}">${post.likes.toLocaleString('en-US')} Me gusta</strong>
            </p>
            <p>
              <strong>${post.username}</strong>
              ${post.caption}
            </p>
            <p>Ver los 12 comentarios</p>
            <p>${post.time}</p>
          </section>
          <footer class="post-footer">
            <form>
              <input type="text" name="comentario" placeholder="Escribe un comentario...">
              <button type="submit" aria-label="Publicar comentario">
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </button>
            </form>
          </footer>
        </article>
      `;
    })
    .join('');

  // Inserta todas las cards de una sola vez para evitar multiples repaints.
  dynamicCardsContainer.innerHTML = cardsMarkup;
}

// Activa la logica de likes para un post individual.
const setupPostLike = (postElement, fallbackKey) => {
  const likeButton = postElement.querySelector('.action-like');
  const likesCountElement = postElement.querySelector('.likes-count') || postElement.querySelector('#likes-count');

  if (!likeButton || !likesCountElement) {
    return;
  }

  const likeIconElement = likeButton.querySelector('i');
  const baseLikes = Number.parseInt(likesCountElement.dataset.baseLikes || '0', 10) || 0;
  const likeKey = likesCountElement.dataset.likeKey || fallbackKey;
  const likeCountStorageKey = `igPostLikesCount:${likeKey}`;
  const likeStatusStorageKey = `igPostIsLiked:${likeKey}`;

  const savedLikes = Number.parseInt(localStorage.getItem(likeCountStorageKey) || String(baseLikes), 10);

  const likeState = {
    count: Number.isNaN(savedLikes) ? baseLikes : savedLikes,
    active: localStorage.getItem(likeStatusStorageKey) === 'true'
  };

  const paintLikeState = () => {
    likesCountElement.textContent = `${likeState.count.toLocaleString('en-US')} Me gusta`;
    likeButton.classList.toggle('is-liked', likeState.active);
    likeButton.setAttribute('aria-pressed', String(likeState.active));

    if (!likeIconElement) {
      return;
    }

    likeIconElement.classList.toggle('fa-regular', !likeState.active);
    likeIconElement.classList.toggle('fa-solid', likeState.active);
  };

  const saveLikeState = () => {
    localStorage.setItem(likeCountStorageKey, String(likeState.count));
    localStorage.setItem(likeStatusStorageKey, String(likeState.active));
  };

  likeButton.addEventListener('click', () => {
    const nextIsLiked = !likeState.active;

    likeState.count = nextIsLiked
      ? likeState.count + 1
      : Math.max(baseLikes, likeState.count - 1);

    likeState.active = nextIsLiked;

    saveLikeState();
    paintLikeState();
  });

  paintLikeState();
};

// Inicializa likes para el post principal y los posts dinamicos.
document.querySelectorAll('.post-card').forEach((postElement, index) => {
  setupPostLike(postElement, `post-${index + 1}`);
});
