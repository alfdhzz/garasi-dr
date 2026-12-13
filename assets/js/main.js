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

  function formatRupiah(num) {
    if (typeof num !== 'number' || Number.isNaN(num)) return '-';
    return 'Rp ' + Math.round(num).toLocaleString('id-ID');
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${SHOWROOM_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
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

  // --- Hero Full-Bleed Background Switcher ---
  const heroSlides = [
    { src: 'assets/img/pajero/pajero-1.jpg', label: 'Mitsubishi Pajero Sport Dakar AT 2019' },
    { src: 'assets/img/veloz/veloz-1.jpg', label: 'Toyota Veloz Q AT 2022 · Promo Nataru' },
    { src: 'assets/img/brio/brio-1.jpg', label: 'Honda Brio Satya E · DP Rp 10 Juta' },
  ];

  const heroBgImg = document.getElementById('hero-bg-img');
  const heroSlideLabel = document.getElementById('hero-slide-label');
  const heroPrevBtn = document.getElementById('hero-prev-btn');
  const heroNextBtn = document.getElementById('hero-next-btn');

  function renderHeroSlide() {
    if (!heroBgImg || !heroSlideLabel) return;
    const slide = heroSlides[state.heroIndex];
    heroBgImg.src = slide.src;
    heroBgImg.alt = slide.label;
    heroSlideLabel.textContent = slide.label;
  }

  if (heroPrevBtn) {
    heroPrevBtn.addEventListener('click', () => {
      state.heroIndex = (state.heroIndex - 1 + heroSlides.length) % heroSlides.length;
      renderHeroSlide();
    });
  }

  if (heroNextBtn) {
    heroNextBtn.addEventListener('click', () => {
      state.heroIndex = (state.heroIndex + 1) % heroSlides.length;
      renderHeroSlide();
    });
  }

  // --- Catalog Filtering & Rendering ---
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
        const waMsg = `Halo Pa Haryono (Garasi DR), saya tertarik dengan unit ${car.name} ${car.year}. Apakah unit masih tersedia?`;
        const waUrl = buildWhatsAppUrl(waMsg);

        const instRows = car.installments
          .map(
            (inst) => `
              <div class="flex items-center justify-between text-xs py-1">
                <span class="text-neutral-500">Angsuran ${escapeHtml(inst.tenor)}</span>
                <span class="font-semibold text-neutral-900 tabular-nums">${escapeHtml(inst.label)}</span>
              </div>
            `
          )
          .join('');

        return `
          <article class="bg-white border border-neutral-200 rounded-sm overflow-hidden flex flex-col hover:border-neutral-400 transition-colors">
            <!-- Photo -->
            <div class="relative aspect-[4/3] bg-neutral-100 overflow-hidden">
              <button
                type="button"
                data-open-car="${car.id}"
                class="block w-full h-full focus:outline-none"
                aria-label="Lihat foto ${escapeHtml(car.name)}"
              >
                <img
                  src="${car.images[0].src}"
                  alt="${escapeHtml(car.name)} ${car.year}"
                  loading="lazy"
                  class="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                />
              </button>
              ${
                car.promo
                  ? `<span class="absolute top-3 left-0 px-3 py-1 bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider">${escapeHtml(car.promo)}</span>`
                  : ''
              }
              <span class="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-neutral-950/80 text-white text-[11px] tabular-nums rounded-sm">
                ${car.images.length} Foto
              </span>
            </div>

            <!-- Content -->
            <div class="p-5 flex flex-col flex-1">
              <div class="flex items-center justify-between text-[11px] uppercase tracking-wider text-neutral-500">
                <span>${escapeHtml(car.brand)} · ${escapeHtml(car.category)}</span>
                <span class="tabular-nums">${car.year}</span>
              </div>

              <h3 class="mt-1 font-display text-lg font-bold text-neutral-950 leading-snug">
                <button type="button" data-open-car="${car.id}" class="text-left hover:text-red-700 transition-colors">
                  ${escapeHtml(car.name)}
                </button>
              </h3>

              <!-- Structured Spec Strip -->
              <div class="mt-3 py-2.5 border-y border-neutral-100 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-neutral-600">
                <div><span class="text-neutral-400">Transmisi:</span> ${escapeHtml(car.transmission)}</div>
                <div><span class="text-neutral-400">BBM:</span> ${escapeHtml(car.fuel)}</div>
                <div><span class="text-neutral-400">Warna:</span> ${escapeHtml(car.color)}</div>
                <div class="tabular-nums"><span class="text-neutral-400">Plat:</span> ${escapeHtml(car.plate.split(' (')[0])}</div>
              </div>

              <!-- Credit Block -->
              <div class="mt-3.5">
                <div class="flex items-baseline justify-between gap-2 pb-1.5 border-b border-neutral-100">
                  <span class="text-xs font-medium text-neutral-500">DP Mulai</span>
                  <span class="font-display text-xl font-bold text-red-700 tabular-nums">${escapeHtml(car.dpLabel)}</span>
                </div>
                <div class="mt-1.5">
                  ${instRows}
                </div>
              </div>

              <!-- Actions -->
              <div class="mt-5 pt-4 border-t border-neutral-100 grid grid-cols-2 gap-2.5 mt-auto">
                <button
                  type="button"
                  data-open-car="${car.id}"
                  class="py-2.5 px-3 text-xs font-semibold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-sm transition-colors"
                >
                  Lihat Detail
                </button>
                <a
                  href="${waUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="py-2.5 px-3 text-xs font-semibold text-center text-white bg-emerald-700 hover:bg-emerald-800 rounded-sm transition-colors"
                >
                  WhatsApp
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
        b.classList.toggle('bg-neutral-950', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('bg-white', !active);
        b.classList.toggle('text-neutral-700', !active);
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
        b.classList.toggle('bg-neutral-950', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('bg-white', !active);
        b.classList.toggle('text-neutral-700', !active);
      });
      renderCatalog();
    });
  }

  // --- Official Credit Table ---
  const creditTableBody = document.getElementById('credit-table-body');
  function renderCreditTable() {
    if (!creditTableBody) return;
    creditTableBody.innerHTML = CARS_DATA.map((car) => {
      const t5 = car.installments.find((i) => i.months === 60);
      const t4 = car.installments.find((i) => i.months === 48);
      return `
        <tr class="hover:bg-neutral-50">
          <td class="py-3.5 px-4">
            <button type="button" data-open-car="${car.id}" class="text-left font-semibold text-neutral-950 hover:text-red-700">
              ${escapeHtml(car.name)} ${car.year}
            </button>
            ${
              car.promo
                ? `<span class="ml-1.5 inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase bg-red-700 text-white rounded-sm">${escapeHtml(car.promo)}</span>`
                : ''
            }
          </td>
          <td class="py-3.5 px-4 font-bold text-red-700 tabular-nums whitespace-nowrap">${escapeHtml(car.dpLabel)}</td>
          <td class="py-3.5 px-4 font-medium text-neutral-900 tabular-nums whitespace-nowrap">${t5 ? escapeHtml(t5.label) : '-'}</td>
          <td class="py-3.5 px-4 font-medium text-neutral-900 tabular-nums whitespace-nowrap">${t4 ? escapeHtml(t4.label) : 'Hubungi Admin'}</td>
        </tr>
      `;
    }).join('');

    creditTableBody.querySelectorAll('[data-open-car]').forEach((btn) => {
      btn.addEventListener('click', () => openCarModal(btn.dataset.openCar));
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
      el.classList.toggle('ring-red-700', active);
      el.classList.toggle('opacity-100', active);
      el.classList.toggle('opacity-60', !active);
    });
  }

  function updateModalWhatsAppLink() {
    const car = state.activeCar;
    if (!car || !modalWaBtn) return;

    let msg = `Halo Pa Haryono (Garasi DR), saya ingin tanya detail unit *${car.name} ${car.year}* (${car.plate}).`;
    if (car.installments.length > 0) {
      const chosen = car.installments[state.activeTenorIndex] || car.installments[0];
      msg += ` Saya tertarik paket DP ${car.dpLabel} dengan angsuran ${chosen.label} (${chosen.tenor}).`;
    }
    modalWaBtn.href = buildWhatsAppUrl(msg);
  }

  function renderModalCredit() {
    const car = state.activeCar;
    if (!car || !modalCreditBox) return;

    const chosen = car.installments[state.activeTenorIndex] || car.installments[0];

    modalCreditBox.innerHTML = `
      <div class="bg-[#F4F4F2] border border-neutral-200 p-4 rounded-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-200">
          <div>
            <p class="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Uang Muka (DP)</p>
            <p class="font-display text-xl font-bold text-red-700 tabular-nums">${escapeHtml(car.dpLabel)}</p>
          </div>
          <div class="inline-flex border border-neutral-300 bg-white rounded-sm overflow-hidden">
            ${car.installments
              .map(
                (inst, idx) => `
                  <button
                    type="button"
                    data-tenor-idx="${idx}"
                    class="px-3 py-1.5 text-xs font-semibold transition-colors ${
                      idx === state.activeTenorIndex
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-700 hover:bg-neutral-50'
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
          <span class="text-xs text-neutral-500">Angsuran (${escapeHtml(chosen.tenor)} / ${chosen.months}x)</span>
          <span class="font-display text-lg font-bold text-neutral-950 tabular-nums">${escapeHtml(chosen.label)}</span>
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
          <div class="flex items-center justify-between py-2 border-b border-neutral-100 text-xs gap-4">
            <span class="text-neutral-500">${escapeHtml(k)}</span>
            <span class="font-medium text-neutral-950 text-right">${escapeHtml(v)}</span>
          </div>
        `
      )
      .join('');

    modalFeatures.innerHTML = car.features
      .map(
        (feat) => `
          <li class="flex items-start gap-2 text-xs text-neutral-700">
            <span class="mt-1.5 h-1.5 w-1.5 bg-red-700 shrink-0"></span>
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
            class="relative shrink-0 w-16 h-12 rounded-sm overflow-hidden bg-neutral-100 transition-opacity focus:outline-none"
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
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)} ${c.year}</option>`)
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
      simResultNote.textContent = `Paket resmi ${car.name} ${car.year} (${matchTenor.tenor}).${
        car.promo ? ' Termasuk ' + car.promo + '.' : ''
      }`;

      const msg = `Halo Pa Haryono (Garasi DR), saya ingin mengajukan kredit *${car.name} ${car.year}* dengan paket DP ${car.dpLabel}, angsuran ${matchTenor.label} (${matchTenor.tenor}). Mohon info persyaratannya.`;
      simWaLink.href = buildWhatsAppUrl(msg);
      return;
    }

    simCustomFields.classList.remove('hidden');
    const otr = Math.max(50000000, Number(simPriceInput.value) || 250000000);
    const dp = Math.min(otr * 0.8, Math.max(5000000, Number(simDpInput.value) || 20000000));
    const principal = Math.max(0, otr - dp);
    const monthly = (principal + principal * 0.085 * tenorYears) / (tenorYears * 12);

    simResultDp.textContent = formatRupiah(dp);
    simResultMonthly.textContent = `${formatRupiah(monthly)} / bln`;
    simResultNote.textContent = `Estimasi mandiri (bunga flat ~8,5%/th, tenor ${tenorYears} tahun). Hitungan final mengikuti leasing.`;

    const msg = `Halo Pa Haryono (Garasi DR), saya simulasi kredit di website:\n- Estimasi Harga: ${formatRupiah(
      otr
    )}\n- Rencana DP: ${formatRupiah(dp)}\n- Tenor: ${tenorYears} Tahun\nMohon bantu hitungan resminya.`;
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

  // --- General WA Links ---
  document.querySelectorAll('[data-wa-general]').forEach((el) => {
    el.href = buildWhatsAppUrl('Halo Pa Haryono (Garasi DR), saya ingin tanya stok unit mobil yang tersedia saat ini.');
  });

  renderHeroSlide();
  renderCatalog();
  renderCreditTable();
})();
