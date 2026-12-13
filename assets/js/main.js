(() => {
  'use strict';

  const state = {
    category: 'Semua',
    search: '',
    sort: 'default',
    heroIndex: 0,
    activeCar: null,
    activeImageIndex: 0,
    activeTenorIndex: 0,
  };

  // --- Utilities ---
  function formatRupiah(num) {
    if (typeof num !== 'number' || Number.isNaN(num)) return '-';
    return 'Rp ' + Math.round(num).toLocaleString('id-ID');
  }

  function buildWhatsAppUrl(message) {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${SHOWROOM_CONFIG.whatsappNumber}?text=${encoded}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- Mobile Navigation ---
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
      menuIconOpen.classList.toggle('hidden', !isHidden);
      menuIconClose.classList.toggle('hidden', isHidden);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        menuIconOpen.classList.remove('hidden');
        menuIconClose.classList.add('hidden');
      });
    });
  }

  // --- Hero Showcase Switcher ---
  const heroFeaturedCars = CARS_DATA.slice(0, 3);
  const heroImg = document.getElementById('hero-car-img');
  const heroTitle = document.getElementById('hero-car-title');
  const heroMeta = document.getElementById('hero-car-meta');
  const heroPrice = document.getElementById('hero-car-price');
  const heroBadge = document.getElementById('hero-car-badge');
  const heroDots = document.getElementById('hero-dots');
  const heroDetailBtn = document.getElementById('hero-detail-btn');
  const heroPrevBtn = document.getElementById('hero-prev-btn');
  const heroNextBtn = document.getElementById('hero-next-btn');

  function renderHeroShowcase() {
    if (!heroImg) return;
    const car = heroFeaturedCars[state.heroIndex];
    heroImg.src = car.images[0].src;
    heroImg.alt = `${car.name} ${car.year}`;
    heroTitle.textContent = `${car.name} ${car.year}`;
    heroMeta.textContent = `${car.category} · ${car.transmission} · ${car.condition}`;
    heroPrice.textContent = car.dp ? `DP ${car.dpLabel}` : 'Hubungi Admin';

    if (car.promo) {
      heroBadge.textContent = car.promo;
      heroBadge.classList.remove('hidden');
    } else {
      heroBadge.classList.add('hidden');
    }

    if (heroDots) {
      heroDots.innerHTML = heroFeaturedCars
        .map(
          (item, idx) => `
            <button
              type="button"
              data-hero-dot="${idx}"
              aria-label="Lihat ${escapeHtml(item.name)}"
              class="h-1.5 rounded-full transition-all ${
                idx === state.heroIndex ? 'w-7 bg-ink-950' : 'w-2 bg-surface-200 hover:bg-ink-400'
              }"
            ></button>
          `
        )
        .join('');

      heroDots.querySelectorAll('[data-hero-dot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.heroIndex = Number(btn.dataset.heroDot);
          renderHeroShowcase();
        });
      });
    }
  }

  if (heroPrevBtn) {
    heroPrevBtn.addEventListener('click', () => {
      state.heroIndex = (state.heroIndex - 1 + heroFeaturedCars.length) % heroFeaturedCars.length;
      renderHeroShowcase();
    });
  }

  if (heroNextBtn) {
    heroNextBtn.addEventListener('click', () => {
      state.heroIndex = (state.heroIndex + 1) % heroFeaturedCars.length;
      renderHeroShowcase();
    });
  }

  if (heroDetailBtn) {
    heroDetailBtn.addEventListener('click', () => {
      openCarModal(heroFeaturedCars[state.heroIndex].id);
    });
  }

  // --- Inventory Filtering & Rendering ---
  const catalogGrid = document.getElementById('catalog-grid');
  const catalogCount = document.getElementById('catalog-count');
  const emptyState = document.getElementById('catalog-empty');
  const filterButtons = document.querySelectorAll('[data-category-filter]');
  const searchInput = document.getElementById('catalog-search');
  const sortSelect = document.getElementById('catalog-sort');
  const resetFilterBtn = document.getElementById('reset-filter-btn');

  function getFilteredCars() {
    const query = state.search.trim().toLowerCase();
    let list = CARS_DATA.filter((car) => {
      const matchCat = state.category === 'Semua' || car.category === state.category;
      const haystack = `${car.name} ${car.brand} ${car.year} ${car.category} ${car.color} ${car.fuel}`.toLowerCase();
      const matchSearch = !query || haystack.includes(query);
      return matchCat && matchSearch;
    });

    if (state.sort === 'dp-asc') {
      list = [...list].sort((a, b) => (a.dp ?? Infinity) - (b.dp ?? Infinity));
    } else if (state.sort === 'year-desc') {
      list = [...list].sort((a, b) => b.year - a.year);
    }

    return list;
  }

  function renderCatalog() {
    if (!catalogGrid) return;
    const cars = getFilteredCars();

    if (catalogCount) {
      catalogCount.textContent = `Menampilkan ${cars.length} dari ${CARS_DATA.length} unit`;
    }

    if (cars.length === 0) {
      catalogGrid.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    catalogGrid.innerHTML = cars
      .map((car) => {
        const waMsg = `Halo Garasi DR, saya tertarik dengan unit ${car.name} ${car.year}. Apakah unit masih tersedia?`;
        const waUrl = buildWhatsAppUrl(waMsg);

        const installmentHtml =
          car.installments.length > 0
            ? `
              <div class="mt-4 rounded-lg bg-surface-50 border border-surface-200 p-3.5">
                <div class="flex items-baseline justify-between gap-2 pb-2.5 border-b border-surface-200">
                  <span class="text-xs font-medium uppercase tracking-wider text-ink-500">DP Mulai</span>
                  <span class="font-mono text-lg font-bold text-ink-950 tabular-nums">${escapeHtml(car.dpLabel)}</span>
                </div>
                <div class="mt-2.5 space-y-1.5">
                  ${car.installments
                    .map(
                      (inst) => `
                        <div class="flex items-center justify-between text-xs">
                          <span class="text-ink-500">Angsuran ${escapeHtml(inst.tenor)}</span>
                          <span class="font-mono font-semibold text-ink-900 tabular-nums">${escapeHtml(inst.label)}</span>
                        </div>
                      `
                    )
                    .join('')}
                </div>
              </div>
            `
            : `
              <div class="mt-4 rounded-lg bg-surface-50 border border-surface-200 p-3.5">
                <div class="flex items-baseline justify-between gap-2 pb-2 border-b border-surface-200">
                  <span class="text-xs font-medium uppercase tracking-wider text-ink-500">Harga & Paket DP</span>
                  <span class="font-mono text-base font-bold text-ink-950">Hubungi Admin</span>
                </div>
                <p class="mt-2 text-xs text-ink-500 leading-relaxed">
                  Tersedia pembelian cash maupun kredit. Chat WhatsApp untuk info DP & simulasi angsuran terbaru.
                </p>
              </div>
            `;

        return `
          <article class="group bg-white border border-surface-200 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-ink-400">
            <div class="relative aspect-[4/3] bg-surface-100 overflow-hidden">
              <button
                type="button"
                data-open-car="${car.id}"
                class="block w-full h-full text-left focus:outline-none"
                aria-label="Lihat galeri ${escapeHtml(car.name)}"
              >
                <img
                  src="${car.images[0].src}"
                  alt="${escapeHtml(car.name)} ${car.year}"
                  loading="lazy"
                  class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              <div class="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
                <span class="px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase bg-ink-950/90 text-white rounded">
                  ${escapeHtml(car.category)}
                </span>
                ${
                  car.promo
                    ? `<span class="px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase bg-crimson-600 text-white rounded">${escapeHtml(car.promo)}</span>`
                    : ''
                }
              </div>
              <div class="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-ink-950/80 text-white text-[11px] font-mono tabular-nums pointer-events-none">
                ${car.images.length} Foto
              </div>
            </div>

            <div class="p-5 flex flex-col flex-1">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-xs font-medium text-ink-500">${escapeHtml(car.brand)} · ${car.year}</p>
                  <h3 class="mt-0.5 text-lg font-bold text-ink-950 leading-snug">
                    <button type="button" data-open-car="${car.id}" class="text-left hover:underline focus:outline-none">
                      ${escapeHtml(car.name)}
                    </button>
                  </h3>
                </div>
              </div>

              <div class="mt-3 flex flex-wrap gap-1.5 text-xs text-ink-700">
                <span class="px-2 py-0.5 rounded bg-surface-100">${escapeHtml(car.transmission)}</span>
                <span class="px-2 py-0.5 rounded bg-surface-100">${escapeHtml(car.fuel)}</span>
                <span class="px-2 py-0.5 rounded bg-surface-100">${escapeHtml(car.color)}</span>
                <span class="px-2 py-0.5 rounded bg-surface-100 font-mono">${escapeHtml(car.plate)}</span>
              </div>

              <p class="mt-3 text-xs text-ink-500 leading-relaxed">
                ${escapeHtml(car.condition)} · ${escapeHtml(car.taxInfo)}
              </p>

              ${installmentHtml}

              <div class="mt-5 pt-4 border-t border-surface-100 grid grid-cols-2 gap-2.5 mt-auto">
                <button
                  type="button"
                  data-open-car="${car.id}"
                  class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-ink-950 bg-white border border-surface-200 rounded-lg hover:bg-surface-50 hover:border-ink-400 transition-colors"
                >
                  Detail & Foto
                </button>
                <a
                  href="${waUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white bg-wa-600 rounded-lg hover:bg-wa-700 transition-colors"
                >
                  Tanya WA
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    catalogGrid.querySelectorAll('[data-open-car]').forEach((btn) => {
      btn.addEventListener('click', () => openCarModal(btn.dataset.openCar));
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.categoryFilter;
      filterButtons.forEach((b) => {
        const active = b.dataset.categoryFilter === state.category;
        b.classList.toggle('bg-ink-950', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('border-ink-950', active);
        b.classList.toggle('bg-white', !active);
        b.classList.toggle('text-ink-700', !active);
        b.classList.toggle('border-surface-200', !active);
      });
      renderCatalog();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderCatalog();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      state.category = 'Semua';
      state.search = '';
      state.sort = 'default';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'default';
      filterButtons.forEach((b) => {
        const active = b.dataset.categoryFilter === 'Semua';
        b.classList.toggle('bg-ink-950', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('border-ink-950', active);
        b.classList.toggle('bg-white', !active);
        b.classList.toggle('text-ink-700', !active);
        b.classList.toggle('border-surface-200', !active);
      });
      renderCatalog();
    });
  }

  // --- Car Detail Modal ---
  const modal = document.getElementById('car-modal');
  const modalBackdrop = document.getElementById('car-modal-backdrop');
  const modalCloseBtn = document.getElementById('car-modal-close');
  const modalMainImg = document.getElementById('modal-main-img');
  const modalImgCaption = document.getElementById('modal-img-caption');
  const modalImgCounter = document.getElementById('modal-img-counter');
  const modalThumbs = document.getElementById('modal-thumbs');
  const modalPrevImg = document.getElementById('modal-prev-img');
  const modalNextImg = document.getElementById('modal-next-img');
  const modalCategory = document.getElementById('modal-category');
  const modalPromo = document.getElementById('modal-promo');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalSpecs = document.getElementById('modal-specs');
  const modalFeatures = document.getElementById('modal-features');
  const modalCreditBox = document.getElementById('modal-credit-box');
  const modalWaBtn = document.getElementById('modal-wa-btn');

  function updateModalImage() {
    const car = state.activeCar;
    if (!car) return;
    const photo = car.images[state.activeImageIndex];
    modalMainImg.src = photo.src;
    modalMainImg.alt = `${car.name} - ${photo.caption}`;
    modalImgCaption.textContent = photo.caption;
    modalImgCounter.textContent = `${state.activeImageIndex + 1} / ${car.images.length}`;

    modalThumbs.querySelectorAll('[data-thumb-idx]').forEach((el) => {
      const active = Number(el.dataset.thumbIdx) === state.activeImageIndex;
      el.classList.toggle('ring-2', active);
      el.classList.toggle('ring-ink-950', active);
      el.classList.toggle('opacity-100', active);
      el.classList.toggle('opacity-60', !active);
    });
  }

  function updateModalWhatsAppLink() {
    const car = state.activeCar;
    if (!car || !modalWaBtn) return;

    let msg = `Halo Garasi DR, saya ingin tanya detail unit *${car.name} ${car.year}* (${car.plate}).`;
    if (car.installments.length > 0) {
      const chosen = car.installments[state.activeTenorIndex] || car.installments[0];
      msg += ` Saya tertarik dengan paket DP ${car.dpLabel} dengan angsuran ${chosen.label} (${chosen.tenor}).`;
    } else {
      msg += ` Mohon info harga cash dan simulasi DP kreditnya.`;
    }
    modalWaBtn.href = buildWhatsAppUrl(msg);
  }

  function renderModalCredit() {
    const car = state.activeCar;
    if (!car || !modalCreditBox) return;

    if (car.installments.length === 0) {
      modalCreditBox.innerHTML = `
        <div class="rounded-lg bg-surface-50 border border-surface-200 p-4">
          <p class="text-xs font-semibold uppercase tracking-wider text-ink-500">Harga & Paket Kredit</p>
          <p class="mt-1 text-base font-bold text-ink-950">Hubungi Admin Garasi DR</p>
          <p class="mt-1 text-xs text-ink-500 leading-relaxed">
            Dapatkan penawaran harga cash terbaik serta pilihan DP ringan dan tenor fleksibel hingga 5 tahun.
          </p>
        </div>
      `;
      updateModalWhatsAppLink();
      return;
    }

    const chosen = car.installments[state.activeTenorIndex] || car.installments[0];

    modalCreditBox.innerHTML = `
      <div class="rounded-lg bg-surface-50 border border-surface-200 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-200">
          <div>
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-500">Uang Muka (DP)</p>
            <p class="font-mono text-xl font-bold text-ink-950 tabular-nums">${escapeHtml(car.dpLabel)}</p>
          </div>
          <div class="inline-flex rounded-lg bg-white border border-surface-200 p-0.5">
            ${car.installments
              .map(
                (inst, idx) => `
                  <button
                    type="button"
                    data-tenor-idx="${idx}"
                    class="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      idx === state.activeTenorIndex
                        ? 'bg-ink-950 text-white'
                        : 'text-ink-700 hover:text-ink-950'
                    }"
                  >
                    ${escapeHtml(inst.tenor)}
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
        <div class="mt-3 flex items-baseline justify-between gap-2">
          <span class="text-xs text-ink-500">Angsuran (${escapeHtml(chosen.tenor)} / ${chosen.months}x)</span>
          <span class="font-mono text-lg font-bold text-ink-950 tabular-nums">${escapeHtml(chosen.label)}</span>
        </div>
      </div>
    `;

    modalCreditBox.querySelectorAll('[data-tenor-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTenorIndex = Number(btn.dataset.tenorIdx);
        renderModalCredit();
      });
    });

    updateModalWhatsAppLink();
  }

  function openCarModal(carId) {
    const car = CARS_DATA.find((c) => c.id === carId);
    if (!car || !modal) return;

    state.activeCar = car;
    state.activeImageIndex = 0;
    state.activeTenorIndex = 0;

    modalCategory.textContent = `${car.category} · ${car.year}`;
    if (car.promo) {
      modalPromo.textContent = car.promo;
      modalPromo.classList.remove('hidden');
    } else {
      modalPromo.classList.add('hidden');
    }

    modalTitle.textContent = `${car.name} ${car.year}`;
    modalSummary.textContent = car.summary;

    const specsList = [
      ['Merk', car.brand],
      ['Tahun', String(car.year)],
      ['Transmisi', car.transmission],
      ['Bahan Bakar', car.fuel],
      ['Warna', car.color],
      ['Kilometer', car.odometer],
      ['Plat Nomor', car.plate],
      ['Pajak', car.taxInfo],
      ['Kelengkapan', car.condition],
    ];

    modalSpecs.innerHTML = specsList
      .map(
        ([k, v]) => `
          <div class="flex items-center justify-between py-2 border-b border-surface-100 text-xs gap-4">
            <span class="text-ink-500">${escapeHtml(k)}</span>
            <span class="font-medium text-ink-950 text-right">${escapeHtml(v)}</span>
          </div>
        `
      )
      .join('');

    modalFeatures.innerHTML = car.features
      .map(
        (feat) => `
          <li class="flex items-start gap-2 text-xs text-ink-700">
            <span class="mt-1.5 h-1.5 w-1.5 rounded-full bg-ink-950 shrink-0"></span>
            <span>${escapeHtml(feat)}</span>
          </li>
        `
      )
      .join('');

    modalThumbs.innerHTML = car.images
      .map(
        (img, idx) => `
          <button
            type="button"
            data-thumb-idx="${idx}"
            class="relative shrink-0 w-16 h-12 rounded-md overflow-hidden bg-surface-100 transition-opacity focus:outline-none"
            aria-label="Foto ${idx + 1}: ${escapeHtml(img.caption)}"
          >
            <img src="${img.src}" alt="${escapeHtml(img.caption)}" class="w-full h-full object-cover" />
          </button>
        `
      )
      .join('');

    modalThumbs.querySelectorAll('[data-thumb-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeImageIndex = Number(btn.dataset.thumbIdx);
        updateModalImage();
      });
    });

    updateModalImage();
    renderModalCredit();

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  function closeCarModal() {
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
    state.activeCar = null;
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeCarModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeCarModal);

  if (modalPrevImg) {
    modalPrevImg.addEventListener('click', () => {
      if (!state.activeCar) return;
      const len = state.activeCar.images.length;
      state.activeImageIndex = (state.activeImageIndex - 1 + len) % len;
      updateModalImage();
    });
  }

  if (modalNextImg) {
    modalNextImg.addEventListener('click', () => {
      if (!state.activeCar) return;
      const len = state.activeCar.images.length;
      state.activeImageIndex = (state.activeImageIndex + 1) % len;
      updateModalImage();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!state.activeCar) return;
    if (e.key === 'Escape') closeCarModal();
    if (e.key === 'ArrowLeft') modalPrevImg?.click();
    if (e.key === 'ArrowRight') modalNextImg?.click();
  });

  // --- Credit Simulator ---
  const simUnitSelect = document.getElementById('sim-unit-select');
  const simCustomFields = document.getElementById('sim-custom-fields');
  const simPriceInput = document.getElementById('sim-price');
  const simDpInput = document.getElementById('sim-dp');
  const simTenorSelect = document.getElementById('sim-tenor');
  const simResultDp = document.getElementById('sim-result-dp');
  const simResultMonthly = document.getElementById('sim-result-monthly');
  const simResultNote = document.getElementById('sim-result-note');
  const simWaLink = document.getElementById('sim-wa-link');

  function populateSimulatorSelect() {
    if (!simUnitSelect) return;
    const options = CARS_DATA.filter((c) => c.installments.length > 0)
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)} ${c.year} (Paket Resmi)</option>`)
      .join('');
    simUnitSelect.innerHTML = options + '<option value="custom">Hitung Estimasi Mandiri (Custom)</option>';
  }

  function updateSimulator() {
    if (!simUnitSelect) return;
    const selected = simUnitSelect.value;
    const tenorYears = Number(simTenorSelect.value);

    if (selected !== 'custom') {
      simCustomFields.classList.add('hidden');
      const car = CARS_DATA.find((c) => c.id === selected);
      if (!car) return;

      const matchTenor =
        car.installments.find((i) => i.months === tenorYears * 12) || car.installments[0];

      simResultDp.textContent = car.dpLabel;
      simResultMonthly.textContent = matchTenor.label;
      simResultNote.textContent = `Paket resmi Garasi DR untuk ${car.name} ${car.year} (${matchTenor.tenor}).${
        car.promo ? ' Termasuk ' + car.promo + '.' : ''
      }`;

      const msg = `Halo Garasi DR, saya ingin mengajukan kredit untuk unit *${car.name} ${car.year}* dengan paket DP ${car.dpLabel}, angsuran ${matchTenor.label} (${matchTenor.tenor}). Mohon info persyaratannya.`;
      simWaLink.href = buildWhatsAppUrl(msg);
      return;
    }

    simCustomFields.classList.remove('hidden');
    const otr = Math.max(50000000, Number(simPriceInput.value) || 250000000);
    const dp = Math.min(otr * 0.8, Math.max(5000000, Number(simDpInput.value) || 20000000));
    const principal = Math.max(0, otr - dp);
    const flatRatePerYear = 0.085;
    const totalInterest = principal * flatRatePerYear * tenorYears;
    const monthly = (principal + totalInterest) / (tenorYears * 12);

    simResultDp.textContent = formatRupiah(dp);
    simResultMonthly.textContent = `${formatRupiah(monthly)} / bln`;
    simResultNote.textContent = `Estimasi hitungan mandiri (bunga flat ~8,5%/th, tenor ${tenorYears} tahun). Nilai final mengikuti leasing rekanan.`;

    const msg = `Halo Garasi DR, saya mencoba simulasi kredit di website:\n- Estimasi Harga Unit: ${formatRupiah(
      otr
    )}\n- Rencana DP: ${formatRupiah(dp)}\n- Tenor: ${tenorYears} Tahun\nMohon bantu hitungan resmi dan unit yang cocok.`;
    simWaLink.href = buildWhatsAppUrl(msg);
  }

  if (simUnitSelect) {
    populateSimulatorSelect();
    [simUnitSelect, simTenorSelect, simPriceInput, simDpInput].forEach((el) => {
      if (el) el.addEventListener('input', updateSimulator);
      if (el) el.addEventListener('change', updateSimulator);
    });
    updateSimulator();
  }

  // --- Dynamic Showroom Contact Links ---
  document.querySelectorAll('[data-wa-general]').forEach((el) => {
    el.href = buildWhatsAppUrl('Halo Garasi DR, saya ingin tanya stok unit mobil yang tersedia saat ini.');
  });

  // --- Init ---
  renderHeroShowcase();
  renderCatalog();
})();
