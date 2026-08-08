/* ==========================================================================
   CONVITE INTERATIVO FAZENDINHA DO SAMUEL 1 ANINHO - JAVASCRIPT
   Single Card View Switching, 3D Diorama Integration, Sound, RSVP & Countdown
   ========================================================================== */

class FarmInvitationApp {
  constructor() {
    this.currentPanel = 0;
    this.totalPanels = 3;
    this.soundEnabled = true;
    this.audioCtx = null;

    // Target Date: 19/09/2026 17:00:00 (Brasilia Time GMT-3)
    this.targetDate = new Date('2026-09-19T17:00:00-03:00').getTime();

    this.init();
  }

  init() {
    this.initAudioContext();
    this.initEventListeners();
    this.initCountdown();
    this.initConfetti();
    this.updateGiftPreview();
  }

  /* ------------------------------------------------------------------------
     1. Audio Synthesizer (Web Audio API for Wood Pop Sounds)
     ------------------------------------------------------------------------ */
  initAudioContext() {
    const unlockAudio = () => {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          this.audioCtx = new AudioContext();
        }
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      this.playBackgroundMusic();
    };

    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('touchstart', unlockAudio, { once: true });
  }

  playPopSound() {
    if (!this.soundEnabled || !this.audioCtx) return;

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(130, this.audioCtx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.08);
    } catch (e) {}
  }

  playBackgroundMusic() {
    const audio = document.getElementById('bgAudio');
    if (audio) {
      audio.volume = 0.8;
      audio.play().then(() => {
        console.log('Background music playing successfully');
      }).catch(err => {
        console.warn('Audio play fallback:', err);
        this.playMelodyLoop();
      });
    } else {
      this.playMelodyLoop();
    }
  }

  playMelodyLoop() {
    if (!this.soundEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 659.25];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (!this.audioCtx && AudioContext) this.audioCtx = new AudioContext();
          if (!this.audioCtx) return;

          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.06, this.audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.3);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start();
          osc.stop(this.audioCtx.currentTime + 0.3);
        } catch (e) {}
      }, idx * 150);
    });
  }

  toggleBackgroundMusic() {
    const audio = document.getElementById('bgAudio');
    const soundBtn = document.getElementById('soundToggleBtn');
    if (!soundBtn) return;

    this.soundEnabled = !this.soundEnabled;
    const icon = soundBtn.querySelector('.sound-icon');
    const text = soundBtn.querySelector('.sound-text');

    if (this.soundEnabled) {
      icon.textContent = '🔊';
      text.textContent = 'Música';
      if (audio) audio.play().catch(err => console.log(err));
    } else {
      icon.textContent = '🔇';
      text.textContent = 'Mudo';
      if (audio) audio.pause();
    }
  }

  /* ------------------------------------------------------------------------
     2. Event Listeners & UI Controls
     ------------------------------------------------------------------------ */
  initEventListeners() {
    // Discrete Music Toggle Badge
    const musicBadgeBtn = document.getElementById('musicToggleBtn');
    if (musicBadgeBtn) {
      musicBadgeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const audio = document.getElementById('bgAudio');
        if (audio) {
          if (audio.paused) {
            audio.play().then(() => {
              musicBadgeBtn.textContent = '🔊 Música';
            }).catch(err => console.warn(err));
          } else {
            audio.pause();
            musicBadgeBtn.textContent = '🔇 Mudo';
          }
        }
      });
    }

    // Open Invitation Button
    const openBtn = document.getElementById('openInvitationBtn');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        this.playPopSound();
        this.playBackgroundMusic();
        this.triggerConfetti();
        this.showCarouselView();
      });
    }

    // Back to Cover Button
    const backBtn = document.getElementById('backToCoverBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.playPopSound();
        this.showCoverView();
      });
    }

    // Sound Toggle Button (Mundo Bita - Fazendinha.mp3)
    const soundBtn = document.getElementById('soundToggleBtn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        this.toggleBackgroundMusic();
      });
    }

    // Infinite Carousel Arrow Buttons
    const prevBtn = document.getElementById('prevSlideBtn');
    const nextBtn = document.getElementById('nextSlideBtn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.playPopSound();
        const prevIndex = (this.currentPanel - 1 + this.totalPanels) % this.totalPanels;
        this.scrollToPanel(prevIndex);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.playPopSound();
        const nextIndex = (this.currentPanel + 1) % this.totalPanels;
        this.scrollToPanel(nextIndex);
      });
    }

    // Pagination Dots
    const dots = document.querySelectorAll('.page-dot');
    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        this.playPopSound();
        const index = parseInt(e.target.dataset.index, 10);
        this.scrollToPanel(index);
      });
    });

    // Carousel Track Scroll Tracker
    const track = document.getElementById('carouselTrack');
    if (track) {
      track.addEventListener('scroll', () => {
        const panelWidth = track.clientWidth;
        if (panelWidth > 0) {
          const newIndex = Math.round(track.scrollLeft / panelWidth);
          if (newIndex !== this.currentPanel) {
            this.currentPanel = newIndex;
            this.updatePagination();
          }
        }
      });
    }

    // Gift Items Selection Listener
    const giftCheckboxes = document.querySelectorAll('input[name="gift"]');
    giftCheckboxes.forEach(cb => {
      cb.addEventListener('change', () => {
        this.playPopSound();
        this.updateGiftPreview();
      });
    });

    // RSVP Modal Trigger Buttons
    const openRsvpBtn = document.getElementById('openRsvpModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const rsvpModal = document.getElementById('rsvpModal');

    if (openRsvpBtn) {
      openRsvpBtn.addEventListener('click', () => {
        this.playPopSound();
        this.openModal();
      });
    }

    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        this.playPopSound();
        this.closeModal();
      });
    }

    if (rsvpModal) {
      rsvpModal.addEventListener('click', (e) => {
        if (e.target === rsvpModal) {
          this.closeModal();
        }
      });
    }

    // RSVP Form Submit
    const rsvpForm = document.getElementById('rsvpForm');
    if (rsvpForm) {
      rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleRsvpSubmit();
      });
    }

    // Calendar Integration
    const calendarBtn = document.getElementById('addToCalendarBtn');
    if (calendarBtn) {
      calendarBtn.addEventListener('click', () => {
        this.playPopSound();
        this.downloadCalendarIcs();
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. View Switching (Tela 1 Capa vs Tela 2 Carrossel)
     ------------------------------------------------------------------------ */
  showCarouselView() {
    const coverView = document.getElementById('coverView');
    const carouselView = document.getElementById('carouselView');

    if (coverView && carouselView) {
      coverView.classList.remove('active-view');
      coverView.classList.add('hidden-view');

      carouselView.classList.remove('hidden-view');
      carouselView.classList.add('active-view');

      this.scrollToPanel(0);
    }
  }

  showCoverView() {
    const coverView = document.getElementById('coverView');
    const carouselView = document.getElementById('carouselView');

    if (coverView && carouselView) {
      carouselView.classList.remove('active-view');
      carouselView.classList.add('hidden-view');

      coverView.classList.remove('hidden-view');
      coverView.classList.add('active-view');
    }
  }

  scrollToPanel(index) {
    const track = document.getElementById('carouselTrack');
    if (track) {
      const targetIndex = (index + this.totalPanels) % this.totalPanels;
      const panelWidth = track.clientWidth;
      track.scrollTo({
        left: targetIndex * panelWidth,
        behavior: 'smooth'
      });
      this.currentPanel = targetIndex;
      this.updatePagination();
    }
  }

  updatePagination() {
    const dots = document.querySelectorAll('.page-dot');
    dots.forEach((dot, idx) => {
      if (idx === this.currentPanel) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Countdown Timer Logic
     ------------------------------------------------------------------------ */
  initCountdown() {
    const update = () => {
      const now = new Date().getTime();
      const diff = this.targetDate - now;

      const daysEl = document.getElementById('cdDays');
      const hoursEl = document.getElementById('cdHours');
      const minsEl = document.getElementById('cdMins');
      const secsEl = document.getElementById('cdSecs');

      if (diff <= 0) {
        if (daysEl) daysEl.textContent = '00';
        if (hoursEl) hoursEl.textContent = '00';
        if (minsEl) minsEl.textContent = '00';
        if (secsEl) secsEl.textContent = '00';
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
      if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
      if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');
    };

    update();
    setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------------
     5. RSVP & Gift Selection Handling
     ------------------------------------------------------------------------ */
  updateGiftPreview() {
    const checked = document.querySelectorAll('input[name="gift"]:checked');
    const previewEl = document.getElementById('selectedGiftsPreview');

    if (!previewEl) return;

    if (checked.length === 0) {
      previewEl.innerHTML = '<em>Nenhum item selecionado no Painel 3 (opcional).</em>';
    } else {
      const items = Array.from(checked).map(c => c.value);
      previewEl.innerHTML = `<strong>Itens selecionados:</strong><br>• ` + items.join('<br>• ');
    }
  }

  openModal() {
    const modal = document.getElementById('rsvpModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  closeModal() {
    const modal = document.getElementById('rsvpModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  handleRsvpSubmit() {
    const nameInput = document.getElementById('guestName');
    const countSelect = document.getElementById('attendingCount');
    const checkedGifts = document.querySelectorAll('input[name="gift"]:checked');

    const guestName = nameInput ? nameInput.value.trim() : '';
    const attendingCount = countSelect ? countSelect.value : '1 pessoa';

    let giftsListText = 'Iremos com muito carinho levar nosso abraço!';
    if (checkedGifts.length > 0) {
      giftsListText = Array.from(checkedGifts).map(g => '• ' + g.value).join('\n');
    }

    const message = 
`Olá! Gostaria de confirmar nossa presença na festa de 1 Aninho do Samuel! 🎈

👤 *Nome/Família:* ${guestName}
👥 *Quantidade:* ${attendingCount}

🎁 *Sugestão de Presente:*
${giftsListText}

Ansiosos por essa festa linda na fazendinha! 🚜🌾`;

    const encodedMsg = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=5531987053774&text=${encodedMsg}`;

    this.triggerConfetti();
    this.closeModal();

    // Open WhatsApp
    window.open(whatsappUrl, '_blank');
  }

  /* ------------------------------------------------------------------------
     6. Google Calendar / .ics File Generator
     ------------------------------------------------------------------------ */
  downloadCalendarIcs() {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Fazendinha do Samuel//Convite 1 Aninho//PT
BEGIN:VEVENT
SUMMARY:Festa de 1 Aninho do Samuel 🚜🎈
DESCRIPTION:Venha comemorar conosco o primeiro aninho do Samuel na Fazendinha!
LOCATION:Salão de festas Jacaré, R. Refinaria Duque de Caxias, 84, Petrolândia, Contagem - MG
DTSTART:20260919T200000Z
DTEND:20260920T000000Z
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'Festa_Samuel_1Aninho.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /* ------------------------------------------------------------------------
     7. Paper Confetti Animation Generator
     ------------------------------------------------------------------------ */
  initConfetti() {
    this.canvas = document.getElementById('confettiCanvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];

    const resize = () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();
  }

  triggerConfetti() {
    if (!this.canvas || !this.ctx) return;

    const colors = ['#7BB043', '#C83E2B', '#E8C89B', '#FFD15C', '#33CCFF', '#E63946'];
    const particleCount = 70;

    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * (this.canvas.height * 0.3),
        size: Math.random() * 8 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 2,
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 6
      });
    }

    if (!this.animatingConfetti) {
      this.animatingConfetti = true;
      this.renderConfetti();
    }
  }

  renderConfetti() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      this.ctx.restore();

      if (p.y > this.canvas.height) {
        this.particles.splice(i, 1);
      }
    }

    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.renderConfetti());
    } else {
      this.animatingConfetti = false;
    }
  }
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
  window.app = new FarmInvitationApp();
});
