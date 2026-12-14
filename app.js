// =====================================================================
// ESTADO DE LA GUÍA (Idioma, Apartamento, Pantalla, Filtro, Checklist)
// =====================================================================
const APP_VERSION = 11;

const STATE = {
  lang: 'es',
  apt: null, // Obligatorio elegir tras desbloquear
  secrets: null, // Solo existe en memoria tras descifrar con la clave correcta
  screen: 'arrive',
  zoneFilter: 'all',
  arrivalStepsOpen: false,
  checklist: [false, false, false, false],
  chatHistory: [],
  chatSending: false
};

function refreshIcons() {
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
}

function t(key) {
  const pack = I18N[STATE.lang] || I18N.es;
  return pack[key] !== undefined ? pack[key] : I18N.es[key];
}

// Leer preferencias desde URL (?lang=cat&casa=agudes) o localStorage
function loadInitialState() {
  const params = new URLSearchParams(window.location.search);

  // Idioma
  const urlLang = (params.get('lang') || '').toLowerCase();
  const savedLang = safeGetStorage('cm_lang');
  const browserLang = (navigator.language || 'es').slice(0, 2).toLowerCase();
  const mappedBrowser = browserLang === 'ca' ? 'cat' : browserLang;

  if (I18N[urlLang]) {
    STATE.lang = urlLang;
  } else if (savedLang && I18N[savedLang]) {
    STATE.lang = savedLang;
  } else if (I18N[mappedBrowser]) {
    STATE.lang = mappedBrowser;
  }

  // Intentar desbloqueo automático si el huésped ya introdujo la clave válida en este móvil
  const savedKey = safeGetStorage('cm_vault_key_v1');
  if (savedKey) {
    const decrypted = VaultCrypto.decryptJSON(ENCRYPTED_VAULT, savedKey);
    if (decrypted) {
      STATE.secrets = decrypted;
    } else {
      try { localStorage.removeItem('cm_vault_key_v1'); } catch (e) {}
    }
  }

  // Apartamento: preguntar SIEMPRE al entrar (no guardar en localStorage)
  try {
    localStorage.removeItem('cm_apt');
    localStorage.removeItem('cm_apt_v2');
  } catch (e) {}
  const urlApt = (params.get('casa') || params.get('apt') || '').toLowerCase();
  STATE.apt = (urlApt === 'masia' || urlApt === 'agudes') ? urlApt : null;

  // Checklist
  const savedChecklist = safeGetStorage('cm_checklist');
  if (savedChecklist) {
    try {
      const parsed = JSON.parse(savedChecklist);
      if (Array.isArray(parsed) && parsed.length === 4) {
        STATE.checklist = parsed.map(Boolean);
      }
    } catch (e) {}
  }
}

