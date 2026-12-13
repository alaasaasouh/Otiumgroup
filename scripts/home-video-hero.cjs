/* Applied after the existing content/story builders; approved copy stays intact. */
module.exports = html => {
  html = html.replace('<script defer src="js/hero.js"></script>',
    '<script defer src="data/hero-video.js"></script><script defer src="assets/vendor/lenis.min.js"></script><script defer src="assets/vendor/gsap.min.js"></script><script defer src="assets/vendor/ScrollTrigger.min.js"></script><script defer src="js/hero.js"></script>');
  html = html.replace('</head>','<link rel="stylesheet" href="video-hero.css"></head>');
  html = html.replace('<div class="container hero-content">','<div class="hero-standalone"><div class="container hero-content">');
  // Keep only the original headline, paragraph and Our Story button over the film.
  html = html.replace(/<div class="hero-bottom">[\s\S]*?<\/div>/,'</div>');
  return html.replace('<div class="hero-progress"','<div class="hero-load" aria-hidden="true"><progress max="1" value="0"></progress></div><div class="hero-progress"');
};
