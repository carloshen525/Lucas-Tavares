/**
 * Caminho dos Agudos — Landing Page Interaction Engine
 * Optimized for CRO, Smooth UX & Performance
 */

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initVSLPlayer();
  initFAQAccordion();
  initStatsCounter();
  initSmoothScroll();
});

/* 1. Dynamic Footer Year */
function initCurrentYear() {
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

/* 2. VSL Overlay & Play Trigger */
function initVSLPlayer() {
  const vslVideo = document.getElementById('vslVideo');
  const overlay = document.getElementById('vslOverlay');
  
  if (vslVideo && overlay) {
    vslVideo.addEventListener('play', () => {
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.style.display = 'none';
      }, 300);
    });
  }
}
function playVSL() {
  const overlay = document.getElementById('vslOverlay');
  const video = document.getElementById('vslVideo');
  const iframe = document.getElementById('vslIframe');

  if (overlay) {
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 300);
  }

  // Play HTML5 Video
  if (video) {
    video.play().catch(err => {
      console.log('Autoplay bloqueado pelo navegador:', err);
    });
  }

  // Trigger autoplay in iframe (fallback)
  if (iframe) {
    let currentSrc = iframe.getAttribute('src');
    if (!currentSrc.includes('autoplay=1')) {
      const separator = currentSrc.includes('?') ? '&' : '?';
      iframe.setAttribute('src', currentSrc + separator + 'autoplay=1');
    }
  }
}

/* 3. Modern FAQ Accordion */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (!questionBtn || !answer) return;

    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      // Close all other items in same group
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherBtn = otherItem.querySelector('.faq-question');
          const otherAns = otherItem.querySelector('.faq-answer');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherAns) otherAns.style.maxHeight = null;
        }
      });

      // Toggle current item
      if (isOpen) {
        item.classList.remove('active');
        questionBtn.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = null;
      } else {
        item.classList.add('active');
        questionBtn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

/* 4. Smooth Animated Number Counter for Stats */
function initStatsCounter() {
  const statsElements = document.querySelectorAll('.stat-number');
  if (!statsElements.length) return;

  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        statsElements.forEach(el => animateValue(el));
      }
    });
  }, { threshold: 0.5 });

  const autoridadeSection = document.getElementById('autoridade');
  if (autoridadeSection) {
    observer.observe(autoridadeSection);
  }

  function animateValue(el) {
    const rawText = el.innerText.trim();
    const hasPlus = rawText.includes('+');
    const hasPercent = rawText.includes('%');
    const target = parseInt(rawText.replace(/\D/g, ''), 10);

    if (isNaN(target)) return;

    let start = 0;
    const duration = 1600;
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeProgress * target);

      let formatted = current.toLocaleString('pt-BR');
      if (hasPlus) formatted += '+';
      if (hasPercent) formatted += '%';

      el.innerText = formatted;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        el.innerText = rawText; // restore original exact string
      }
    }

    requestAnimationFrame(updateCounter);
  }
}

/* 6. Smooth Scroll for Anchor Links */
function initSmoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 70;
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* 7. Inline Student Video Player (Direct playback without modal) */
function playStudentInline(box) {
  if (!box) return;
  const video = box.querySelector('video');
  const overlay = box.querySelector('.play-overlay');

  if (!video) return;

  // Se já estiver tocando, pausa
  if (!video.paused) {
    video.pause();
    return;
  }

  // Pausa qualquer outro vídeo de aluno que esteja tocando
  document.querySelectorAll('.case-video-box video').forEach(v => {
    if (v !== video && !v.paused) {
      v.pause();
      const parentBox = v.closest('.case-video-box');
      if (parentBox) {
        parentBox.classList.remove('is-playing');
        v.controls = false;
      }
    }
  });

  // Pausa a VSL se estiver ativa para não misturar áudios
  const vsl = document.getElementById('vslVideo');
  if (vsl && !vsl.paused) {
    vsl.pause();
  }

  // Prepara o vídeo para tocar com áudio
  video.muted = false;
  video.controls = true;
  box.classList.add('is-playing');

  video.play().catch(err => {
    console.log('Reprodução com som requer clique direto do usuário:', err);
    video.muted = true;
    video.play();
  });

  // Eventos do vídeo
  video.onpause = () => {
    if (video.paused && !video.seeking) {
      box.classList.remove('is-playing');
      video.controls = false;
    }
  };

  video.onplay = () => {
    box.classList.add('is-playing');
    video.controls = true;
  };

  video.onended = () => {
    box.classList.remove('is-playing');
    video.controls = false;
  };
}

/* Fallback/Legacy Student Video Modal Manager */
const studentData = {
  mariana: {
    title: "Aluna Mariana — Dó 5 em 1 Aula",
    subtitle: "Antes quebrava nas notas médias. Hoje alcança notas extremas com clareza.",
    videoUrl: "assets/videos/mariana-antes-depois.mp4"
  },
  camila: {
    title: "Aluna Camila — Potência Vocal e Apoio",
    subtitle: "Eliminou a falta de ar e desenvolveu sustentação plena nos agudos.",
    videoUrl: "assets/videos/camila-antes-depois.mp4"
  },
  evellyn: {
    title: "Aluna Evellyn — Evolução na Prática",
    subtitle: "Superou as dificuldades na transição e alcançou agudos com leveza.",
    videoUrl: "assets/videos/evellyn-antes-depois.mp4"
  },
  rafael: {
    title: "Aluna Evellyn — Evolução na Prática",
    subtitle: "Superou as dificuldades na transição e alcançou agudos com leveza.",
    videoUrl: "assets/videos/evellyn-antes-depois.mp4"
  },
  isabela: {
    title: "Aluna Isabela — Evolução Vocal na Prática",
    subtitle: "Eliminou a tensão e destravou agudos limpos com total segurança.",
    videoUrl: "assets/videos/isabela-antes-depois.mp4"
  },
  debora: {
    title: "Aluna Isabela — Evolução Vocal na Prática",
    subtitle: "Eliminou a tensão e destravou agudos limpos com total segurança.",
    videoUrl: "assets/videos/isabela-antes-depois.mp4"
  }
};

function openStudentModal(studentKey) {
  const modal = document.getElementById('studentModal');
  const title = document.getElementById('modalStudentTitle');
  const subtitle = document.getElementById('modalStudentSubtitle');
  const videoContent = document.getElementById('modalVideoContent');

  const student = studentData[studentKey] || studentData.mariana;

  if (title) title.textContent = student.title;
  if (subtitle) subtitle.textContent = student.subtitle;

  if (videoContent) {
    if (student.videoUrl && student.videoUrl.endsWith('.mp4')) {
      videoContent.innerHTML = `
        <video controls autoplay playsinline style="width:100%;height:100%;object-fit:cover;border:0;">
          <source src="${student.videoUrl}" type="video/mp4">
          Seu navegador não suporta este vídeo.
        </video>
      `;
    } else {
      videoContent.innerHTML = `
        <iframe 
          src="${student.videoUrl}" 
          style="width:100%;height:100%;border:0;" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowfullscreen>
        </iframe>
      `;
    }
  }

  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeStudentModal(event) {
  const modal = document.getElementById('studentModal');
  const videoContent = document.getElementById('modalVideoContent');

  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Clear iframe on close to stop playback
  if (videoContent) {
    setTimeout(() => {
      videoContent.innerHTML = `
        <div class="modal-simulated-player">
          <svg viewBox="0 0 24 24" fill="currentColor" class="modal-play-icon"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <p>Carregando vídeo demonstrativo...</p>
        </div>
      `;
    }, 300);
  }
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeStudentModal();
  }
});

