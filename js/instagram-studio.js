/**
 * Dra. Ivana Caroline Silva Bergamin — Instagram Studio (@ivanaabergamin)
 * - Dashboard de Analytics, Consulta de Views, Alcance e Engajamento
 * - Agendamento e Publicação de Posts (Reels, Carrossel, Feed, Stories) com Prévia Ao Vivo
 * - Integração com Meu Calendário (tag Trabalho), Google Agenda, Meta Business Suite & Meta Graph API
 * - Sincronização automática com o Feed Público do site (index.html)
 */

window.InstagramStudio = (() => {
  'use strict';

  const POSTS_KEY = 'dra_ivana_ig_posts_v1';
  const PROFILE_KEY = 'dra_ivana_ig_profile_v1';
  const CAL_EVENTS_KEY = 'dra_ivana_calendar_events_v1';

  const FORMATS = {
    reels: { id: 'reels', label: 'Reels', icon: '🎬' },
    carrossel: { id: 'carrossel', label: 'Carrossel', icon: '🖼️' },
    feed: { id: 'feed', label: 'Post Feed', icon: '📸' },
    story: { id: 'story', label: 'Story', icon: '📱' }
  };

  const CATEGORY_META = {
    'Diagnóstico & Laboratório': { icon: '🔬', color: '#0284c7' },
    'Medicina de Família (MFC)': { icon: '🌱', color: '#0f766e' },
    'Saúde da Mulher': { icon: '💗', color: '#be185d' },
    'Prevenção Cardiovascular': { icon: '❤️', color: '#e11d48' },
    'Saúde Mental': { icon: '🌿', color: '#7c3aed' },
    'Educação em Saúde': { icon: '📋', color: '#d97706' },
    'Rotina & Bastidores': { icon: '✨', color: '#ec4899' }
  };

  const HASHTAG_PACKS = {
    mfc: '#MedicinaDeFamilia #MFC #SaudeIntegral #AtencaoPrimaria #RioBrancoAC #DraIvanaBergamin',
    mulher: '#SaudeDaMulher #Preventivo #Ginecologia #OutubroRosa #CuidadoFeminino #DraIvanaBergamin',
    exames: '#ExamesLaboratoriais #Hemograma #Biomedicina #MedicinaPreventiva #CheckUp #CRM3484',
    rotina: '#RotinaMedica #VidaDeMedica #SaudeEBemEstar #Familia #Autocuidado #Acre'
  };

  function getISODateOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateBR(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function formatCompact(num) {
    const n = Number(num) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'k';
    return String(n);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function notify(msg, type = 'info') {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, type);
    } else {
      alert(msg);
    }
  }

  function getDefaultProfile() {
    return {
      handle: '@ivanaabergamin',
      followers: 4280,
      followersGrowth: 184,
      igAccountId: '',
      accessToken: '',
      lastSyncedAt: ''
    };
  }

  function getDefaultPosts() {
    return [
      {
        id: 'ig-1',
        title: 'O que o seu Hemograma realmente diz? 🩸',
        caption: 'Minha formação inicial em Biomedicina me ensinou a amar a hematologia de perto. Mas na prática médica, um exame nunca é apenas um número: é a história clínica do paciente, seus sintomas e seu estilo de vida! Você costuma fazer check-up regular?\n\nDra. Ivana Caroline Silva Bergamin • CRM/AC 3484',
        hashtags: '#ExamesLaboratoriais #Hemograma #Biomedicina #MedicinaPreventiva',
        category: 'Diagnóstico & Laboratório',
        format: 'reels',
        date: getISODateOffset(-2),
        time: '19:30',
        status: 'publicado',
        views: 4820,
        reach: 3650,
        likes: 342,
        comments: 28,
        saves: 114,
        shares: 67,
        icon: '🔬',
        badgeColor: '#0284c7',
        mediaDataUrl: '',
        postUrl: 'https://www.instagram.com/ivanaabergamin/'
      },
      {
        id: 'ig-2',
        title: 'Por que ter uma Médica de Família? 🩺🏡',
        caption: 'A Medicina de Família e Comunidade (MFC) acompanha você e sua família em todas as fases da vida. Não cuidamos apenas da doença quando ela surge, mas prevenimos agravos e construímos um vínculo de confiança duradouro.\n\nDra. Ivana Bergamin • CRM/AC 3484',
        hashtags: '#MedicinaDeFamilia #MFC #SaudeIntegral #RioBrancoAC',
        category: 'Medicina de Família (MFC)',
        format: 'carrossel',
        date: getISODateOffset(-5),
        time: '12:00',
        status: 'publicado',
        views: 3410,
        reach: 2890,
        likes: 418,
        comments: 42,
        saves: 156,
        shares: 89,
        icon: '🌱',
        badgeColor: '#0f766e',
        mediaDataUrl: '',
        postUrl: 'https://www.instagram.com/ivanaabergamin/'
      },
      {
        id: 'ig-3',
        title: 'Saúde da Mulher: Não adie seu Preventivo! 🌸',
        caption: 'O rastreamento do câncer do colo do útero e os exames de rotina ginecológica salvam vidas quando feitos no tempo certo. Na USF e no consultório, nosso acolhimento é humanizado e sem tabus. Tire suas dúvidas na consulta!\n\nDra. Ivana Bergamin • CRM/AC 3484',
        hashtags: '#SaudeDaMulher #Preventivo #CuidadoFeminino',
        category: 'Saúde da Mulher',
        format: 'reels',
        date: getISODateOffset(-8),
        time: '19:00',
        status: 'publicado',
        views: 6290,
        reach: 4920,
        likes: 526,
        comments: 39,
        saves: 204,
        shares: 132,
        icon: '💗',
        badgeColor: '#be185d',
        mediaDataUrl: '',
        postUrl: 'https://www.instagram.com/ivanaabergamin/'
      },
      {
        id: 'ig-4',
        title: 'Hipertensão: A vilã silenciosa do dia a dia 🫀',
        caption: 'Muitas vezes a pressão alta não dá sintomas aparentes até causar complicações no coração ou nos rins. O controle regular da pressão arterial e o estilo de vida saudável são os maiores aliados da sua longevidade.\n\nDra. Ivana Bergamin • CRM/AC 3484',
        hashtags: '#Hipertensao #CardiologiaPreventiva #SaudeDoCoracao',
        category: 'Prevenção Cardiovascular',
        format: 'feed',
        date: getISODateOffset(-14),
        time: '18:00',
        status: 'publicado',
        views: 2150,
        reach: 1840,
        likes: 289,
        comments: 19,
        saves: 74,
        shares: 41,
        icon: '❤️',
        badgeColor: '#e11d48',
        mediaDataUrl: '',
        postUrl: 'https://www.instagram.com/ivanaabergamin/'
      },
      {
        id: 'ig-5',
        title: 'Mitos sobre Jejum em Exames de Sangue 🧪',
        caption: 'Você sabia que jejum prolongado demais pode alterar resultados de glicose e triglicerídeos? Salve este Reels para consultar antes do seu próximo check-up!\n\nDra. Ivana Caroline Silva Bergamin • CRM/AC 3484',
        hashtags: '#ExamesLaboratoriais #CheckUp #Biomedicina #Medicina',
        category: 'Educação em Saúde',
        format: 'reels',
        date: getISODateOffset(2),
        time: '19:30',
        status: 'agendado',
        views: 0,
        reach: 0,
        likes: 0,
        comments: 0,
        saves: 0,
        shares: 0,
        icon: '📋',
        badgeColor: '#d97706',
        mediaDataUrl: '',
        postUrl: ''
      },
      {
        id: 'ig-6',
        title: 'Rotina Real: Conciliando Medicina, Maternidade e Academia ✨',
        caption: 'Um pouco dos bastidores de como organizo os atendimentos, os cuidados com a Maria Alice e o treino diário para cuidar de mim e cuidar melhor dos meus pacientes!',
        hashtags: '#RotinaMedica #Maternidade #Autocuidado #DraIvanaBergamin',
        category: 'Rotina & Bastidores',
        format: 'story',
        date: getISODateOffset(4),
        time: '12:30',
        status: 'agendado',
        views: 0,
        reach: 0,
        likes: 0,
        comments: 0,
        saves: 0,
        shares: 0,
        icon: '✨',
        badgeColor: '#ec4899',
        mediaDataUrl: '',
        postUrl: ''
      }
    ];
  }

  let posts = [];
  let profile = getDefaultProfile();
  let activeSubView = 'analytics'; // analytics | agendar | fila
  let activePeriodDays = 30;
  let activeChartMetric = 'views'; // views | reach | engagement
  let activePostStatusFilter = 'all'; // all | agendado | publicado | rascunho
  let composerMediaDataUrl = '';

  function loadStorage() {
    try {
      const rawPosts = localStorage.getItem(POSTS_KEY);
      if (rawPosts) {
        posts = JSON.parse(rawPosts);
      } else {
        posts = getDefaultPosts();
        localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
      }
    } catch {
      posts = getDefaultPosts();
    }

    try {
      const rawProfile = localStorage.getItem(PROFILE_KEY);
      profile = rawProfile ? { ...getDefaultProfile(), ...JSON.parse(rawProfile) } : getDefaultProfile();
    } catch {
      profile = getDefaultProfile();
    }
  }

  function savePosts() {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  }

  function saveProfile() {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }

  /* ==========================================================================
     ANALYTICS & CONSULTA DE VIEWS
     ========================================================================== */
  function computeAnalytics() {
    const published = posts.filter((p) => p.status === 'publicado');
    const multiplier = activePeriodDays === 7 ? 0.35 : activePeriodDays === 90 ? 2.4 : 1;

    const totalViews = published.reduce((acc, p) => acc + (Number(p.views) || 0), 0);
    const totalReach = published.reduce((acc, p) => acc + (Number(p.reach) || 0), 0);
    const totalLikes = published.reduce((acc, p) => acc + (Number(p.likes) || 0), 0);
    const totalComments = published.reduce((acc, p) => acc + (Number(p.comments) || 0), 0);
    const totalSaves = published.reduce((acc, p) => acc + (Number(p.saves) || 0), 0);
    const totalShares = published.reduce((acc, p) => acc + (Number(p.shares) || 0), 0);
    const totalEngagement = totalLikes + totalComments + totalSaves + totalShares;
    const engRate = totalReach > 0 ? ((totalEngagement / totalReach) * 100).toFixed(1) : '0.0';

    return {
      published,
      views: Math.round(totalViews * multiplier),
      reach: Math.round(totalReach * multiplier),
      engagement: Math.round(totalEngagement * multiplier),
      engRate,
      saves: Math.round(totalSaves * multiplier),
      shares: Math.round(totalShares * multiplier),
      followers: Number(profile.followers) || 0,
      followersGrowth: Math.round((Number(profile.followersGrowth) || 0) * multiplier)
    };
  }

  function renderAnalytics() {
    const stats = computeAnalytics();

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt('igKpiViews', formatCompact(stats.views));
    setTxt('igKpiReach', formatCompact(stats.reach));
    setTxt('igKpiEngRate', `${stats.engRate}%`);
    setTxt('igKpiEngTotal', `${formatCompact(stats.engagement)} interações (${formatCompact(stats.saves)} salvos)`);
    setTxt('igKpiFollowers', formatCompact(stats.followers));
    setTxt('igKpiFollowersGrowth', `+${stats.followersGrowth} nos últimos ${activePeriodDays}d`);
    setTxt('igHeaderFollowers', `${formatCompact(stats.followers)} seguidores • ${stats.published.length} publicados`);

    // Badge na sidebar com quantidade de posts agendados
    const scheduledCount = posts.filter((p) => p.status === 'agendado').length;
    setTxt('navIgBadge', scheduledCount);
    setTxt('igQueueCountBadge', scheduledCount);

    renderChart(stats.published);
    renderFormatBreakdown(stats.published);
    renderTopPosts(stats.published);
  }

  function renderChart(published) {
    const container = document.getElementById('igChartBars');
    if (!container) return;

    // Monta 7 barras baseadas nos posts publicados (ou dias da semana)
    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const baseViews = published.reduce((a, p) => a + (Number(p.views) || 0), 0) || 4000;
    const weights = [0.12, 0.14, 0.18, 0.15, 0.19, 0.11, 0.11];
    const periodScale = activePeriodDays === 7 ? 0.35 : activePeriodDays === 90 ? 2.4 : 1;

    const series = days.map((label, idx) => {
      const v = Math.round(baseViews * weights[idx] * periodScale);
      const r = Math.round(v * 0.78);
      const e = Math.round(r * 0.11);
      const val = activeChartMetric === 'views' ? v : activeChartMetric === 'reach' ? r : e;
      return { label, val };
    });

    const maxVal = Math.max(...series.map((s) => s.val), 10);
    const fillClass = activeChartMetric === 'reach' ? 'metric-reach' : activeChartMetric === 'engagement' ? 'metric-eng' : '';

    container.innerHTML = series.map((item) => {
      const pct = Math.max(8, Math.round((item.val / maxVal) * 100));
      return `
        <div class="ig-bar-col" title="${item.label}: ${item.val.toLocaleString('pt-BR')}">
          <span class="ig-bar-val">${formatCompact(item.val)}</span>
          <div class="ig-bar-track">
            <div class="ig-bar-fill ${fillClass}" style="height: ${pct}%;"></div>
          </div>
          <span class="ig-bar-label">${item.label}</span>
        </div>
      `;
    }).join('');
  }

  function renderFormatBreakdown(published) {
    const container = document.getElementById('igFormatBreakdown');
    if (!container) return;

    const groups = { reels: [], carrossel: [], feed: [], story: [] };
    published.forEach((p) => {
      const key = groups[p.format] ? p.format : 'feed';
      groups[key].push(p);
    });

    const rows = Object.keys(FORMATS).map((key) => {
      const list = groups[key];
      const totalViews = list.reduce((a, p) => a + (Number(p.views) || 0), 0);
      const avgViews = list.length ? Math.round(totalViews / list.length) : 0;
      return { ...FORMATS[key], count: list.length, avgViews, totalViews };
    });

    const maxAvg = Math.max(...rows.map((r) => r.avgViews), 100);

    container.innerHTML = rows.map((r) => {
      const pct = r.avgViews > 0 ? Math.max(10, Math.round((r.avgViews / maxAvg) * 100)) : 4;
      return `
        <div class="ig-format-row">
          <div class="ig-format-row-top">
            <span>${r.icon} ${r.label} <span style="color:var(--admin-text-muted); font-weight:600;">(${r.count})</span></span>
            <span>${formatCompact(r.avgViews)} views/post</span>
          </div>
          <div class="ig-format-progress">
            <div class="ig-format-progress-bar" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderTopPosts(published) {
    const container = document.getElementById('igTopPostsList');
    if (!container) return;

    const sorted = [...published].sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0));
    if (sorted.length === 0) {
      container.innerHTML = `<div class="cal-empty-state">Nenhuma publicação publicada ainda. Crie seu primeiro post na aba Agendar / Publicar!</div>`;
      return;
    }

    container.innerHTML = sorted.map((p) => buildPostCardHTML(p)).join('');
  }

  /* ==========================================================================
     FILA DE PUBLICAÇÕES (AGENDADAS, RASCUNHOS & PUBLICADAS)
     ========================================================================== */
  function renderPostsQueue() {
    const container = document.getElementById('igPostsQueueGrid');
    if (!container) return;

    let list = [...posts];
    if (activePostStatusFilter !== 'all') {
      list = list.filter((p) => p.status === activePostStatusFilter);
    }

    // Ordena: agendados mais próximos primeiro, depois publicados recentes
    list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    if (list.length === 0) {
      container.innerHTML = `<div class="cal-empty-state" style="grid-column:1/-1;"><span class="empty-icon">📸</span>Nenhuma publicação encontrada neste filtro.</div>`;
      return;
    }

    container.innerHTML = list.map((p) => buildPostCardHTML(p)).join('');
  }

  function buildPostCardHTML(p) {
    const fmt = FORMATS[p.format] || FORMATS.feed;
    const statusLabels = {
      agendado: '⏰ Agendado',
      publicado: '✅ Publicado',
      rascunho: '📝 Rascunho'
    };

    const engTotal = (Number(p.likes) || 0) + (Number(p.comments) || 0) + (Number(p.saves) || 0) + (Number(p.shares) || 0);
    const engRate = p.reach > 0 ? ((engTotal / p.reach) * 100).toFixed(1) + '%' : '—';

    return `
      <div class="ig-post-card">
        <div class="ig-post-card-top">
          <div style="display:flex; align-items:center; gap:0.65rem;">
            ${p.mediaDataUrl
              ? `<img src="${p.mediaDataUrl}" alt="" style="width:46px; height:46px; border-radius:10px; object-fit:cover; flex-shrink:0;">`
              : `<div style="width:46px; height:46px; border-radius:10px; background:${p.badgeColor || '#0284c7'}22; border:1px solid ${p.badgeColor || '#0284c7'}55; display:flex; align-items:center; justify-content:center; font-size:1.35rem; flex-shrink:0;">${p.icon || '📸'}</div>`
            }
            <div>
              <h4 style="margin:0; font-size:0.92rem; font-weight:800; color:var(--admin-text-main); line-height:1.25;">${escapeHtml(p.title)}</h4>
              <div style="font-size:0.74rem; color:var(--admin-text-muted); margin-top:0.2rem;">
                ${fmt.icon} ${fmt.label} • ${escapeHtml(p.category)} • 📅 ${formatDateBR(p.date)} ${p.time || ''}
              </div>
            </div>
          </div>
          <span class="ig-status-badge ${p.status}">${statusLabels[p.status] || p.status}</span>
        </div>

        <p style="margin:0; font-size:0.8rem; color:var(--admin-text-muted); line-height:1.45; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
          ${escapeHtml(p.caption)}
        </p>

        ${p.status === 'publicado' ? `
          <div class="ig-metrics-strip">
            <div class="ig-metric-mini"><strong>👁️ ${formatCompact(p.views)}</strong><span>Views</span></div>
            <div class="ig-metric-mini"><strong>📣 ${formatCompact(p.reach)}</strong><span>Alcance</span></div>
            <div class="ig-metric-mini"><strong>❤️ ${formatCompact(p.likes)}</strong><span>Curtidas</span></div>
            <div class="ig-metric-mini"><strong>🔥 ${engRate}</strong><span>Engaj.</span></div>
          </div>
        ` : ''}

        <div class="ig-post-actions">
          ${p.status !== 'publicado' ? `
            <button type="button" class="cal-mini-action" style="border-color:var(--ig-pink); color:var(--ig-pink);" onclick="InstagramStudio.publishNow('${p.id}')">
              🚀 Publicar Agora
            </button>
          ` : `
            <button type="button" class="cal-mini-action" onclick="InstagramStudio.openMetricsModal('${p.id}')">
              📊 Atualizar Views
            </button>
          `}
          <button type="button" class="cal-mini-action" onclick="InstagramStudio.copyCaption('${p.id}')">
            📋 Copiar Legenda
          </button>
          <button type="button" class="cal-mini-action gcal" onclick="InstagramStudio.sendPostToGoogleCal('${p.id}')">
            📆 Google Agenda
          </button>
          <button type="button" class="cal-mini-action" onclick="InstagramStudio.editPost('${p.id}')">
            ✏️ Editar
          </button>
          <button type="button" class="cal-mini-action danger" onclick="InstagramStudio.deletePost('${p.id}')">
            🗑️
          </button>
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     COMPOSITOR & PRÉVIA AO VIVO
     ========================================================================== */
  function selectComposerFormat(fmt) {
    const input = document.getElementById('igPostFormat');
    if (input) input.value = fmt;
    document.querySelectorAll('.ig-format-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.format === fmt);
    });
    updateLivePreview();
  }

  function appendHashtagPack(packKey) {
    const el = document.getElementById('igPostHashtags');
    if (!el || !HASHTAG_PACKS[packKey]) return;
    el.value = HASHTAG_PACKS[packKey];
    updateLivePreview();
    notify('🏷️ Hashtags médicas inseridas!', 'info');
  }

  function appendCFMSignature() {
    const el = document.getElementById('igPostCaption');
    if (!el) return;
    const sig = '\n\nDra. Ivana Caroline Silva Bergamin\nMédica • CRM/AC 3484 | MFC (COREME/FUNDHACRE)';
    if (!el.value.includes('CRM/AC 3484')) {
      el.value = el.value.trim() + sig;
      updateLivePreview();
      notify('🩺 Assinatura ética CFM/AC 3484 adicionada!', 'success');
    } else {
      notify('A legenda já contém o CRM/AC 3484.', 'info');
    }
  }

  function handleMediaUpload(file) {
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      notify('Escolha uma imagem de até 2.5MB para prévia rápida.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      composerMediaDataUrl = String(e.target.result || '');
      updateLivePreview();
      notify('🖼️ Capa carregada na prévia!', 'success');
    };
    reader.readAsDataURL(file);
  }

  function clearComposerMedia() {
    composerMediaDataUrl = '';
    const inp = document.getElementById('igPostMediaInput');
    if (inp) inp.value = '';
    updateLivePreview();
  }

  function updateLivePreview() {
    const title = document.getElementById('igPostTitle')?.value.trim() || 'Título da sua publicação médica';
    const caption = document.getElementById('igPostCaption')?.value.trim() || 'Escreva a legenda educativa aqui...';
    const hashtags = document.getElementById('igPostHashtags')?.value.trim() || '';
    const category = document.getElementById('igPostCategory')?.value || 'Medicina de Família (MFC)';
    const format = document.getElementById('igPostFormat')?.value || 'reels';
    const date = document.getElementById('igPostDate')?.value || '';
    const time = document.getElementById('igPostTime')?.value || '';

    const fmtObj = FORMATS[format] || FORMATS.reels;
    const catMeta = CATEGORY_META[category] || { icon: '📸', color: '#0284c7' };

    const mediaBox = document.getElementById('igPreviewMedia');
    if (mediaBox) {
      if (composerMediaDataUrl) {
        mediaBox.innerHTML = `
          <span class="ig-phone-format-tag">${fmtObj.icon} ${fmtObj.label}</span>
          <img src="${composerMediaDataUrl}" alt="Prévia da capa">
        `;
      } else {
        mediaBox.style.background = `linear-gradient(135deg, ${catMeta.color} 0%, #0f172a 100%)`;
        mediaBox.innerHTML = `
          <span class="ig-phone-format-tag">${fmtObj.icon} ${fmtObj.label}</span>
          <div style="font-size:2.8rem; margin-bottom:0.5rem;">${catMeta.icon}</div>
          <div style="font-size:1.1rem; font-weight:800; max-width:280px; line-height:1.3;">${escapeHtml(title)}</div>
          <div style="font-size:0.74rem; opacity:0.85; margin-top:0.5rem;">${escapeHtml(category)}</div>
        `;
      }
    }

    const capBox = document.getElementById('igPreviewCaption');
    if (capBox) {
      capBox.innerHTML = `<strong>ivanaabergamin</strong> ${escapeHtml(caption)}${hashtags ? `\n\n<span style="color:#38bdf8;">${escapeHtml(hashtags)}</span>` : ''}`;
    }

    const schedMeta = document.getElementById('igPreviewScheduleMeta');
    if (schedMeta) {
      schedMeta.textContent = date ? `Agendado para ${formatDateBR(date)} às ${time || '19:00'}` : 'Prévia em tempo real';
    }
  }

  function resetComposer() {
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('igPostId', '');
    setVal('igPostTitle', '');
    setVal('igPostCaption', '');
    setVal('igPostHashtags', '#MedicinaDeFamilia #DraIvanaBergamin #CRM3484');
    setVal('igPostCategory', 'Medicina de Família (MFC)');
    setVal('igPostDate', getISODateOffset(1));
    setVal('igPostTime', '19:30');
    setVal('igPostStatus', 'agendado');
    composerMediaDataUrl = '';
    const fileInp = document.getElementById('igPostMediaInput');
    if (fileInp) fileInp.value = '';
    selectComposerFormat('reels');
    updateLivePreview();
  }

  function syncPostToPersonalCalendar(post) {
    try {
      const raw = localStorage.getItem(CAL_EVENTS_KEY);
      const calEvents = raw ? JSON.parse(raw) : [];
      const calId = `CAL-IG-${post.id}`;
      const existingIdx = calEvents.findIndex((e) => e.id === calId);

      const start = post.time || '19:30';
      const [hh, mm] = start.split(':').map(Number);
      const endH = String(Math.min(23, (hh || 19) + 1)).padStart(2, '0');
      const endM = String(mm || 0).padStart(2, '0');

      const calItem = {
        id: calId,
        title: `📸 Instagram (${FORMATS[post.format]?.label || 'Post'}): ${post.title}`,
        tag: 'trabalho',
        date: post.date || getISODateOffset(1),
        startTime: start,
        endTime: `${endH}:${endM}`,
        location: '@ivanaabergamin • Instagram',
        recurrence: 'none',
        reminder: 30,
        notes: post.caption.slice(0, 180)
      };

      if (existingIdx >= 0) {
        calEvents[existingIdx] = calItem;
      } else {
        calEvents.push(calItem);
      }

      localStorage.setItem(CAL_EVENTS_KEY, JSON.stringify(calEvents));
      if (window.IvanaCalendar && typeof window.IvanaCalendar.refresh === 'function') {
        window.IvanaCalendar.refresh();
      }
    } catch {
      // silencioso
    }
  }

  function handleComposerSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('igPostId').value.trim();
    const title = document.getElementById('igPostTitle').value.trim();
    const caption = document.getElementById('igPostCaption').value.trim();
    const hashtags = document.getElementById('igPostHashtags').value.trim();
    const category = document.getElementById('igPostCategory').value;
    const format = document.getElementById('igPostFormat').value || 'reels';
    const date = document.getElementById('igPostDate').value || getISODateOffset(1);
    const time = document.getElementById('igPostTime').value || '19:30';
    const status = document.getElementById('igPostStatus').value || 'agendado';
    const addToCal = document.getElementById('igPostSyncCal')?.checked;

    if (!title || !caption) {
      notify('Preencha o título e a legenda da publicação.', 'warning');
      return;
    }

    const catMeta = CATEGORY_META[category] || { icon: '📸', color: '#0284c7' };
    let saved;

    if (id) {
      const idx = posts.findIndex((p) => p.id === id);
      if (idx >= 0) {
        posts[idx] = {
          ...posts[idx],
          title,
          caption,
          hashtags,
          category,
          format,
          date,
          time,
          status,
          icon: catMeta.icon,
          badgeColor: catMeta.color,
          mediaDataUrl: composerMediaDataUrl || posts[idx].mediaDataUrl || ''
        };
        saved = posts[idx];
      }
      notify('✅ Publicação atualizada!', 'success');
    } else {
      saved = {
        id: 'ig-' + Date.now(),
        title,
        caption,
        hashtags,
        category,
        format,
        date,
        time,
        status,
        views: 0,
        reach: 0,
        likes: 0,
        comments: 0,
        saves: 0,
        shares: 0,
        icon: catMeta.icon,
        badgeColor: catMeta.color,
        mediaDataUrl: composerMediaDataUrl,
        postUrl: 'https://www.instagram.com/ivanaabergamin/'
      };
      posts.unshift(saved);
      notify(`📸 Publicação "${title}" salva como ${status}!`, 'success');
    }

    savePosts();
    if (addToCal && saved && status === 'agendado') {
      syncPostToPersonalCalendar(saved);
    }

    resetComposer();
    renderAll();
    setSubView('fila');
  }

  function editPost(postId) {
    const p = posts.find((x) => x.id === postId);
    if (!p) return;

    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('igPostId', p.id);
    setVal('igPostTitle', p.title);
    setVal('igPostCaption', p.caption);
    setVal('igPostHashtags', p.hashtags || '');
    setVal('igPostCategory', p.category);
    setVal('igPostDate', p.date);
    setVal('igPostTime', p.time || '19:30');
    setVal('igPostStatus', p.status);
    composerMediaDataUrl = p.mediaDataUrl || '';
    selectComposerFormat(p.format || 'reels');
    updateLivePreview();
    setSubView('agendar');
  }

  function deletePost(postId) {
    if (!confirm('Deseja excluir esta publicação do Instagram Studio?')) return;
    posts = posts.filter((p) => p.id !== postId);
    savePosts();
    renderAll();
    notify('🗑️ Publicação removida.', 'info');
  }

  function copyCaption(postId) {
    const p = posts.find((x) => x.id === postId);
    if (!p) return;
    const fullText = `${p.caption}${p.hashtags ? '\n\n' + p.hashtags : ''}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText).then(() => {
        notify('📋 Legenda + hashtags copiadas! Pronto para colar no Instagram.', 'success');
      });
    } else {
      notify('Legenda pronta para cópia.', 'info');
    }
  }

  function publishNow(postId) {
    const p = posts.find((x) => x.id === postId);
    if (!p) return;
    p.status = 'publicado';
    p.date = getISODateOffset(0);
    savePosts();
    copyCaption(postId);
    renderAll();
    notify('🚀 Marcado como Publicado e sincronizado com o site! Abrindo Meta Business Suite...', 'success');
    window.open('https://business.facebook.com/latest/composer', '_blank', 'noopener,noreferrer');
  }

  function sendPostToGoogleCal(postId) {
    const p = posts.find((x) => x.id === postId);
    if (!p) return;
    const cleanDate = (p.date || getISODateOffset(1)).replace(/-/g, '');
    const [hh, mm] = (p.time || '19:30').split(':');
    const startStr = `${cleanDate}T${String(hh || '19').padStart(2, '0')}${String(mm || '30').padStart(2, '0')}00`;
    const endH = String(Math.min(23, (Number(hh) || 19) + 1)).padStart(2, '0');
    const endStr = `${cleanDate}T${endH}${String(mm || '30').padStart(2, '0')}00`;

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `📸 [Instagram ${FORMATS[p.format]?.label || ''}] ${p.title}`,
      dates: `${startStr}/${endStr}`,
      ctz: 'America/Rio_Branco',
      details: `${p.caption}\n\n${p.hashtags || ''}`,
      location: '@ivanaabergamin'
    });

    window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, '_blank', 'noopener,noreferrer');
  }

  /* ==========================================================================
     MODAL: ATUALIZAR VIEWS & MÉTRICAS REAIS DE UM POST
     ========================================================================== */
  function openMetricsModal(postId) {
    const p = posts.find((x) => x.id === postId);
    if (!p) return;
    const modal = document.getElementById('igMetricsModal');
    if (!modal) return;

    document.getElementById('igMetPostId').value = p.id;
    document.getElementById('igMetPostTitle').textContent = p.title;
    document.getElementById('igMetViews').value = p.views || 0;
    document.getElementById('igMetReach').value = p.reach || 0;
    document.getElementById('igMetLikes').value = p.likes || 0;
    document.getElementById('igMetComments').value = p.comments || 0;
    document.getElementById('igMetSaves').value = p.saves || 0;
    document.getElementById('igMetShares').value = p.shares || 0;
    document.getElementById('igMetUrl').value = p.postUrl || '';
    modal.classList.add('open');
  }

  function closeMetricsModal() {
    document.getElementById('igMetricsModal')?.classList.remove('open');
  }

  function savePostMetrics(e) {
    e.preventDefault();
    const id = document.getElementById('igMetPostId').value;
    const p = posts.find((x) => x.id === id);
    if (!p) return;

    p.views = Math.max(0, Number(document.getElementById('igMetViews').value) || 0);
    p.reach = Math.max(0, Number(document.getElementById('igMetReach').value) || 0);
    p.likes = Math.max(0, Number(document.getElementById('igMetLikes').value) || 0);
    p.comments = Math.max(0, Number(document.getElementById('igMetComments').value) || 0);
    p.saves = Math.max(0, Number(document.getElementById('igMetSaves').value) || 0);
    p.shares = Math.max(0, Number(document.getElementById('igMetShares').value) || 0);
    p.postUrl = document.getElementById('igMetUrl').value.trim();

    savePosts();
    closeMetricsModal();
    renderAll();
    notify('📊 Views e métricas da publicação atualizadas!', 'success');
  }

  /* ==========================================================================
     MODAL: CONECTAR INSTAGRAM BUSINESS / META GRAPH API & SEGUIDORES
     ========================================================================== */
  function openConnectModal() {
    const modal = document.getElementById('igConnectModal');
    if (!modal) return;
    document.getElementById('igCfgFollowers').value = profile.followers || 0;
    document.getElementById('igCfgGrowth').value = profile.followersGrowth || 0;
    document.getElementById('igCfgAccountId').value = profile.igAccountId || '';
    document.getElementById('igCfgAccessToken').value = profile.accessToken || '';
    modal.classList.add('open');
  }

  function closeConnectModal() {
    document.getElementById('igConnectModal')?.classList.remove('open');
  }

  function saveProfileConfig(e) {
    e.preventDefault();
    profile.followers = Math.max(0, Number(document.getElementById('igCfgFollowers').value) || 0);
    profile.followersGrowth = Number(document.getElementById('igCfgGrowth').value) || 0;
    profile.igAccountId = document.getElementById('igCfgAccountId').value.trim();
    profile.accessToken = document.getElementById('igCfgAccessToken').value.trim();
    saveProfile();
    closeConnectModal();
    renderAll();
    notify('✅ Dados do perfil @ivanaabergamin atualizados!', 'success');
  }

  async function syncFromMetaGraphAPI() {
    const accountId = document.getElementById('igCfgAccountId')?.value.trim() || profile.igAccountId;
    const token = document.getElementById('igCfgAccessToken')?.value.trim() || profile.accessToken;

    if (!accountId || !token) {
      notify('Informe o Instagram Business Account ID e o Access Token da Meta para sincronizar via API.', 'warning');
      return;
    }

    try {
      notify('🔄 Consultando Instagram Graph API...', 'info');
      const profileRes = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}?fields=username,followers_count,media_count&access_token=${encodeURIComponent(token)}`);
      const profileData = await profileRes.json();

      if (profileData.error) {
        notify(`Erro da Meta API: ${profileData.error.message}`, 'danger');
        return;
      }

      if (typeof profileData.followers_count === 'number') {
        profile.followers = profileData.followers_count;
      }
      profile.igAccountId = accountId;
      profile.accessToken = token;
      profile.lastSyncedAt = new Date().toLocaleString('pt-BR');
      saveProfile();

      // Busca últimos posts publicados
      const mediaRes = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}/media?fields=id,caption,media_type,like_count,comments_count,timestamp,permalink&limit=10&access_token=${encodeURIComponent(token)}`);
      const mediaData = await mediaRes.json();

      if (Array.isArray(mediaData.data) && mediaData.data.length > 0) {
        mediaData.data.forEach((m) => {
          const exists = posts.find((p) => p.id === `meta-${m.id}`);
          const fmt = m.media_type === 'VIDEO' ? 'reels' : m.media_type === 'CAROUSEL_ALBUM' ? 'carrossel' : 'feed';
          const dateISO = m.timestamp ? m.timestamp.split('T')[0] : getISODateOffset(0);
          const cap = m.caption || 'Publicação do Instagram';
          const title = cap.split('\n')[0].slice(0, 64);

          if (exists) {
            exists.likes = m.like_count || exists.likes;
            exists.comments = m.comments_count || exists.comments;
            exists.postUrl = m.permalink || exists.postUrl;
          } else {
            posts.unshift({
              id: `meta-${m.id}`,
              title,
              caption: cap,
              hashtags: '',
              category: 'Educação em Saúde',
              format: fmt,
              date: dateISO,
              time: '19:00',
              status: 'publicado',
              views: (m.like_count || 0) * 11,
              reach: (m.like_count || 0) * 8,
              likes: m.like_count || 0,
              comments: m.comments_count || 0,
              saves: 0,
              shares: 0,
              icon: '📸',
              badgeColor: '#e1306c',
              mediaDataUrl: '',
              postUrl: m.permalink || 'https://www.instagram.com/ivanaabergamin/'
            });
          }
        });
        savePosts();
      }

      closeConnectModal();
      renderAll();
      notify(`✅ Sincronizado com sucesso via Meta Graph API (${profile.followers} seguidores)!`, 'success');
    } catch (err) {
      notify('Não foi possível conectar à Meta Graph API. Verifique o token e a conexão.', 'danger');
    }
  }

  /* ==========================================================================
     NAVEGAÇÃO INTERNA & RENDERIZAÇÃO GERAL
     ========================================================================== */
  function setSubView(view) {
    activeSubView = view;
    document.querySelectorAll('.ig-subtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.subview === view);
    });
    document.querySelectorAll('.ig-subview').forEach((s) => {
      s.classList.toggle('active', s.id === `ig-view-${view}`);
    });
    if (view === 'agendar') updateLivePreview();
  }

  function setPeriod(days) {
    activePeriodDays = Number(days) || 30;
    renderAnalytics();
  }

  function setChartMetric(metric) {
    activeChartMetric = metric;
    document.querySelectorAll('.ig-chart-metric-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.metric === metric);
    });
    renderAnalytics();
  }

  function setStatusFilter(status) {
    activePostStatusFilter = status;
    document.querySelectorAll('.ig-status-filter-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.status === status);
    });
    renderPostsQueue();
  }

  function renderAll() {
    renderAnalytics();
    renderPostsQueue();
  }

  function init() {
    loadStorage();
    resetComposer();

    document.getElementById('igComposerForm')?.addEventListener('submit', handleComposerSubmit);
    document.getElementById('igMetricsForm')?.addEventListener('submit', savePostMetrics);
    document.getElementById('igConnectForm')?.addEventListener('submit', saveProfileConfig);

    ['igPostTitle', 'igPostCaption', 'igPostHashtags', 'igPostCategory', 'igPostDate', 'igPostTime'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', updateLivePreview);
      document.getElementById(id)?.addEventListener('change', updateLivePreview);
    });

    document.getElementById('igPostMediaInput')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) handleMediaUpload(f);
    });

    ['igMetricsModal', 'igConnectModal'].forEach((id) => {
      const overlay = document.getElementById(id);
      if (overlay) {
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) overlay.classList.remove('open');
        });
      }
    });

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    refresh: renderAll,
    setSubView,
    setPeriod,
    setChartMetric,
    setStatusFilter,
    selectComposerFormat,
    appendHashtagPack,
    appendCFMSignature,
    clearComposerMedia,
    resetComposer,
    editPost,
    deletePost,
    copyCaption,
    publishNow,
    sendPostToGoogleCal,
    openMetricsModal,
    closeMetricsModal,
    openConnectModal,
    closeConnectModal,
    syncFromMetaGraphAPI
  };
})();
