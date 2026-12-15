/* ==========================================================================
   petr-soukup.info/zs_prednaska — Interaktivní ovládání prezentace & her
   ========================================================================== */

(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const progressFill = document.getElementById('deckProgressFill');
  const slideSelect = document.getElementById('slideSelect');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnModeDeck = document.getElementById('btnModeDeck');
  const btnModeScroll = document.getElementById('btnModeScroll');
  const btnNotes = document.getElementById('btnNotes');
  const btnFullscreen = document.getElementById('btnFullscreen');

  let currentIndex = 0;

  function setMode(mode) {
    const isDeck = mode === 'deck';
    document.body.classList.toggle('is-deck', isDeck);
    document.body.classList.toggle('is-scroll', !isDeck);
    if (btnModeDeck) btnModeDeck.setAttribute('aria-pressed', String(isDeck));
    if (btnModeScroll) btnModeScroll.setAttribute('aria-pressed', String(!isDeck));
    if (!isDeck) {
      const target = slides[currentIndex];
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function showSlide(index, updateHash = true) {
    if (index < 0 || index >= totalSlides) return;
    currentIndex = index;

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === currentIndex);
    });

    if (progressFill) {
      progressFill.style.width = `${((currentIndex + 1) / totalSlides) * 100}%`;
    }
    if (slideSelect) {
      slideSelect.value = String(currentIndex);
    }
    if (btnPrev) btnPrev.disabled = currentIndex === 0;
    if (btnNext) btnNext.disabled = currentIndex === totalSlides - 1;

    if (updateHash) {
      history.replaceState(null, '', `#slide-${currentIndex + 1}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  if (btnPrev) btnPrev.addEventListener('click', () => showSlide(currentIndex - 1));
  if (btnNext) btnNext.addEventListener('click', () => showSlide(currentIndex + 1));
  if (slideSelect) {
    slideSelect.addEventListener('change', (e) => showSlide(Number(e.target.value)));
  }
  if (btnModeDeck) btnModeDeck.addEventListener('click', () => setMode('deck'));
  if (btnModeScroll) btnModeScroll.addEventListener('click', () => setMode('scroll'));

  if (btnNotes) {
    btnNotes.addEventListener('click', () => {
      const active = document.body.classList.toggle('show-notes');
      btnNotes.setAttribute('aria-pressed', String(active));
    });
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('is-deck')) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      showSlide(currentIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      showSlide(currentIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      showSlide(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      showSlide(totalSlides - 1);
    } else if (e.key.toLowerCase() === 'n' && btnNotes) {
      btnNotes.click();
    } else if (e.key.toLowerCase() === 'f' && btnFullscreen) {
      btnFullscreen.click();
    }
  });

  // Inicializace ze URL hashe nebo mobilní detekce
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  if (hashMatch) {
    const idx = Math.min(Math.max(Number(hashMatch[1]) - 1, 0), totalSlides - 1);
    showSlide(idx, false);
  } else {
    showSlide(0, false);
  }
  if (window.innerWidth < 720) {
    setMode('scroll');
  }

  // --- Otázky s odhalením pointy -----------------------------------------
  document.querySelectorAll('.reveal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      if (!answer) return;
      const isHidden = answer.hasAttribute('hidden');
      if (isHidden) {
        answer.removeAttribute('hidden');
        btn.textContent = 'Skrýt pointu';
      } else {
        answer.setAttribute('hidden', '');
        btn.textContent = 'Ukázat pointu';
      }
    });
  });

  // --- Slide 1: Živá třídní anketa ---------------------------------------
  const pollButtons = Array.from(document.querySelectorAll('.poll-item'));
  const pollCounts = pollButtons.map(() => 0);

  function renderPoll() {
    const total = pollCounts.reduce((a, b) => a + b, 0);
    pollButtons.forEach((btn, i) => {
      const count = pollCounts[i];
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      const bar = btn.querySelector('.poll-item__bar');
      const label = btn.querySelector('.poll-item__count');
      if (bar) bar.style.width = `${pct}%`;
      if (label) label.textContent = `${count} hlasů (${pct} %)`;
    });
  }

  pollButtons.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      pollCounts[i] += 1;
      renderPoll();
    });
  });

  const pollReset = document.getElementById('pollReset');
  if (pollReset) {
    pollReset.addEventListener('click', () => {
      pollCounts.fill(0);
      renderPoll();
    });
  }

  // --- Slide 3: Interaktivní basketbalová tabule rolí ---------------------
  const roleData = {
    coach: {
      kicker: 'Lavička · Taktika',
      title: 'Trenér = Product Owner',
      desc: 'Nehází všechny trojky sám. Rozumí tomu, proč zápas hrajeme, kreslí strategii na tabuli, domlouvá spolupráci mezi hráči a hlídá, aby tým hrál jako jeden celek.'
    },
    pg: {
      kicker: 'Rozehrávač · Návrh hry',
      title: 'Rozehrávač = UX / Grafik',
      desc: 'Vidí celé hřiště a vymýšlí, jak má akce vypadat, aby jí ostatní rozuměli. V IT kreslí obrazovky, tlačítka a cestu hráče/uživatele aplikací.'
    },
    wings: {
      kicker: 'Střelci · Realizace',
      title: 'Křídla & Střelci = Programátoři',
      desc: 'Mění trenérův nákres ve skutečné body na tabuli. Píšou kód, propojují funkce a dnes jim na hřišti čím dál víc přihrává i AI.'
    },
    defense: {
      kicker: 'Obrana · Kontrola',
      title: 'Pivot & Obrana = Tester',
      desc: 'Hlídají, aby tým nedostal zbytečný koš z chyby. V IT zkouší aplikaci ze všech stran, hledají bugy a kontrolují, že vše drží pohromadě.'
    }
  };

  const courtRoles = Array.from(document.querySelectorAll('.court-role'));
  const detailKicker = document.getElementById('courtDetailKicker');
  const detailTitle = document.getElementById('courtDetailTitle');
  const detailDesc = document.getElementById('courtDetailDesc');

  courtRoles.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-role');
      const info = roleData[key];
      if (!info) return;
      courtRoles.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      if (detailKicker) detailKicker.textContent = info.kicker;
      if (detailTitle) detailTitle.textContent = info.title;
      if (detailDesc) detailDesc.textContent = info.desc;
    });
  });

  // --- Slide 6: Kvíz halucinací AI ----------------------------------------
  document.querySelectorAll('.foul-card').forEach((card) => {
    card.addEventListener('click', () => {
      const isFoul = card.getAttribute('data-foul') === 'true';
      const verdict = card.querySelector('.foul-card__verdict');
      card.classList.add('is-checked', isFoul ? 'is-foul' : 'is-clean');
      if (verdict) {
        verdict.textContent = isFoul
          ? '🚨 FAUL! AI si tohle sebevědomě vymyslela.'
          : '✅ ČISTÁ HRA! Tohle je ověřitelný fakt.';
      }
    });
  });

  // --- Slide 8: Co všechno můžeš vytvořit ---------------------------------
  const createExamples = {
    hra: '<strong>Příklad pro ZŠ:</strong> Postřehovka v prohlížeči, kvíz o vaší třídě, textová únikovka nebo basketbalový simulátor trestných hodů.',
    apka: '<strong>Příklad pro ZŠ:</strong> Počítadlo skóre na tělocvik, hlídač pitného režimu, plánovač opakování na písemku nebo převodník jednotek.',
    web: '<strong>Příklad pro ZŠ:</strong> Stránka školního týmu, prezentace vašeho projektu do informatiky, web kapely nebo třídní rozpis turnaje.',
    grafika: '<strong>Příklad pro ZŠ:</strong> Logo na týmový dres, plakát na školní akci, herní ikony nebo ilustrace do prezentace.'
  };

  const createCards = Array.from(document.querySelectorAll('.create-card'));
  const createPreview = document.getElementById('createPreview');
  createCards.forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-create');
      createCards.forEach((c) => c.classList.remove('is-active'));
      card.classList.add('is-active');
      if (createPreview && createExamples[key]) {
        createPreview.innerHTML = createExamples[key];
      }
    });
  });

  // --- Slide 9: Špatný vs. Dobrý pokyn trenéra ----------------------------
  const btnPromptBad = document.getElementById('btnPromptBad');
  const btnPromptGood = document.getElementById('btnPromptGood');
  const promptInputView = document.getElementById('promptInputView');
  const promptOutputView = document.getElementById('promptOutputView');

  function setPromptMode(good) {
    if (btnPromptBad) btnPromptBad.setAttribute('aria-pressed', String(!good));
    if (btnPromptGood) btnPromptGood.setAttribute('aria-pressed', String(good));
    if (!promptInputView || !promptOutputView) return;

    if (!good) {
      promptInputView.textContent =
        '„Udělej mi nějakou hru s basketem. Ať je dobrá.“';
      promptOutputView.textContent =
        'Výsledek: Prázdný bílý čtvereček, nudný text, žádná pravidla a po kliknutí se nic nestane. Stejně jako když trenér zakřičí jen „Hrajte líp!“';
    } else {
      promptInputView.textContent =
        '1. CO: Jednoduchá webová hra „Tref koš!“ na 1 obrazovku.\n' +
        '2. PRO KOHO: Pro spolužáky z 7. třídy na mobil i počítač.\n' +
        '3. JAK FUNGUJE: Koš jezdí ze strany na stranu, kliknutím hodíš míč, za zásah je +2 body.\n' +
        '4. KONTROLA: Otestuj, že počítadlo skóre neskáče do mínusu a tlačítko Reset vynuluje hru.';
      promptOutputView.textContent =
        'Výsledek: Funkční hratelná mini-hra s pohybujícím se košem, počítadlem bodů, jasným ovládáním a možností okamžitého vylepšení (třeba přidat časovač!).';
    }
  }

  if (btnPromptBad) btnPromptBad.addEventListener('click', () => setPromptMode(false));
  if (btnPromptGood) btnPromptGood.addEventListener('click', () => setPromptMode(true));

  // --- Slide 10: Offline AI Simulátor + Mini-hra „Tref koš!“ --------------
  const btnRunDemo = document.getElementById('btnRunDemo');
  const simLog = document.getElementById('simLog');
  const gameStatusMsg = document.getElementById('gameMsg');
  const gameShootBtn = document.getElementById('btnShoot');
  const gameResetBtn = document.getElementById('btnGameReset');
  const gameScoreEl = document.getElementById('gameScore');
  const gameShotsEl = document.getElementById('gameShots');
  const gameHoop = document.getElementById('gameHoop');
  const gameBall = document.getElementById('gameBall');

  let hoopX = 50;
  let hoopDir = 1;
  let score = 0;
  let shots = 0;
  let isShooting = false;
  let demoRunning = false;

  // Plynulý pohyb koše
  setInterval(() => {
    hoopX += hoopDir * 1.15;
    if (hoopX >= 84) hoopDir = -1;
    if (hoopX <= 16) hoopDir = 1;
    if (gameHoop) gameHoop.style.left = `${hoopX}%`;
  }, 30);

  if (btnRunDemo && simLog) {
    const steps = [
      '> Trenér zadal taktiku: „Postav basketbalovou mini-hru Tref koš!“',
      '> Krok 1/4: Vytvářím hřiště a pohyblivý koš...',
      '> Krok 2/4: Nastavuji fyziku hodu míče a počítadlo bodů...',
      '> Krok 3/4: Kontroluji chyby (kolize míče s obroučkou)...',
      '✓ HOTOVO! Hra je připravena vpravo — klikni na „Hodit na koš“!'
    ];

    btnRunDemo.addEventListener('click', () => {
      if (demoRunning) return;
      demoRunning = true;
      simLog.innerHTML = '';
      steps.forEach((text, i) => {
        setTimeout(() => {
          const li = document.createElement('li');
          li.textContent = text;
          if (i === steps.length - 1) {
            li.classList.add('is-done');
            demoRunning = false;
            if (gameShootBtn) gameShootBtn.disabled = false;
            if (gameStatusMsg) gameStatusMsg.textContent = 'Hra odemčena! Zkus trefit koš!';
          }
          simLog.appendChild(li);
        }, i * 550);
      });
    });
  }

  function shootBall() {
    if (isShooting || !gameBall) return;
    isShooting = true;
    shots += 1;
    if (gameShotsEl) gameShotsEl.textContent = String(shots);

    // Zkontroluj pozici koše v momentě vrcholu letu
    gameBall.style.bottom = '136px';
    setTimeout(() => {
      const hit = Math.abs(hoopX - 50) <= 13;
      if (hit) {
        score += 2;
        if (gameScoreEl) gameScoreEl.textContent = String(score);
        if (gameStatusMsg) gameStatusMsg.textContent = '🏀 ČISTÝ KOŠ! +2 body!';
      } else {
        if (gameStatusMsg) gameStatusMsg.textContent = 'Těsně vedle — zkus vychytat načasování!';
      }
      setTimeout(() => {
        gameBall.style.bottom = '14px';
        isShooting = false;
      }, 240);
    }, 260);
  }

  if (gameShootBtn) gameShootBtn.addEventListener('click', shootBall);
  if (gameResetBtn) {
    gameResetBtn.addEventListener('click', () => {
      score = 0;
      shots = 0;
      if (gameScoreEl) gameScoreEl.textContent = '0';
      if (gameShotsEl) gameShotsEl.textContent = '0';
      if (gameStatusMsg) gameStatusMsg.textContent = 'Skóre vynulováno. Můžeš házet!';
    });
  }

  // --- Slide 12: Kopírování odkazu ----------------------------------------
  const btnCopyUrl = document.getElementById('btnCopyUrl');
  if (btnCopyUrl) {
    btnCopyUrl.addEventListener('click', () => {
      const url = 'https://petr-soukup.info/zs_prednaska/';
      navigator.clipboard?.writeText(url).then(() => {
        btnCopyUrl.textContent = '✓ Odkaz zkopírován!';
        setTimeout(() => {
          btnCopyUrl.textContent = 'Zkopírovat odkaz';
        }, 2200);
      }).catch(() => {
        btnCopyUrl.textContent = url;
      });
    });
  }
})();
