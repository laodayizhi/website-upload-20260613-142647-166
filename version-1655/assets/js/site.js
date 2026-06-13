const menuButton = document.querySelector('[data-menu-button]');
const mobileNav = document.querySelector('[data-mobile-nav]');

if (menuButton && mobileNav) {
  menuButton.addEventListener('click', () => {
    mobileNav.classList.toggle('is-open');
  });
}

const hero = document.querySelector('[data-hero]');

if (hero) {
  const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
  const prev = hero.querySelector('[data-hero-prev]');
  const next = hero.querySelector('[data-hero-next]');
  const dotsWrap = hero.querySelector('[data-hero-dots]');
  let current = 0;
  let timer = null;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('is-active', slideIndex === current);
    });
    if (dotsWrap) {
      Array.from(dotsWrap.children).forEach((dot, dotIndex) => {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(() => showSlide(current + 1), 5200);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  if (dotsWrap) {
    slides.forEach((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `切换到第 ${index + 1} 屏`);
      button.addEventListener('click', () => {
        showSlide(index);
        startTimer();
      });
      dotsWrap.appendChild(button);
    });
  }

  if (prev) {
    prev.addEventListener('click', () => {
      showSlide(current - 1);
      startTimer();
    });
  }

  if (next) {
    next.addEventListener('click', () => {
      showSlide(current + 1);
      startTimer();
    });
  }

  hero.addEventListener('mouseenter', stopTimer);
  hero.addEventListener('mouseleave', startTimer);
  showSlide(0);
  startTimer();
}

const cardFilter = document.querySelector('[data-card-filter]');
const cardList = document.querySelector('[data-card-list]');

if (cardFilter && cardList) {
  const cards = Array.from(cardList.querySelectorAll('.movie-card'));
  cardFilter.addEventListener('input', () => {
    const query = cardFilter.value.trim().toLowerCase();
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      card.hidden = query && !text.includes(query);
    });
  });
}

function renderSearchCard(item) {
  return `
    <article class="movie-card">
      <a class="poster-link" href="${item.url}" aria-label="观看 ${item.title}">
        <img src="${item.cover}" alt="${item.title}" loading="lazy">
        <span class="poster-glow"></span>
        <span class="play-badge">播放</span>
      </a>
      <div class="card-body">
        <div class="card-meta"><span>${item.year}</span><span>${item.category}</span></div>
        <h3><a href="${item.url}">${item.title}</a></h3>
        <p>${item.oneLine}</p>
        <div class="tag-row"><span>${item.region}</span><span>${item.type}</span><span>${item.genre}</span></div>
      </div>
    </article>`;
}

const searchInput = document.querySelector('[data-search-input]');
const searchButton = document.querySelector('[data-search-button]');
const searchResults = document.querySelector('[data-search-results]');
const searchStatus = document.querySelector('[data-search-status]');

if (searchInput && searchResults && typeof SEARCH_DATA !== 'undefined') {
  const params = new URLSearchParams(window.location.search);
  const initial = params.get('q') || '';
  searchInput.value = initial;

  function runSearch() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
      searchResults.innerHTML = '';
      if (searchStatus) {
        searchStatus.textContent = '输入关键词开始查找';
      }
      return;
    }
    const terms = query.split(/\s+/).filter(Boolean);
    const results = SEARCH_DATA.filter(item => {
      const text = `${item.title} ${item.year} ${item.region} ${item.type} ${item.genre} ${item.tags} ${item.oneLine} ${item.category}`.toLowerCase();
      return terms.every(term => text.includes(term));
    }).slice(0, 80);
    searchResults.innerHTML = results.map(renderSearchCard).join('');
    if (searchStatus) {
      searchStatus.textContent = results.length ? '已找到相关影片' : '没有找到匹配影片';
    }
  }

  searchInput.addEventListener('input', runSearch);
  if (searchButton) {
    searchButton.addEventListener('click', runSearch);
  }
  runSearch();
}

function initializePlayer(frame) {
  const video = frame.querySelector('video');
  const source = video ? video.querySelector('source') : null;
  const overlay = frame.querySelector('[data-play-trigger]');

  if (!video || !source) {
    return;
  }

  const url = source.getAttribute('src');

  if (!video.dataset.ready) {
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
    } else if (window.Hls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hls.loadSource(url);
      hls.attachMedia(video);
      frame.hls = hls;
    } else {
      video.src = url;
    }
    video.dataset.ready = 'true';
  }

  if (overlay) {
    overlay.classList.add('is-hidden');
  }

  const playPromise = video.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {});
  }
}

document.querySelectorAll('[data-player]').forEach(frame => {
  const overlay = frame.querySelector('[data-play-trigger]');
  const video = frame.querySelector('video');

  if (overlay) {
    overlay.addEventListener('click', () => initializePlayer(frame));
  }

  if (video) {
    video.addEventListener('click', () => {
      if (video.paused) {
        initializePlayer(frame);
      }
    });
    video.addEventListener('play', () => {
      if (!video.dataset.ready) {
        initializePlayer(frame);
      }
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
    });
  }
});