function safeGetStorage(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function safeSetStorage(key, val) {
  try { localStorage.setItem(key, val); } catch (e) {}
}

// Actualizar QR dinámicamente solo en URL pública
function initDynamicQR() {
  try {
    const { protocol, hostname, href } = window.location;
    const isPublicWeb = (protocol === 'https:' || protocol === 'http:') &&
      hostname !== 'localhost' &&
      hostname !== '127.0.0.1';
    if (isPublicWeb) {
      document.getElementById('qrImage').src =
        'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(href);
    }
  } catch (e) {}
}

// =====================================================================
// ACCIONES PRINCIPALES
// =====================================================================
function setLanguage(lang) {
  if (!I18N[lang]) return;
  STATE.lang = lang;
  safeSetStorage('cm_lang', lang);
  document.documentElement.lang = lang === 'cat' ? 'ca' : lang;
  renderAll();
}

// =====================================================================
// DESBLOQUEO DEL BAÚL CIFRADO
// =====================================================================
function unlockGuide(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('unlockInput');
  const errEl = document.getElementById('txtLockError');
  if (!input) return;

  const candidate = input.value.trim();
  const decrypted = VaultCrypto.decryptJSON(ENCRYPTED_VAULT, candidate);

  if (decrypted) {
    STATE.secrets = decrypted;
    safeSetStorage('cm_vault_key_v1', candidate);
    if (errEl) errEl.classList.add('hidden');
    input.value = '';
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    if (errEl) {
      errEl.textContent = t('lockError');
      errEl.classList.remove('hidden');
    }
    input.focus();
    input.select();
  }
}

function togglePasswordVisibility() {
  const input = document.getElementById('unlockInput');
  const icon = document.getElementById('iconEyePass');
  if (!input) return;
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  if (icon) {
    icon.setAttribute('data-lucide', isPass ? 'eye-off' : 'eye');
    refreshIcons();
  }
}

function hydrateSecrets() {
  const s = STATE.secrets;
  if (!s) return;

  document.querySelectorAll('.secret-gate-code').forEach(el => { el.textContent = s.gateCode; });
  document.querySelectorAll('.secret-maps-house').forEach(el => { el.href = s.mapsHouse; });
  document.querySelectorAll('.secret-phone-link').forEach(el => { el.href = s.phoneHref; });
  document.querySelectorAll('.secret-trash-1').forEach(el => { el.href = s.trash1Maps; });
  document.querySelectorAll('.secret-trash-2').forEach(el => { el.href = s.trash2Maps; });

  const img1 = document.getElementById('imgStep1');
  const img2 = document.getElementById('imgStep2');
  if (img1 && s.step1Img) img1.src = s.step1Img;
  if (img2 && s.step2Img) img2.src = s.step2Img;
}

function openSecretPhoto(key) {
  if (!STATE.secrets || !STATE.secrets[key]) return;
  toggleImageModal(true, STATE.secrets[key]);
}

function setApartment(apt) {
  if (!APARTMENTS_PUBLIC[apt]) return;
  const wasGate = STATE.apt === null;
  if (STATE.apt !== apt) {
    STATE.chatHistory = [];
  }
  STATE.apt = apt;
  renderAll();
  if (wasGate) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function switchScreen(screenId) {
  STATE.screen = screenId;
  ['arrive', 'house', 'zone', 'checkout'].forEach(id => {
    const sec = document.getElementById('screen-' + id);
    const nav = document.getElementById('nav-' + id);
    if (sec) sec.classList.toggle('hidden', id !== screenId);
    if (nav) nav.classList.toggle('active', id === screenId);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  refreshIcons();
}

function setZoneFilter(catId) {
  STATE.zoneFilter = catId;
  renderZone();
  refreshIcons();
}

function toggleChecklistItem(idx) {
  const wasAllDone = STATE.checklist.every(Boolean);
  STATE.checklist[idx] = !STATE.checklist[idx];
  safeSetStorage('cm_checklist', JSON.stringify(STATE.checklist));
  renderCheckout();
  refreshIcons();
  if (!wasAllDone && STATE.checklist.every(Boolean)) {
    const banner = document.getElementById('checklistDoneBanner');
    if (banner) {
      banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

// =====================================================================
// RENDERIZADO COMPLETO DE LA INTERFAZ
// =====================================================================
function renderAll() {
  document.title = t('pageTitle');

  // Selector de idioma
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const active = btn.dataset.lang === STATE.lang;
    btn.className = active
      ? 'lang-btn px-2 py-1 rounded-full text-[11px] font-bold transition bg-white text-stone-900 shadow-sm'
      : 'lang-btn px-2 py-1 rounded-full text-[11px] font-bold transition text-white/80 hover:text-white';
  });

  // Textos de la pantalla de contraseña, bienvenida y cabecera
  setText('txtParkBadge', t('parkBadge'));
  setText('txtSubtitle', t('subtitle'));
  setText('txtLockTitle', t('lockTitle'));
  setText('txtLockBody', t('lockBody'));
  setText('txtLockBtn', t('lockBtn'));
  setText('txtBookPromoBadge', t('bookPromoBadge'));
  setText('txtBookPromoTitle', STATE.secrets ? t('bookPromoTitleUnlocked') : t('bookPromoTitle'));
  setText('txtBookPromoBody', t('bookPromoBody'));
  setText('txtBookPromoBtn', t('bookPromoBtn'));
  setText('txtBookBtnWa', t('bookBtnWa'));
  setText('txtBookBtnTel', t('bookBtnTel'));
  setText('txtBookBtnMail', t('bookBtnMail'));
  setText('txtFooterBookLink', t('footerBookLink'));

  const bookWa = document.getElementById('bookWaLink');
  if (bookWa) bookWa.href = 'https://wa.me/34698977563?text=' + encodeURIComponent(t('bookWaMsg'));
  const bookMail = document.getElementById('bookMailLink');
  if (bookMail) bookMail.href = 'mailto:info@casanovadelmonjo.com?subject=' + encodeURIComponent(t('bookMailSubject'));
  const unlockInput = document.getElementById('unlockInput');
  if (unlockInput) unlockInput.placeholder = t('lockPlaceholder');
  const lockErr = document.getElementById('txtLockError');
  if (lockErr && !lockErr.classList.contains('hidden')) lockErr.textContent = t('lockError');

  setText('txtWelcomeGateTitle', t('welcomeGateTitle'));
  setText('txtWelcomeGateBody', t('welcomeGateBody'));
  setText('txtAptMasiaGateDesc', t('aptMasiaGateDesc'));
  setText('txtAptAgudesGateDesc', t('aptAgudesGateDesc'));

  // Modales
  setText('txtQrDesc', t('qrDesc'));
  setText('txtQrClose', t('btnClose'));
  setText('txtImgClose', t('btnClose'));
  setText('txtZoomHint', t('zoomHint'));
  setText('txtChatFabLabel', t('chatFabLabel'));
  setText('txtChatTitle', t('chatTitle'));
  setText('txtChatSubtitle', t('chatSubtitle'));
  const chatIn = document.getElementById('chatInput');
  if (chatIn) chatIn.placeholder = t('chatPlaceholder');
  renderInstallModalTexts();
  renderChatUI();

  // 1) Bloqueo por contraseña cifrada
  const passGate = document.getElementById('passwordGate');
  const gate = document.getElementById('apartmentGate');
  const shell = document.getElementById('appShell');
  const navWrap = document.getElementById('bottomNavWrap');
  const waWrap = document.getElementById('floatingWhatsappWrap');

  if (!STATE.secrets) {
    if (passGate) passGate.classList.remove('hidden');
    if (gate) gate.classList.add('hidden');
    if (shell) shell.classList.add('hidden');
    if (navWrap) navWrap.classList.add('hidden');
    if (waWrap) waWrap.classList.add('hidden');
    refreshIcons();
    return;
  }

  if (passGate) passGate.classList.add('hidden');
  hydrateSecrets();

  // 2) Elección obligatoria de apartamento
  if (!STATE.apt) {
    if (gate) gate.classList.remove('hidden');
    if (shell) shell.classList.add('hidden');
    if (navWrap) navWrap.classList.add('hidden');
    if (waWrap) waWrap.classList.add('hidden');
    refreshIcons();
    return;
  }

  if (gate) gate.classList.add('hidden');
  if (shell) shell.classList.remove('hidden');
  if (navWrap) navWrap.classList.remove('hidden');
  if (waWrap) waWrap.classList.remove('hidden');

  // Selector de apartamento en la barra superior
  const btnMasia = document.getElementById('btnAptMasia');
  const btnAgudes = document.getElementById('btnAptAgudes');
  if (STATE.apt === 'masia') {
    btnMasia.className = 'apt-btn p-2.5 rounded-2xl border-2 border-amber-600 bg-amber-50/70 shadow-sm text-left transition active:scale-[0.98] flex items-center gap-2.5';
    btnAgudes.className = 'apt-btn p-2.5 rounded-2xl border-2 border-stone-200 bg-white hover:border-stone-300 text-left transition active:scale-[0.98] flex items-center gap-2.5 opacity-80';
  } else {
    btnAgudes.className = 'apt-btn p-2.5 rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 shadow-sm text-left transition active:scale-[0.98] flex items-center gap-2.5';
    btnMasia.className = 'apt-btn p-2.5 rounded-2xl border-2 border-stone-200 bg-white hover:border-stone-300 text-left transition active:scale-[0.98] flex items-center gap-2.5 opacity-80';
  }

  // Textos fijos de navegación y accesos rápidos
  setText('txtSelectApt', t('selectAptLabel'));
  setText('txtAptMasiaSub', t('aptMasiaSub'));
  setText('txtAptAgudesSub', t('aptAgudesSub'));
  setText('txtQuickMaps', t('quickMaps'));
  setText('txtQuickGate', t('quickGate'));
  setText('txtQuickCall', t('quickCall'));

  setText('txtNavArrive', t('navArrive'));
  setText('txtNavHouse', t('navHouse'));
  setText('txtNavZone', t('navZone'));
  setText('txtNavCheckout', t('navCheckout'));

  // Chips con nombre de apartamento
  const aptName = APARTMENTS_PUBLIC[STATE.apt].name;
  document.querySelectorAll('.apt-chip').forEach(el => { el.textContent = aptName; });
  document.querySelectorAll('.txt-zoom-photo').forEach(el => { el.textContent = t('zoomPhoto'); });

  // Enlaces de WhatsApp diferenciados por apartamento (consulta + confirmación de llegada)
  const waMsg = STATE.apt === 'masia' ? t('waMasia') : t('waAgudes');
  const waArrivalMsg = STATE.apt === 'masia' ? t('waArrivalMasia') : t('waArrivalAgudes');
  const waHref = `https://wa.me/${STATE.secrets.whatsappNumber}?text=${encodeURIComponent(waMsg)}`;
  const waArrivalHref = `https://wa.me/${STATE.secrets.whatsappNumber}?text=${encodeURIComponent(waArrivalMsg)}`;
  const waFull = document.getElementById('btnWhatsappFull');
  const waFab = document.getElementById('fabWhatsapp');
  const waArrival = document.getElementById('btnArrivalWhatsapp');
  if (waFull) waFull.href = waHref;
  if (waFab) waFab.href = waHref;
  if (waArrival) waArrival.href = waArrivalHref;

  renderArrive();
  renderHouse();
  renderZone();
  renderCheckout();
  refreshIcons();
}

function toggleArrivalSteps() {
  STATE.arrivalStepsOpen = !STATE.arrivalStepsOpen;
  updateArrivalStepsUI();
}

function updateArrivalStepsUI() {
  const body = document.getElementById('arrivalStepsBody');
  const icon = document.getElementById('iconArrivalSteps');
  const btn = document.getElementById('btnToggleSteps');
  if (body) body.classList.toggle('open', STATE.arrivalStepsOpen);
  if (icon) icon.style.transform = STATE.arrivalStepsOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  if (btn) btn.setAttribute('aria-expanded', STATE.arrivalStepsOpen ? 'true' : 'false');
  setText('txtStepsToggleHint', STATE.arrivalStepsOpen ? t('stepsToggleHide') : t('stepsToggleHint'));
}

function renderArrive() {
  setText('txtCheckinBadge', t('checkinBadge'));
  setText('txtCheckinSub', t('checkinSub'));
  setText('txtBtnOpenMaps', t('btnOpenMaps'));
  setText('txtC25Title', t('c25Title'));
  setHTML('txtC25Body', t('c25Body'));
  setText('txtStepsTitle', t('stepsTitle'));
  setText('txtStep1Title', t('step1Title'));
  setHTML('txtStep1Body', t('step1Body'));
  setText('txtStep2Title', t('step2Title'));
  setHTML('txtStep2Body', t('step2Body'));
  setText('txtGateCodeLabel', t('gateCodeLabel'));
  setHTML('txtGateCloseAlert', t('gateCloseAlert'));
  setText('txtStep3Title', t('step3Title'));
  setHTML('txtStep3Intro', t('step3Intro'));
  setHTML('txtStep3Masia', t('step3Masia'));
  setHTML('txtStep3Agudes', t('step3Agudes'));
  setText('tagSelectedMasia', t('selectedTag'));
  setText('tagSelectedAgudes', t('selectedTag'));
  setText('txtArrivalConfirmTitle', t('arrivalConfirmTitle'));
  setText('txtArrivalConfirmBody', t('arrivalConfirmBody'));
  setText('txtBtnArrivalConfirm', t('btnArrivalConfirm'));

  // Mostrar ambos desvíos siempre, resaltando el del apartamento seleccionado
  const cardMasia = document.getElementById('parkingCardMasia');
  const cardAgudes = document.getElementById('parkingCardAgudes');
  const tagMasia = document.getElementById('tagSelectedMasia');
  const tagAgudes = document.getElementById('tagSelectedAgudes');

  if (STATE.apt === 'masia') {
    if (cardMasia) cardMasia.className = 'p-3 rounded-xl border-2 border-amber-500 bg-amber-50/75 shadow-sm transition flex items-start gap-2.5';
    if (cardAgudes) cardAgudes.className = 'p-3 rounded-xl border border-stone-200 bg-stone-50/60 transition flex items-start gap-2.5';
    if (tagMasia) tagMasia.classList.remove('hidden');
    if (tagAgudes) tagAgudes.classList.add('hidden');
  } else {
    if (cardAgudes) cardAgudes.className = 'p-3 rounded-xl border-2 border-emerald-600 bg-emerald-50/75 shadow-sm transition flex items-start gap-2.5';
    if (cardMasia) cardMasia.className = 'p-3 rounded-xl border border-stone-200 bg-stone-50/60 transition flex items-start gap-2.5';
    if (tagAgudes) tagAgudes.classList.remove('hidden');
    if (tagMasia) tagMasia.classList.add('hidden');
  }

  updateArrivalStepsUI();
}

function renderHouse() {
  const aptInfo = APARTMENTS_PUBLIC[STATE.apt];
  const wifiInfo = (STATE.secrets && STATE.secrets.wifi && STATE.secrets.wifi[STATE.apt]) || { ssid: '', pass: '' };

  // Wi-Fi
  setText('txtWifiTitle', t('wifiTitle'));
  setText('txtCopyWifi', t('wifiCopy'));
  const wifiBox = document.getElementById('wifiDetailsBox');
  const btnCopy = document.getElementById('btnCopyWifi');

  if (wifiInfo.pass) {
    wifiBox.innerHTML = `
      <span class="block font-bold text-stone-900 text-sm">${wifiInfo.ssid}</span>
      <span class="font-mono text-xs text-stone-700">${t('wifiPassword')}: <strong>${wifiInfo.pass}</strong></span>
    `;
    btnCopy.classList.remove('hidden');
  } else {
    wifiBox.innerHTML = `<span class="text-xs text-stone-500">${t('wifiPending')}</span>`;
    btnCopy.classList.add('hidden');
  }

  // Cafetera
  const coffeeImg = document.getElementById('coffeeImage');
  if (coffeeImg) {
    coffeeImg.src = aptInfo.coffeeImg;
    coffeeImg.alt = STATE.apt === 'masia' ? t('coffeeTitleMasia') : t('coffeeTitleAgudes');
  }
  if (STATE.apt === 'masia') {
    setText('txtCoffeeTitle', t('coffeeTitleMasia'));
    setHTML('txtCoffeeBody', t('coffeeMasiaBody'));
  } else {
    setText('txtCoffeeTitle', t('coffeeTitleAgudes'));
    setHTML('txtCoffeeBody', t('coffeeAgudesBody'));
  }

  // Calefacción y Fuego
  const heatBox = document.getElementById('heatContentBox');
  if (STATE.apt === 'masia') {
    setText('txtHeatTitle', t('heatTitleMasia'));
    heatBox.innerHTML = t('heatMasiaItems')
      .map(item => `<p class="flex items-start gap-2"><span class="text-amber-600 font-bold">•</span><span>${item}</span></p>`)
      .join('');
  } else {
    setText('txtHeatTitle', t('heatTitleAgudes'));
    const stepsHtml = t('heatAgudesSteps')
      .map(step => `<div class="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80">${step}</div>`)
      .join('');
    heatBox.innerHTML = `<p>${t('heatAgudesIntro')}</p><div class="space-y-1.5 pt-1">${stepsHtml}</div>`;
  }

  // Barbacoa
  if (STATE.apt === 'masia') {
    setText('txtBbqTitle', t('bbqTitleMasia'));
    setHTML('txtBbqBody', t('bbqMasiaBody'));
  } else {
    setText('txtBbqTitle', t('bbqTitleAgudes'));
    setHTML('txtBbqBody', t('bbqAgudesBody'));
  }

  // Piscina
  setText('txtPoolTitle', t('poolTitle'));
  setText('txtPoolDates', t('poolDates'));
  setHTML('txtPoolBody', t('poolBody'));

  // Normas y animales
  setText('txtRulesTitle', t('rulesTitle'));
  const rulesBox = document.getElementById('rulesListBox');
  if (rulesBox) {
    rulesBox.innerHTML = t('rulesItems')
      .map(item => `<li class="flex items-start gap-2"><span class="text-indigo-600 font-bold">•</span><span>${item}</span></li>`)
      .join('');
  }

  // Basuras
  setText('txtTrashTitle', t('trashTitle'));
  setText('txtTrashBody', t('trashBody'));
  setText('txtTrash1Badge', t('trashPoint1Badge'));
  setText('txtTrash1', t('trashPoint1'));
  setText('txtTrash2', t('trashPoint2'));

  // Emergencias 112 en La Casa
  setText('txtHouseEmergencyTitle', t('btnEmergency'));
  setText('txtHouseEmergencyLabel', t('emergencyCodeLabel'));
  setText('txtHouseEmergencyHelp', t('emergencyCodeHelp'));
}

function renderZone() {
  setText('txtZoneTitle', t('zoneTitle'));
  setText('txtZoneSub', t('zoneSub'));

  const labels = t('catLabels');
  const chipsBox = document.getElementById('zoneChips');
  chipsBox.innerHTML = ZONE_CATEGORIES.map(cat => {
    const active = STATE.zoneFilter === cat.id;
    const isHealth = cat.id === 'salud';
    let cls = active
      ? (isHealth
          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
          : 'bg-emerald-800 text-white border-emerald-800 shadow-sm')
      : (isHealth
          ? 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
          : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100');
    return `
      <button type="button" onclick="setZoneFilter('${cat.id}')" class="py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition active:scale-95 text-center ${cls}">
        <i data-lucide="${cat.icon}" class="w-3.5 h-3.5 shrink-0"></i>
        <span class="truncate">${labels[cat.id]}</span>
      </button>
    `;
  }).join('');

  const listBox = document.getElementById('zoneList');
  const filtered = STATE.zoneFilter === 'all'
    ? PLACES
    : PLACES.filter(p => p.categoria === STATE.zoneFilter);

  listBox.innerHTML = filtered.map(place => {
    const lang = STATE.lang;
    const name = place.nombre[lang] || place.nombre.es;
    const time = place.tiempo[lang] || place.tiempo.es;
    const town = place.pueblo[lang] || place.pueblo.es;
    const desc = place.descripcion[lang] || place.descripcion.es;
    const badge = place.badge ? (place.badge[lang] || place.badge.es) : '';

    const style = getPlaceStyle(place.tipo);
    const isEmergency = place.tipo === 'emergencia';

    const actionButtons = [];
    if (place.phone) {
      actionButtons.push(`
        <a href="tel:${place.phone}" class="px-3 py-2 rounded-xl ${isEmergency ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-stone-100 hover:bg-stone-200 text-stone-900 border border-stone-200'} font-bold text-xs flex items-center gap-1.5 active:scale-95 transition shrink-0">
          <i data-lucide="phone-call" class="w-3.5 h-3.5"></i>
          <span>${isEmergency ? '112' : t('btnCallShort')}</span>
        </a>
      `);
    }
    if (place.maps) {
      actionButtons.push(`
        <a href="${place.maps}" target="_blank" rel="noopener noreferrer" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-700 hover:text-white text-emerald-900 border border-emerald-200 font-bold text-xs flex items-center gap-1.5 active:scale-95 transition shrink-0">
          <i data-lucide="navigation" class="w-3.5 h-3.5"></i>
          <span>${t('btnMapsShort')}</span>
        </a>
      `);
    }

    const emergencyCodeHtml = place.emergencyCode ? `
      <div class="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-300 space-y-1">
        <p class="text-[10px] font-extrabold uppercase tracking-wider text-stone-600">${t('emergencyCodeLabel')}</p>
        <div class="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-amber-200">
          <span class="font-mono font-extrabold text-lg tracking-wider text-[#132c22]">${place.emergencyCode}</span>
          <span class="text-[10px] font-bold text-stone-500">Casanova del Monjo</span>
        </div>
      </div>
    ` : '';

    return `
      <article class="p-4 rounded-2xl border shadow-sm space-y-2 ${isEmergency ? 'bg-rose-50/80 border-rose-200' : 'bg-white border-stone-200'}">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${style.color}">
                <i data-lucide="${style.icon}" class="w-3 h-3"></i> ${time}
              </span>
              ${badge ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900">${badge}</span>` : ''}
            </div>
            <h3 class="font-bold text-stone-900 text-sm mt-1.5 leading-snug">${name}</h3>
            <p class="text-[11px] text-stone-500 font-medium">${town}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">${actionButtons.join('')}</div>
        </div>
        <p class="text-xs text-stone-600 leading-relaxed">${desc}</p>
        ${emergencyCodeHtml}
      </article>
    `;
  }).join('');
}

function getPlaceStyle(tipo) {
  switch (tipo) {
    case 'emergencia': return { icon: 'siren', color: 'bg-rose-100 text-rose-800' };
    case 'cap': return { icon: 'hospital', color: 'bg-rose-100 text-rose-800' };
    case 'farmacia': return { icon: 'cross', color: 'bg-red-100 text-red-800' };
    case 'restaurante': return { icon: 'utensils', color: 'bg-orange-100 text-orange-800' };
    case 'supermercado': return { icon: 'shopping-cart', color: 'bg-amber-100 text-amber-900' };
    case 'panaderia': return { icon: 'croissant', color: 'bg-yellow-100 text-yellow-900' };
    case 'bazar': return { icon: 'store', color: 'bg-purple-100 text-purple-900' };
    case 'gasolinera': return { icon: 'fuel', color: 'bg-slate-200 text-slate-800' };
    case 'hipica': return { icon: 'sparkles', color: 'bg-emerald-100 text-emerald-900' };
    case 'gorg': return { icon: 'droplets', color: 'bg-cyan-100 text-cyan-800' };
    case 'playa': return { icon: 'waves', color: 'bg-sky-100 text-sky-800' };
    default: return { icon: 'footprints', color: 'bg-emerald-100 text-emerald-800' };
  }
}

function renderCheckout() {
  setText('txtCheckoutTitle', t('checkoutTitle'));
  setText('txtCheckoutBadge', t('checkoutBadge'));
  setText('txtCheckoutSub', t('checkoutSub'));
  setText('txtChecklistDoneTitle', t('checklistDoneTitle'));
  setText('txtChecklistDone', t('checklistDoneMsg'));
  setText('txtHelpTitle', t('helpTitle'));
  setText('txtHelpSub', `${t('helpSub')} · ${STATE.secrets.phoneDisplay}`);
  setText('txtBtnWhatsapp', t('btnWhatsapp'));
  setText('txtBtnCallHost', t('btnCallHost'));
  setText('txtBtnEmergency', t('btnEmergency'));
  setText('txtEmergencyCodeHelp', t('emergencyCodeHelp'));

  const trashLabelEl = document.getElementById('txtTrashCheckoutLabel');
  if (trashLabelEl) {
    trashLabelEl.innerHTML = `<i data-lucide="trash-2" class="w-3.5 h-3.5 text-emerald-700"></i><span>${t('trashCheckoutLabel')}</span>`;
  }
  document.querySelectorAll('.txt-trash-1-inline').forEach(el => { el.textContent = `${t('trashShortPrefix')} · ${t('trashPoint1')}`; });
  document.querySelectorAll('.txt-trash-1-badge-inline').forEach(el => { el.textContent = t('trashPoint1Badge'); });
  document.querySelectorAll('.txt-trash-2-inline').forEach(el => { el.textContent = `${t('trashShortPrefix')} · ${t('trashPoint2')}`; });

  const items = t('checklist');
  const box = document.getElementById('checklistBox');
  box.innerHTML = items.map((label, idx) => {
    const done = STATE.checklist[idx];
    return `
      <button type="button" onclick="toggleChecklistItem(${idx})" class="check-item ${done ? 'checked' : ''} w-full p-3 rounded-xl border border-stone-200 bg-stone-50/70 hover:bg-stone-100/80 flex items-center gap-3 text-left transition active:scale-[0.99]">
        <span class="check-box w-5 h-5 rounded-md border-2 border-stone-300 bg-white flex items-center justify-center shrink-0">
          ${done ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
        </span>
        <span class="check-label text-xs font-semibold text-stone-800">${label}</span>
      </button>
    `;
  }).join('');

  const completed = STATE.checklist.filter(Boolean).length;
  const total = items.length;
  setText('checklistCounter', `${completed}/${total}`);
  const bar = document.getElementById('checklistBar');
  if (bar) bar.style.width = `${(completed / total) * 100}%`;

  const doneBanner = document.getElementById('checklistDoneBanner');
  if (doneBanner) doneBanner.classList.toggle('hidden', completed !== total);
}

// =====================================================================
// UTILIDADES: COPIAR, TOAST, MODALES Y ZOOM DE IMAGEN
// =====================================================================
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
function setHTML(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('toast-hidden');
  toast.classList.add('toast-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('toast-visible');
    toast.classList.add('toast-hidden');
  }, 1800);
}

function copyText(value) {
  const onDone = () => showToast(`${t('wifiCopied')} (${value})`);
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(value).then(onDone).catch(() => fallbackCopy(value, onDone));
  } else {
    fallbackCopy(value, onDone);
  }
}

function copyWifi() {
  const wifiInfo = STATE.secrets && STATE.secrets.wifi && STATE.secrets.wifi[STATE.apt];
  if (!wifiInfo || !wifiInfo.pass) return;
  copyText(wifiInfo.pass);
}

function fallbackCopy(text, onSuccess) {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (ok) onSuccess();
    else window.prompt(t('wifiPassword') + ':', text);
  } catch (e) {
    window.prompt(t('wifiPassword') + ':', text);
  }
}

function toggleQRModal(show) {
  const modal = document.getElementById('qrModal');
  if (!modal) return;
  modal.classList.toggle('hidden', !show);
  document.body.style.overflow = show ? 'hidden' : '';
  if (show) refreshIcons();
}

function openCurrentCoffeeModal() {
  const img = APARTMENTS_PUBLIC[STATE.apt].coffeeImg;
  toggleImageModal(true, img);
}

// Visor de imagen con Pinch-to-Zoom y doble toque/clic
let imgScale = 1;
let imgTranslateX = 0;
let imgTranslateY = 0;
let initialPinchDistance = 0;
let initialScale = 1;
let isDraggingImg = false;
let startDragX = 0;
let startDragY = 0;
let lastTapTime = 0;

function updateImageTransform(smooth = false) {
  const img = document.getElementById('modalImageSrc');
  if (!img) return;
  img.style.transition = smooth ? 'transform 0.2s ease-out' : 'none';
  img.style.transform = `translate(${imgTranslateX}px, ${imgTranslateY}px) scale(${imgScale})`;
}

function resetImageZoom(smooth = false) {
  imgScale = 1;
  imgTranslateX = 0;
  imgTranslateY = 0;
  updateImageTransform(smooth);
}

(function initPinchZoom() {
  const container = document.getElementById('imageZoomContainer');
  if (!container) return;

  const getDistance = (touches) => Math.hypot(
    touches[0].clientX - touches[1].clientX,
    touches[0].clientY - touches[1].clientY
  );

  container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      isDraggingImg = false;
      initialPinchDistance = getDistance(e.touches);
      initialScale = imgScale;
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapTime < 280) {
        if (imgScale > 1) resetImageZoom(true);
        else { imgScale = 2.4; imgTranslateX = 0; imgTranslateY = 0; updateImageTransform(true); }
        lastTapTime = 0;
        return;
      }
      lastTapTime = now;
      if (imgScale > 1) {
        isDraggingImg = true;
        startDragX = e.touches[0].clientX - imgTranslateX;
        startDragY = e.touches[0].clientY - imgTranslateY;
      }
    }
  }, { passive: false });

  container.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (e.touches.length === 2 && initialPinchDistance > 0) {
      const nextScale = initialScale * (getDistance(e.touches) / initialPinchDistance);
      imgScale = Math.min(Math.max(1, nextScale), 5);
      if (imgScale === 1) { imgTranslateX = 0; imgTranslateY = 0; }
      updateImageTransform(false);
    } else if (e.touches.length === 1 && isDraggingImg && imgScale > 1) {
      imgTranslateX = e.touches[0].clientX - startDragX;
      imgTranslateY = e.touches[0].clientY - startDragY;
      updateImageTransform(false);
    }
  }, { passive: false });

  container.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) initialPinchDistance = 0;
    if (e.touches.length === 0) {
      isDraggingImg = false;
      if (imgScale <= 1.05) resetImageZoom(true);
    }
  });

  container.addEventListener('dblclick', () => {
    if (imgScale > 1) resetImageZoom(true);
    else { imgScale = 2.2; imgTranslateX = 0; imgTranslateY = 0; updateImageTransform(true); }
  });

  container.addEventListener('click', (e) => {
    if (e.target === container && imgScale === 1) toggleImageModal(false);
  });
})();

function toggleImageModal(show, src = '') {
  const modal = document.getElementById('imageModal');
  if (!modal) return;
  if (show) {
    document.getElementById('modalImageSrc').src = src;
    resetImageZoom(false);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    refreshIcons();
  } else {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    resetImageZoom(false);
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    toggleImageModal(false);
    toggleQRModal(false);
    closeChatModal();
    dismissInstallModal(false);
  }
});

// =====================================================================
// CHAT ASISTENTE GEMINI (POST /api/chat en Cloudflare Worker)
// =====================================================================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatChatText(str) {
  return escapeHtml(str)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

function openChatModal() {
  if (!STATE.secrets || !STATE.apt) return;
  const modal = document.getElementById('chatModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  renderChatUI();
  refreshIcons();
  const input = document.getElementById('chatInput');
  if (input) setTimeout(() => input.focus(), 120);
}

function closeChatModal() {
  const modal = document.getElementById('chatModal');
  if (!modal) return;
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

function renderChatUI() {
  const box = document.getElementById('chatMessages');
  const quickRow = document.getElementById('chatQuickRow');
  if (!box || !STATE.apt) return;

  const aptName = APARTMENTS_PUBLIC[STATE.apt].name;
  const welcomeText = t('chatWelcome').replace('{apt}', aptName);

  const bubbles = [
    `<div class="flex justify-start">
      <div class="max-w-[88%] px-3.5 py-2.5 rounded-2xl rounded-tl-md bg-white border border-stone-200 text-xs text-stone-800 leading-relaxed shadow-sm">
        ${formatChatText(welcomeText)}
      </div>
    </div>`
  ];

  STATE.chatHistory.forEach((msg) => {
    if (msg.role === 'user') {
      bubbles.push(
        `<div class="flex justify-end">
          <div class="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-tr-md bg-[#1b3d2f] text-white text-xs leading-relaxed shadow-sm">
            ${formatChatText(msg.text)}
          </div>
        </div>`
      );
    } else {
      bubbles.push(
        `<div class="flex justify-start">
          <div class="max-w-[88%] px-3.5 py-2.5 rounded-2xl rounded-tl-md bg-white border border-stone-200 text-xs text-stone-800 leading-relaxed shadow-sm">
            ${formatChatText(msg.text)}
          </div>
        </div>`
      );
    }
  });

  if (STATE.chatSending) {
    bubbles.push(
      `<div class="flex justify-start">
        <div class="px-3.5 py-2.5 rounded-2xl rounded-tl-md bg-white border border-stone-200 text-xs text-stone-500 shadow-sm flex items-center gap-2">
          <span class="chat-dots"><span></span><span></span><span></span></span>
          <span>${escapeHtml(t('chatThinking'))}</span>
        </div>
      </div>`
    );
  }

  box.innerHTML = bubbles.join('');
  box.scrollTop = box.scrollHeight;

  if (quickRow) {
    const quicks = t('chatQuick') || [];
    quickRow.innerHTML = quicks.map((q) => `
      <button type="button" onclick="sendChatPreset(${JSON.stringify(q).replace(/"/g, '&quot;')})" class="px-3 py-1.5 rounded-full bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-400 text-[11px] font-semibold text-stone-700 shrink-0 transition active:scale-95">
        ${escapeHtml(q)}
      </button>
    `).join('');
  }

  const sendBtn = document.getElementById('btnChatSend');
  if (sendBtn) sendBtn.disabled = STATE.chatSending;
}

function sendChatPreset(question) {
  if (STATE.chatSending) return;
  const input = document.getElementById('chatInput');
  if (input) input.value = question;
  sendChatMessage(null, question);
}

async function sendChatMessage(e, presetText = '') {
  if (e) e.preventDefault();
  if (STATE.chatSending || !STATE.secrets || !STATE.apt) return;

  const input = document.getElementById('chatInput');
  const message = (presetText || (input ? input.value : '')).trim();
  if (!message) return;

  if (input) input.value = '';
  const priorHistory = STATE.chatHistory.slice(-6);
  STATE.chatHistory.push({ role: 'user', text: message });
  STATE.chatSending = true;
  renderChatUI();

  const wifiInfo = (STATE.secrets.wifi && STATE.secrets.wifi[STATE.apt]) || { ssid: '', pass: '' };

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: priorHistory,
        lang: STATE.lang,
        apt: STATE.apt,
        context: {
          gateCode: STATE.secrets.gateCode,
          phoneDisplay: STATE.secrets.phoneDisplay,
          wifiSsid: wifiInfo.ssid,
          wifiPass: wifiInfo.pass
        }
      })
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && data.reply) {
      STATE.chatHistory.push({ role: 'model', text: data.reply });
    } else if (res.status === 503 && data.error === 'not_configured') {
      STATE.chatHistory.push({ role: 'model', text: t('chatErrorConfig') });
    } else {
      STATE.chatHistory.push({ role: 'model', text: t('chatErrorOffline') });
    }
  } catch (err) {
    STATE.chatHistory.push({ role: 'model', text: t('chatErrorOffline') });
  } finally {
    STATE.chatSending = false;
    renderChatUI();
  }
}

// =====================================================================
// INSTALACIÓN PWA (PROMPT AUTOMÁTICO A LOS 30 SEGUNDOS)
// =====================================================================
let deferredInstallPrompt = null;

function isAppInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
}

function isIOSDevice() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function renderInstallModalTexts() {
  setText('txtInstallTitle', t('installTitle'));
  setText('txtInstallBody', t('installBody'));
  setText('txtInstallBtn', t('installBtn'));
  setText('btnInstallLater', t('installLater'));
  setText('txtInstallGateBtn', t('installGateBtn'));
  setText('txtInstallGateSub', t('installGateSub'));
  setText('txtInstallAlreadyBadge', t('installAlreadyBadge'));

  const btnGate = document.getElementById('btnGateInstall');
  const badgeGate = document.getElementById('badgeGateInstalled');
  const installed = isAppInstalled();
  if (btnGate) btnGate.classList.toggle('hidden', installed);
  if (badgeGate) badgeGate.classList.toggle('hidden', !installed);

  const hintBox = document.getElementById('installHintBox');
  const btnNow = document.getElementById('btnInstallNow');
  if (!hintBox || !btnNow) return;

  if (deferredInstallPrompt) {
    hintBox.classList.add('hidden');
    btnNow.classList.remove('hidden');
  } else if (isIOSDevice()) {
    hintBox.innerHTML = t('installIosSteps');
    hintBox.classList.remove('hidden');
    btnNow.classList.add('hidden');
  } else {
    hintBox.innerHTML = t('installManualHint');
    hintBox.classList.remove('hidden');
    btnNow.classList.add('hidden');
  }
}

function openInstallModalManual() {
  if (deferredInstallPrompt) {
    triggerInstallApp();
    return;
  }
  renderInstallModalTexts();
  const modal = document.getElementById('installModal');
  if (modal) {
    modal.classList.remove('hidden');
    refreshIcons();
  }
}

function showInstallModal() {
  if (isAppInstalled()) return;
  try {
    if (sessionStorage.getItem('cm_install_dismissed_session') === '1') return;
  } catch (e) {}

  // Si hay otro modal abierto justo al segundo 30, esperar 5 s para no molestar
  const qrOpen = !document.getElementById('qrModal')?.classList.contains('hidden');
  const imgOpen = !document.getElementById('imageModal')?.classList.contains('hidden');
  if (qrOpen || imgOpen) {
    setTimeout(showInstallModal, 5000);
    return;
  }

  renderInstallModalTexts();
  const modal = document.getElementById('installModal');
  if (modal) {
    modal.classList.remove('hidden');
    refreshIcons();
  }
}

function dismissInstallModal(remember = true) {
  const modal = document.getElementById('installModal');
  if (modal) modal.classList.add('hidden');
  if (remember) {
    try { sessionStorage.setItem('cm_install_dismissed_session', '1'); } catch (e) {}
  }
}

async function triggerInstallApp() {
  if (!deferredInstallPrompt) {
    renderInstallModalTexts();
    return;
  }
  try {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (choice && choice.outcome === 'accepted') {
      dismissInstallModal(true);
      showToast(t('installDone'));
    } else {
      dismissInstallModal(true);
    }
  } catch (e) {
    dismissInstallModal(true);
  }
}

let lastUpdateCheck = 0;

async function checkForAppUpdate(swReg = null) {
  if (!window.location.protocol.startsWith('http')) return;
  const now = Date.now();
  if (now - lastUpdateCheck < 25000) return;
  lastUpdateCheck = now;

  try {
    const res = await fetch('./version.json?t=' + now, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const remoteVer = Number(data && data.version);
    if (!remoteVer || remoteVer <= APP_VERSION) return;

    // Evitar bucles si el navegador aún no ha descargado el nuevo app.js
    try {
      if (sessionStorage.getItem('cm_reloaded_for_v') === String(remoteVer)) return;
      sessionStorage.setItem('cm_reloaded_for_v', String(remoteVer));
    } catch (e) {}

    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if (swReg) {
      await swReg.update().catch(() => {});
    }
    window.location.reload();
  } catch (e) {
    // Sin cobertura en el Montseny: seguir funcionando offline sin errores
  }
}

function initPWA() {
  // Limpiar flags antiguos persistentes para que si alguien desinstala la app vuelva a preguntarle
  try {
    localStorage.removeItem('cm_app_installed_v1');
    localStorage.removeItem('cm_install_dismissed_v1');
  } catch (e) {}

  let swRegistration = null;
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    let refreshedBySw = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshedBySw) return;
      refreshedBySw = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      swRegistration = reg;
      reg.update().catch(() => {});
      checkForAppUpdate(reg);
    }).catch(() => {});
  } else {
    checkForAppUpdate(null);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (swRegistration) swRegistration.update().catch(() => {});
      checkForAppUpdate(swRegistration);
    }
  });

  // Si el móvil recupera la página desde memoria (bfcache), volver a preguntar el apartamento
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      const params = new URLSearchParams(window.location.search);
      const urlApt = (params.get('casa') || params.get('apt') || '').toLowerCase();
      if (urlApt !== 'masia' && urlApt !== 'agudes') {
        STATE.apt = null;
        renderAll();
      }
    }
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    renderInstallModalTexts();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    dismissInstallModal(true);
    showToast(t('installDone'));
  });

  // Preguntar a los 30 segundos siempre que esté en el navegador (no dentro de la app instalada)
  if (!isAppInstalled()) {
    setTimeout(showInstallModal, 30000);
  }
}

// =====================================================================
// PANTALLA DE CARGA (OCA VOLANDO · MÍNIMO MEDIO ALETEO)
// =====================================================================
function hideSplashWhenReady() {
  const splash = document.getElementById('splashScreen');
  if (!splash) return;
  const MIN_HALF_FLAP_MS = 520; // Medio aleteo suave incluso si carga al instante
  const elapsed = Date.now() - (window.__splashStart || Date.now());
  const remaining = Math.max(0, MIN_HALF_FLAP_MS - elapsed);

  setTimeout(() => {
    splash.classList.add('splash-hide');
    setTimeout(() => {
      splash.remove();
    }, 380);
  }, remaining);
}

// =====================================================================
// ARRANQUE INICIAL
// =====================================================================
loadInitialState();
initDynamicQR();
renderAll();
initPWA();

if (document.readyState === 'complete') {
  hideSplashWhenReady();
} else {
  window.addEventListener('load', hideSplashWhenReady, { once: true });
  setTimeout(hideSplashWhenReady, 1800); // Respaldo si algún recurso externo tarda
}
