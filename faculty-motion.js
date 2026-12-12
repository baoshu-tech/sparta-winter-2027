(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const formatter = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 });
  const duration = 1550;
  const characters = '练学英音能力词句识读说听写';
  const skillName = '听说读写';

  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);

      const counts = Array.from(target.querySelectorAll('[data-count]'), node => ({
        node, goal: Number(node.dataset.count), precision: node.dataset.count.includes('.') ? 10 : 1
      }));
      const skills = target.querySelector('[data-scramble]');
      let start;

      function animate(now) {
        start ??= now;
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - (1 - progress) ** 3;

        for (const { node, goal, precision } of counts) {
          node.textContent = formatter.format(Math.floor(goal * eased * precision) / precision);
        }
        const step = Math.floor((now - start) / 85);
        skills.textContent = Array.from(skillName, (character, i) =>
          progress >= 0.62 + i * 0.12 ? character : characters[(step + i * 3) % characters.length]
        ).join('');

        if (progress < 1) requestAnimationFrame(animate);
      }

      requestAnimationFrame(animate);
    }
  }, { threshold: 0.25 });

  document.querySelectorAll('.team-total').forEach(totals => observer.observe(totals));
})();
