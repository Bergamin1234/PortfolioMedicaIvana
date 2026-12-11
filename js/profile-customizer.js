/**
 * Dra. Ivana Caroline Silva Bergamin — Personalizador de Perfil & Foto do Site
 * - Permite alterar foto de perfil (upload de foto real com compressão Canvas, URL ou Avatar 2D)
 * - Personaliza nome, CRM, especialidade, bio do Hero, unidade, @instagram e cor de destaque
 * - Sincroniza automaticamente em index.html (site público), admin.html (painel + Instagram Studio) e login.html
 */

window.ProfileCustomizer = (() => {
  'use strict';

  const STORAGE_KEY = 'dra_ivana_site_profile_v1';

  const DEFAULT_PROFILE = {
    avatarUrl: 'assets/img/dra-ivana-perfil.jpg',
    avatarPosition: 'center top',
    displayName: 'Dra. Ivana Bergamin',
    fullName: 'Dra. Ivana Caroline Silva Bergamin',
    crm: 'CRM/AC 3484',
    roleBadge: 'Médica de Família & Comunidade • Residente COREME/FUNDHACRE',
    unitName: 'USF Luana Freitas',
    heroLead: 'Sou a Dra. Ivana Caroline Silva Bergamin. Uno a paixão pela Medicina de Família a uma sólida bagagem prévia em Biomedicina, proporcionando um cuidado integral, humanizado e com alto rigor no raciocínio clínico e diagnóstico laboratorial.',
    instagramHandle: '@ivanaabergamin',
    accentTheme: 'sapphire'
  };

  const ACCENT_THEMES = {
    sapphire: {
      name: 'Azul Safira',
      p400: '#38bdf8',
      p500: '#0284c7',
      p600: '#0369a1',
      p700: '#075985',
      adminAccent: '#0ea5e9'
    },
    rose: {
      name: 'Rosa Clínico',
      p400: '#f472b6',
      p500: '#db2777',
      p600: '#be185d',
      p700: '#9d174d',
      adminAccent: '#ec4899'
    },
    emerald: {
      name: 'Esmeralda Saúde',
      p400: '#2dd4bf',
      p500: '#0d9488',
      p600: '#0f766e',
      p700: '#115e59',
      adminAccent: '#14b8a6'
    },
    violet: {
      name: 'Lavanda Elegante',
      p400: '#a78bfa',
      p500: '#7c3aed',
      p600: '#6d28d9',
      p700: '#5b21b6',
      adminAccent: '#8b5cf6'
    }
  };

  let currentProfile = { ...DEFAULT_PROFILE };
  let draftAvatarUrl = '';

  function notify(msg, type = 'info') {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, type);
    } else {
      alert(msg);
    }
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        currentProfile = { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
        if (currentProfile.avatarUrl === 'assets/img/avatar-doctor.svg') {
          currentProfile.avatarUrl = DEFAULT_PROFILE.avatarUrl;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(currentProfile));
        }
      } else {
        currentProfile = { ...DEFAULT_PROFILE };
      }
    } catch {
      currentProfile = { ...DEFAULT_PROFILE };
    }
    draftAvatarUrl = currentProfile.avatarUrl;
    return currentProfile;
  }

  function saveProfileData(data) {
    currentProfile = { ...DEFAULT_PROFILE, ...data };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentProfile));
    applyProfileToDOM();
  }

  /* ==========================================================================
     APLICAÇÃO AUTOMÁTICA EM TODO O SITE (INDEX, ADMIN, INSTAGRAM STUDIO)
     ========================================================================== */
  function applyAccentTheme(themeKey) {
    const theme = ACCENT_THEMES[themeKey] || ACCENT_THEMES.sapphire;
    const root = document.documentElement;
    if (themeKey && themeKey !== 'sapphire') {
      root.style.setProperty('--primary-400', theme.p400);
      root.style.setProperty('--primary-500', theme.p500);
      root.style.setProperty('--primary-600', theme.p600);
      root.style.setProperty('--primary-700', theme.p700);
      root.style.setProperty('--admin-accent', theme.adminAccent);
    } else {
      root.style.removeProperty('--primary-400');
      root.style.removeProperty('--primary-500');
      root.style.removeProperty('--primary-600');
      root.style.removeProperty('--primary-700');
      root.style.removeProperty('--admin-accent');
    }
  }

  function applyProfileToDOM() {
    const p = currentProfile;
    applyAccentTheme(p.accentTheme);

    // 1. Atualiza todas as fotos de perfil do site e do painel
    const avatarSelectors = [
      '#doctorHeroAvatar',
      '.admin-brand-crest',
      '#igStudioAvatar',
      '#igPreviewAvatar',
      '#profilePreviewImg',
      '[data-profile-avatar]'
    ];

    avatarSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((img) => {
        if (img.tagName === 'IMG') {
          img.src = p.avatarUrl || DEFAULT_PROFILE.avatarUrl;
          img.style.objectFit = 'cover';
          img.style.objectPosition = p.avatarPosition || 'center top';
        }
      });
    });

    // 2. Atualiza textos no site público (index.html)
    const brandName = document.querySelector('.brand-name');
    if (brandName && p.displayName) brandName.textContent = p.displayName;

    const crmPill = document.querySelector('.hero-credentials-badge .crm-pill');
    if (crmPill && p.crm) crmPill.textContent = p.crm;

    const heroRole = document.querySelector('.hero-credentials-badge .hero-role');
    if (heroRole && p.roleBadge) heroRole.textContent = p.roleBadge;

    const heroLead = document.querySelector('.hero-lead');
    if (heroLead && p.heroLead && p.heroLead !== DEFAULT_PROFILE.heroLead) {
      heroLead.textContent = p.heroLead;
    }

    // 3. Atualiza textos no painel administrativo (admin.html)
    const sidebarTitle = document.querySelector('.admin-sidebar-title');
    if (sidebarTitle && p.displayName) sidebarTitle.textContent = p.displayName;

    const sidebarCrm = document.querySelector('.admin-sidebar-crm');
    if (sidebarCrm && p.crm) sidebarCrm.textContent = `${p.crm} • MFC`;

    const usfBadge = document.querySelector('.admin-badge-usf');
    if (usfBadge && p.unitName) usfBadge.textContent = p.unitName;

    const igHandleEl = document.getElementById('igStudioHandleText');
    if (igHandleEl && p.instagramHandle) igHandleEl.textContent = p.instagramHandle;
  }

  /* ==========================================================================
     COMPRESSÃO INTELIGENTE DE FOTO NO NAVEGADOR (CANVAS 512x512)
     ========================================================================== */
  function handlePhotoFileSelected(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 512;
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Crop quadrado centralizado para ficar perfeito no avatar circular
        const side = Math.min(width, height);
        const sx = (width - side) / 2;
        const sy = Math.max(0, (height - side) / 4); // prioriza rosto no topo

        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.86);
        draftAvatarUrl = compressedDataUrl;

        const urlInput = document.getElementById('profAvatarUrlInput');
        if (urlInput) urlInput.value = '';
        updateEditorAvatarPreview(draftAvatarUrl);
        notify('📸 Foto carregada! Clique em "Salvar Perfil & Foto do Site" para aplicar.', 'success');
      };
      img.onerror = () => {
        notify('Não foi possível ler esta imagem. Tente outra foto.', 'danger');
      };
      img.src = String(e.target.result || '');
    };
    reader.readAsDataURL(file);
  }

  function updateEditorAvatarPreview(src, position) {
    const img = document.getElementById('profilePreviewImg');
    if (!img) return;
    img.src = src || DEFAULT_PROFILE.avatarUrl;
    img.style.objectFit = 'cover';
    if (position) {
      img.style.objectPosition = position;
    }
  }

  /* ==========================================================================
     CONTROLES DO EDITOR DE PERFIL (admin.html -> tab-config)
     ========================================================================== */
  function hydrateEditor() {
    const p = currentProfile;
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    };

    setVal('profDisplayName', p.displayName);
    setVal('profFullName', p.fullName);
    setVal('profCrm', p.crm);
    setVal('profRoleBadge', p.roleBadge);
    setVal('profUnitName', p.unitName);
    setVal('profInstagram', p.instagramHandle);
    setVal('profHeroLead', p.heroLead);
    setVal('profAvatarPosition', p.avatarPosition || 'center top');
    setVal('profAvatarUrlInput', p.avatarUrl.startsWith('http') ? p.avatarUrl : '');

    draftAvatarUrl = p.avatarUrl;
    updateEditorAvatarPreview(p.avatarUrl, p.avatarPosition);
    selectAccentUI(p.accentTheme || 'sapphire', false);
  }

  function selectAccentUI(themeKey, previewNow = true) {
    const hidden = document.getElementById('profAccentTheme');
    if (hidden) hidden.value = themeKey;
    document.querySelectorAll('.prof-color-swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === themeKey);
    });
    if (previewNow) {
      applyAccentTheme(themeKey);
    }
  }

  function applyUrlPreview() {
    const url = document.getElementById('profAvatarUrlInput')?.value.trim();
    if (!url) {
      notify('Cole o link (URL) de uma imagem primeiro.', 'warning');
      return;
    }
    draftAvatarUrl = url;
    updateEditorAvatarPreview(url);
    notify('🖼️ Prévia da URL carregada! Clique em Salvar para confirmar.', 'info');
  }

  function restoreDefaultAvatar() {
    draftAvatarUrl = DEFAULT_PROFILE.avatarUrl;
    const urlInput = document.getElementById('profAvatarUrlInput');
    if (urlInput) urlInput.value = '';
    const fileInput = document.getElementById('profPhotoFileInput');
    if (fileInput) fileInput.value = '';
    updateEditorAvatarPreview(draftAvatarUrl, 'center top');
    notify('📸 Foto oficial da Dra. Ivana restaurada na prévia. Clique em Salvar para aplicar.', 'info');
  }

  function handleEditorSubmit(e) {
    e.preventDefault();
    const urlManual = document.getElementById('profAvatarUrlInput')?.value.trim();
    const finalAvatar = urlManual || draftAvatarUrl || DEFAULT_PROFILE.avatarUrl;

    const updated = {
      avatarUrl: finalAvatar,
      avatarPosition: document.getElementById('profAvatarPosition')?.value || 'center top',
      displayName: document.getElementById('profDisplayName')?.value.trim() || DEFAULT_PROFILE.displayName,
      fullName: document.getElementById('profFullName')?.value.trim() || DEFAULT_PROFILE.fullName,
      crm: document.getElementById('profCrm')?.value.trim() || DEFAULT_PROFILE.crm,
      roleBadge: document.getElementById('profRoleBadge')?.value.trim() || DEFAULT_PROFILE.roleBadge,
      unitName: document.getElementById('profUnitName')?.value.trim() || DEFAULT_PROFILE.unitName,
      instagramHandle: document.getElementById('profInstagram')?.value.trim() || DEFAULT_PROFILE.instagramHandle,
      heroLead: document.getElementById('profHeroLead')?.value.trim() || DEFAULT_PROFILE.heroLead,
      accentTheme: document.getElementById('profAccentTheme')?.value || 'sapphire'
    };

    try {
      saveProfileData(updated);
      notify('✅ Perfil e foto atualizados em todo o site e painel!', 'success');
    } catch (err) {
      notify('A imagem ficou grande demais para salvar localmente. Tente uma foto menor.', 'danger');
    }
  }

  function resetAllProfileDefaults() {
    if (!confirm('Deseja restaurar a foto, cor e todos os textos do perfil para o padrão original?')) return;
    localStorage.removeItem(STORAGE_KEY);
    loadProfile();
    hydrateEditor();
    applyProfileToDOM();
    notify('🔄 Perfil restaurado para o padrão original.', 'info');
  }

  function exportProfileBackup() {
    const blob = new Blob([JSON.stringify(currentProfile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'perfil-dra-ivana-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('💾 Backup do perfil exportado (.json)!', 'success');
  }

  function importProfileBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String(e.target.result || '{}'));
        saveProfileData(parsed);
        hydrateEditor();
        notify('✅ Perfil importado e aplicado com sucesso!', 'success');
      } catch {
        notify('Arquivo de backup inválido.', 'danger');
      }
    };
    reader.readAsText(file);
  }

  function init() {
    loadProfile();
    applyProfileToDOM();

    // Se estiver no painel admin (onde existe o formulário do perfil)
    const form = document.getElementById('profileCustomizerForm');
    if (form) {
      hydrateEditor();
      form.addEventListener('submit', handleEditorSubmit);

      document.getElementById('profPhotoFileInput')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (file) handlePhotoFileSelected(file);
      });

      document.getElementById('profAvatarPosition')?.addEventListener('change', (e) => {
        updateEditorAvatarPreview(draftAvatarUrl, e.target.value);
      });

      document.getElementById('profImportBackupInput')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (file) {
          importProfileBackup(file);
          e.target.value = '';
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    getProfile: () => ({ ...currentProfile }),
    applyProfileToDOM,
    selectAccentUI,
    applyUrlPreview,
    restoreDefaultAvatar,
    resetAllProfileDefaults,
    exportProfileBackup
  };
})();
