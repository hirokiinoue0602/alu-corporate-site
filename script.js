// Navigation scroll effect
const nav = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// Hamburger menu
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ==========================================
// Hero Canvas - Interactive Network Animation
// ==========================================
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, nodes, mouse, dpr;

  mouse = { x: -9999, y: -9999 };

  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = canvas.parentElement.offsetWidth;
    height = canvas.parentElement.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Node class
  class Node {
    constructor() {
      this.reset();
      // Start at random position (not from edge)
      this.x = Math.random() * width;
      this.y = Math.random() * height;
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.baseRadius = Math.random() * 2.5 + 1;
      this.radius = this.baseRadius;
      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;
      this.pulse = Math.random() * Math.PI * 2;
      this.pulseSpeed = Math.random() * 0.02 + 0.01;
      this.type = Math.random(); // determines color variant
    }

    update() {
      this.pulse += this.pulseSpeed;
      this.radius = this.baseRadius + Math.sin(this.pulse) * 0.8;

      // Mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const repelRadius = 150;
      if (dist < repelRadius && dist > 0) {
        const force = (repelRadius - dist) / repelRadius * 0.8;
        this.vx += (dx / dist) * force;
        this.vy += (dy / dist) * force;
      }

      // Damping
      this.vx *= 0.995;
      this.vy *= 0.995;

      // Base drift
      this.vx += (Math.random() - 0.5) * 0.02;
      this.vy += (Math.random() - 0.5) * 0.02;

      // Speed limit
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed > 1.5) {
        this.vx = (this.vx / speed) * 1.5;
        this.vy = (this.vy / speed) * 1.5;
      }

      this.x += this.vx;
      this.y += this.vy;

      // Wrap around edges
      if (this.x < -50) this.x = width + 50;
      if (this.x > width + 50) this.x = -50;
      if (this.y < -50) this.y = height + 50;
      if (this.y > height + 50) this.y = -50;
    }

    draw() {
      const alpha = 0.3 + Math.sin(this.pulse) * 0.15;
      if (this.type < 0.4) {
        ctx.fillStyle = `rgba(200, 140, 0, ${alpha})`;
      } else if (this.type < 0.7) {
        ctx.fillStyle = `rgba(220, 120, 0, ${alpha})`;
      } else {
        ctx.fillStyle = `rgba(180, 100, 0, ${alpha * 0.7})`;
      }
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      // Glow
      ctx.fillStyle = `rgba(255, 200, 50, ${alpha * 0.15})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Shooting spark class
  class Spark {
    constructor(fromNode, toNode) {
      this.from = fromNode;
      this.to = toNode;
      this.progress = 0;
      this.speed = Math.random() * 0.015 + 0.008;
      this.alive = true;
    }

    update() {
      this.progress += this.speed;
      if (this.progress >= 1) this.alive = false;
    }

    draw() {
      const x = this.from.x + (this.to.x - this.from.x) * this.progress;
      const y = this.from.y + (this.to.y - this.from.y) * this.progress;
      const alpha = Math.sin(this.progress * Math.PI) * 0.8;
      const r = 2 + Math.sin(this.progress * Math.PI) * 2;

      ctx.fillStyle = `rgba(255, 200, 50, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      // Trail
      const trailLen = 0.08;
      for (let i = 1; i <= 3; i++) {
        const tp = this.progress - trailLen * i * 0.3;
        if (tp < 0) continue;
        const tx = this.from.x + (this.to.x - this.from.x) * tp;
        const ty = this.from.y + (this.to.y - this.from.y) * tp;
        ctx.fillStyle = `rgba(255, 200, 50, ${alpha * (1 - i * 0.3) * 0.4})`;
        ctx.beginPath();
        ctx.arc(tx, ty, r * (1 - i * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  let sparks = [];
  let sparkTimer = 0;

  function init() {
    resize();
    const count = Math.min(Math.floor((width * height) / 12000), 100);
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push(new Node());
    }
    sparks = [];
  }

  function drawConnections() {
    const maxDist = 160;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.12;
          ctx.strokeStyle = `rgba(180, 130, 0, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // Mouse connections
    for (let i = 0; i < nodes.length; i++) {
      const dx = nodes[i].x - mouse.x;
      const dy = nodes[i].y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200) {
        const alpha = (1 - dist / 200) * 0.2;
        ctx.strokeStyle = `rgba(255, 180, 0, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
  }

  function spawnSpark() {
    if (nodes.length < 2) return;
    const i = Math.floor(Math.random() * nodes.length);
    let closest = null;
    let closestDist = 200;
    for (let j = 0; j < nodes.length; j++) {
      if (j === i) continue;
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < closestDist) {
        closestDist = d;
        closest = j;
      }
    }
    if (closest !== null) {
      sparks.push(new Spark(nodes[i], nodes[closest]));
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update & draw nodes
    for (const node of nodes) {
      node.update();
    }

    drawConnections();

    for (const node of nodes) {
      node.draw();
    }

    // Sparks
    sparkTimer++;
    if (sparkTimer > 60) {
      sparkTimer = 0;
      if (sparks.length < 5) spawnSpark();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].update();
      sparks[i].draw();
      if (!sparks[i].alive) sparks.splice(i, 1);
    }

    requestAnimationFrame(animate);
  }

  // Mouse tracking
  const hero = document.querySelector('.hero');
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  hero.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  window.addEventListener('resize', () => {
    resize();
    // Re-distribute nodes
    for (const node of nodes) {
      if (node.x > width) node.x = Math.random() * width;
      if (node.y > height) node.y = Math.random() * height;
    }
  });

  init();
  animate();
})();

// ==========================================
// Scroll animations
// ==========================================
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -40px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

document.querySelectorAll(
  '.section-header, .about-main, .value-card, .business-category-header, .business-card, .podcast-vision, .podcast-card, .company-info, .ceo-card, .news-item, .contact-inner'
).forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

document.querySelectorAll('.business-cards, .podcast-grid, .about-values').forEach(container => {
  container.querySelectorAll('.business-card, .podcast-card, .value-card').forEach((card, i) => {
    card.style.transitionDelay = (i * 0.1) + 's';
  });
});

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
      window.scrollTo({
        top: target.offsetTop - offset,
        behavior: 'smooth'
      });
    }
  });
});

