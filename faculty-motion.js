(() => {
  if (!('IntersectionObserver' in window) || !Element.prototype.getAnimations) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 767px)');

  document.querySelectorAll('.faculty').forEach(root => {
    const panel = root.closest('.page, [data-mobile-panel]');
    const cards = [...root.querySelectorAll('article')];
    const lastMetric = root.querySelector('.team-metric:last-child');
    let session;
    const finished = el => Promise.all(el.getAnimations().map(animation => animation.finished));

    function refresh() {
      const active = !reduced.matches && root.getClientRects().length > 0;
      if (active === Boolean(session)) return;
      session?.disconnect();
      session = null;
      root.classList.toggle('staged', active);
      cards.forEach(card => card.classList.remove('focused'));
      if (!active) return;

      // Observe one card at a time so fast scrolling cannot reverse the order.
      let index = 0;
      const observer = new IntersectionObserver(entries => {
        if (session !== observer || !entries.some(e => e.isIntersecting || e.boundingClientRect.bottom <= 0)) return;
        observer.disconnect();
        const card = cards[index++];
        card.classList.add('focused');
        finished(card).then(next, next);
      }, {rootMargin:'0px 0px -8% 0px'});
      function next() {
        if (session === observer && cards[index]) observer.observe(cards[index]);
      }
      session = observer;
      finished(lastMetric).then(next, next);
    }

    new MutationObserver(refresh).observe(panel, {attributeFilter:['class','hidden']});
    reduced.addEventListener('change', refresh);
    mobile.addEventListener('change', refresh);
    refresh();
  });
})();
