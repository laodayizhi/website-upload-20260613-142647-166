(function () {
  function getText(value) {
    return (value || "").toString().toLowerCase().trim();
  }

  function setupMobileMenu() {
    var button = document.querySelector("[data-menu-button]");
    var panel = document.querySelector("[data-mobile-panel]");
    if (!button || !panel) {
      return;
    }
    button.addEventListener("click", function () {
      panel.classList.toggle("is-open");
      document.body.classList.toggle("no-scroll", panel.classList.contains("is-open"));
    });
  }

  function setupHeroSlider() {
    var slider = document.querySelector("[data-hero-slider]");
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-dot]"));
    if (slides.length < 2) {
      return;
    }
    var index = 0;
    var timer = null;
    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === index);
      });
    }
    function start() {
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        window.clearInterval(timer);
        show(Number(dot.getAttribute("data-hero-dot")) || 0);
        start();
      });
    });
    start();
  }

  function setupFilters() {
    var panel = document.querySelector("[data-filter-panel]");
    var grid = document.querySelector("[data-movie-grid]");
    if (!panel || !grid) {
      return;
    }
    var input = panel.querySelector("[data-filter-input]");
    if (input && !input.value && window.URLSearchParams) {
      var params = new URLSearchParams(window.location.search);
      var currentQuery = params.get("q");
      if (currentQuery) {
        input.value = currentQuery;
      }
    }
    var year = panel.querySelector("[data-year-filter]");
    var category = panel.querySelector("[data-category-filter]");
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".movie-card"));
    var empty = document.querySelector("[data-empty-message]");
    function filter() {
      var query = getText(input && input.value);
      var selectedYear = getText(year && year.value);
      var selectedCategory = getText(category && category.value);
      var visible = 0;
      cards.forEach(function (card) {
        var title = getText(card.getAttribute("data-title"));
        var region = getText(card.getAttribute("data-region"));
        var genre = getText(card.getAttribute("data-genre"));
        var cardYear = getText(card.getAttribute("data-year"));
        var cardCategory = getText(card.getAttribute("data-category"));
        var matchedQuery = !query || title.indexOf(query) > -1 || region.indexOf(query) > -1 || genre.indexOf(query) > -1;
        var matchedYear = !selectedYear || cardYear === selectedYear;
        var matchedCategory = !selectedCategory || cardCategory === selectedCategory;
        var matched = matchedQuery && matchedYear && matchedCategory;
        card.style.display = matched ? "" : "none";
        if (matched) {
          visible += 1;
        }
      });
      if (empty) {
        empty.classList.toggle("is-visible", visible === 0);
      }
    }
    [input, year, category].forEach(function (element) {
      if (element) {
        element.addEventListener("input", filter);
        element.addEventListener("change", filter);
      }
    });
    filter();
  }

  window.setupPlayer = function (videoId, coverId, sourceUrl) {
    var video = document.getElementById(videoId);
    var cover = document.getElementById(coverId);
    if (!video || !cover || !sourceUrl) {
      return;
    }
    var attached = false;
    function attach() {
      if (attached) {
        return;
      }
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = sourceUrl;
      } else if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({ enableWorker: true });
        hls.loadSource(sourceUrl);
        hls.attachMedia(video);
      } else {
        video.src = sourceUrl;
      }
      attached = true;
    }
    function play() {
      attach();
      cover.classList.add("is-hidden");
      video.setAttribute("controls", "controls");
      var result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(function () {});
      }
    }
    cover.addEventListener("click", play);
    video.addEventListener("click", function () {
      if (!attached) {
        play();
      }
    });
  };

  document.addEventListener("DOMContentLoaded", function () {
    setupMobileMenu();
    setupHeroSlider();
    setupFilters();
  });
})();
