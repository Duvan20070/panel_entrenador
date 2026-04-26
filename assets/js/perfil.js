function setActive(el) {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    el.classList.add('active');
    return false;
  }

  const bars = [
    { h: 40, color: '#22d3a5' },
    { h: 60, color: '#22d3a5' },
    { h: 50, color: '#22d3a5' },
    { h: 80, color: '#3b82f6' },
    { h: 65, color: '#06b6d4' },
    { h: 90, color: '#3b82f6' },
    { h: 70, color: '#22d3a5' },
  ];
  const chart = document.getElementById('barChart');
  bars.forEach((b, i) => {
    const div = document.createElement('div');
    div.className = 'bar';
    div.style.cssText = `height:${b.h}%;background:${b.color};animation-delay:${i*0.07}s;`;
    chart.appendChild(div);
  });

  const target = 128;
  const el = document.getElementById('sessionCounter');
  let current = 0;
  const step = Math.ceil(target / 40);
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(interval);
  }, 30);