// ==========================================
// 3D Tilt Effect on Cards
// ==========================================
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;
    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ==========================================
// Magnetic Button Effect
// ==========================================
document.querySelectorAll('.magnetic-btn').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const deltaX = (x - centerX) * 0.15;
    const deltaY = (y - centerY) * 0.15;
    btn.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    btn.style.setProperty('--mouse-x', (x / rect.width * 100) + '%');
    btn.style.setProperty('--mouse-y', (y / rect.height * 100) + '%');
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

// ==========================================
// Text Scramble Effect on Hero Title
// ==========================================
(function () {
  const title = document.querySelector('[data-scramble]');
  if (!title) return;

  const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
  const originalHTML = title.innerHTML;

  // Extract text nodes for scramble
  function getTextContent(el) {
    let text = '';
    el.childNodes.forEach(node => {
      if (node.nodeType === 3) text += node.textContent;
      else if (node.tagName === 'BR') text += '\n';
      else text += node.textContent;
    });
    return text;
  }

  const fullText = getTextContent(title);
  let frame = 0;
  const totalFrames = 40;
  let started = false;

  function scrambleStep() {
    if (frame >= totalFrames) {
      title.innerHTML = originalHTML;
      return;
    }

    const progress = frame / totalFrames;
    let result = '';
    let charIndex = 0;

    function processNode(node) {
      if (node.nodeType === 3) {
        const text = node.textContent;
        let out = '';
        for (let i = 0; i < text.length; i++) {
          if (text[i] === ' ' || text[i] === '\n') {
            out += text[i];
          } else if (charIndex / fullText.replace(/[\s\n]/g, '').length < progress) {
            out += text[i];
          } else {
            out += chars[Math.floor(Math.random() * chars.length)];
          }
          if (text[i] !== ' ' && text[i] !== '\n') charIndex++;
        }
        return out;
      }
      return null;
    }

    // Rebuild HTML with scrambled text
    let html = '';
    title.childNodes.forEach(node => {
      if (node.nodeType === 3) {
        html += processNode(node);
      } else if (node.tagName === 'BR') {
        html += '<br>';
      } else {
        const scrambled = processNode(node.firstChild || { nodeType: 3, textContent: node.textContent });
        html += `<${node.tagName.toLowerCase()} class="${node.className}">${scrambled || node.textContent}</${node.tagName.toLowerCase()}>`;
      }
    });

    title.innerHTML = html;
    frame++;
    requestAnimationFrame(scrambleStep);
  }

  // Start scramble when hero is visible
  const heroObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      setTimeout(scrambleStep, 600);
    }
  });
  heroObserver.observe(title);
})();

// ==========================================
// Parallax on scroll
// ==========================================
(function () {
  const shapes = document.querySelectorAll('.hero-shape');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        shapes.forEach((shape, i) => {
          const speed = 0.05 + i * 0.03;
          shape.style.transform = `translateY(${scrollY * speed}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  });
})();

// ==========================================
// Staggered counter for section numbers
// ==========================================
(function () {
  let counted = false;
  const countObserver = new IntersectionObserver((entries) => {
    if (entries[0] && entries[0].isIntersecting && !counted) {
      counted = true;
      document.querySelectorAll('[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count);
        let current = 0;
        const step = Math.ceil(target / 40);
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = current.toLocaleString();
        }, 30);
      });
    }
  });

  const countSection = document.querySelector('[data-count]');
  if (countSection) countObserver.observe(countSection);
})();
