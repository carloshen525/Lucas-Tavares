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
  initCheckoutTracking();
});

/* 1. Dynamic Footer Year */
function initCurrentYear() {
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

/* 2. VSL Overlay & Play Trigger */
let vslPlayRequested = false;

function hideVSLOverlay() {
  const overlay = document.getElementById('vslOverlay');
  const errorState = document.getElementById('vslErrorState');

  if (errorState) errorState.hidden = true;

  if (overlay) {
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 300);
  }
}

function showVSLError() {
  const overlay = document.getElementById('vslOverlay');
  const errorState = document.getElementById('vslErrorState');
  const audioNote = document.getElementById('vslAudioNote');

  if (audioNote) audioNote.hidden = true;

  if (overlay) {
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 300);
  }

  if (errorState) errorState.hidden = false;
}

function initVSLPlayer() {
  const vslVideo = document.getElementById('vslVideo');
  const audioNote = document.getElementById('vslAudioNote');

  if (!vslVideo) return;

  vslVideo.addEventListener('playing', hideVSLOverlay);
  vslVideo.addEventListener('ended', () => {
    exitVSLFullscreen(vslVideo);
  });
  vslVideo.addEventListener('error', () => {
    if (audioNote) audioNote.hidden = true;
    if (vslPlayRequested) {
      exitVSLFullscreen(vslVideo);
      showVSLError();
    }
  });

  // O vídeo inicia sempre mudo (autoplay permitido pelos navegadores).
  // O aviso sobre o vídeo permanece visível até o primeiro clique.
  vslVideo.muted = true;
  if (audioNote) audioNote.hidden = false;

  try {
    const autoplay = vslVideo.play();
    if (autoplay && typeof autoplay.catch === 'function') {
      autoplay.catch(() => {
        // Autoplay bloqueado: o aviso permanece para o primeiro clique
      });
    }
  } catch (err) {}
}

function exitVSLFullscreen(video) {
  if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
    try {
      const result = document.exitFullscreen();
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (err) {}
  }

  if (video && video.webkitDisplayingFullscreen && typeof video.webkitExitFullscreen === 'function') {
    try {
      video.webkitExitFullscreen();
    } catch (err) {}
  }
}

function enableVSLAudio() {
  const video = document.getElementById('vslVideo');
  const audioNote = document.getElementById('vslAudioNote');

  if (audioNote) audioNote.hidden = true;

  if (!video) return;

  // Primeiro clique: volta ao início com áudio
  try {
    video.pause();
    video.currentTime = 0;
  } catch (err) {}

  playVSL();
}

function playVSL() {
  vslPlayRequested = true;

  const video = document.getElementById('vslVideo');
  const iframe = document.getElementById('vslIframe');
  const errorState = document.getElementById('vslErrorState');
  const audioNote = document.getElementById('vslAudioNote');

  if (errorState) errorState.hidden = true;
  if (audioNote) audioNote.hidden = true;

  // Play HTML5 Video
  if (video) {
    // Retry loading when a previous attempt failed (e.g. network restored)
    if (video.error) {
      video.load();
    }

    // Clique é um gesto do usuário: libera o áudio junto com o play
    video.controls = true;
    video.muted = false;
    video.volume = 1;

    const playPromise = video.play();

    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(err => {
        console.log('Não foi possível reproduzir a VSL:', err);

        if (err.name === 'AbortError') {
          const retry = video.play();
          if (retry && typeof retry.catch === 'function') {
            retry.catch(() => {});
          }
          return;
        }

        // Fallback raro: navegador exige iniciar mudo. Reaproveita o aviso de áudio
        if (err.name === 'NotAllowedError') {
          video.muted = true;
          const note = document.getElementById('vslAudioNote');
          if (note) note.hidden = false;
          const mutedPlay = video.play();
          if (mutedPlay && typeof mutedPlay.catch === 'function') {
            mutedPlay.catch(() => {});
          }
          return;
        }

        if (err.name === 'NotSupportedError' || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
          showVSLError();
        }
      });
    }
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

/* 6.1 Checkout Click Tracking (Meta Pixel) */
function getCheckoutValue() {
  const amountEl = document.querySelector('.installment-highlight .amount');
  const centsEl = document.querySelector('.installment-highlight .cents');
  if (!amountEl) return null;

  const amount = amountEl.textContent.replace(/\D/g, '');
  const cents = centsEl ? centsEl.textContent.replace(/\D/g, '') : '00';
  const value = Number(`${amount}.${cents || '00'}`);
  return Number.isFinite(value) ? value : null;
}

function initCheckoutTracking() {
  const checkoutLink = document.getElementById('mainCheckoutButton');
  if (!checkoutLink) return;

  const value = getCheckoutValue();
  const payload = value !== null ? { value, currency: 'BRL' } : { currency: 'BRL' };

  checkoutLink.addEventListener('click', () => {
    if (typeof fbq === 'function') {
      fbq('track', 'InitiateCheckout', payload);
    }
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

