/**
 * Dra. Ivana Caroline Silva Bergamin — Calendário Completo (Dia-a-Dia, Família, Trabalho & Cuidados Próprios)
 * - Visualizações: Mês, Semana, Dia e Lista
 * - Tags: Trabalho, Família e Cuidados Próprios
 * - Atalhos rápidos (Academia, Cuidar da Maria Alice, Sair com o Marido, Consultas Médicas)
 * - Integração direta com Google Calendar, Celular (.ics iOS/Android), Importação .ics, Notificações & PWA
 */

window.IvanaCalendar = (() => {
  'use strict';

  const STORAGE_KEY = 'dra_ivana_calendar_events_v1';
  const DONE_KEY = 'dra_ivana_calendar_done_v1';
  const SYNC_CFG_KEY = 'dra_ivana_calendar_sync_cfg_v1';
  const TIMEZONE = 'America/Rio_Branco';

  const TAGS = {
    trabalho: {
      id: 'trabalho',
      label: 'Trabalho',
      icon: '🩺',
      color: '#0ea5e9',
      desc: 'Consultas, USF, plantões e residência'
    },
    familia: {
      id: 'familia',
      label: 'Família',
      icon: '💖',
      color: '#ec4899',
      desc: 'Maria Alice, marido e momentos em família'
    },
    cuidados: {
      id: 'cuidados',
      label: 'Cuidados Próprios',
      icon: '🌿',
      color: '#10b981',
      desc: 'Academia, descanso, saúde e bem-estar'
    }
  };

  const QUICK_PRESETS = [
    {
      id: 'academia',
      label: 'Academia',
      icon: '🏋️‍♀️',
      title: 'Academia / Treino',
      tag: 'cuidados',
      startTime: '06:30',
      endTime: '07:30',
      location: 'Academia',
      recurrence: 'weekdays',
      reminder: 30,
      notes: 'Treino diário de força e cardio — cuidar da saúde e energia.'
    },
    {
      id: 'maria-alice',
      label: 'Cuidar da Maria Alice',
      icon: '👧',
      title: 'Cuidar da Maria Alice',
      tag: 'familia',
      startTime: '18:00',
      endTime: '20:00',
      location: 'Em casa',
      recurrence: 'daily',
      reminder: 15,
      notes: 'Tempo de qualidade, rotina e cuidados com a Maria Alice.'
    },
    {
      id: 'marido',
      label: 'Sair com o Marido',
      icon: '💑',
      title: 'Sair com o Marido',
      tag: 'familia',
      startTime: '20:00',
      endTime: '22:30',
      location: 'Jantar / Passeio',
      recurrence: 'none',
      reminder: 60,
      notes: 'Noite especial juntos — jantar e momento a dois.'
    },
    {
      id: 'consulta',
      label: 'Consulta Médica',
      icon: '🩺',
      title: 'Consulta Médica',
      tag: 'trabalho',
      startTime: '09:00',
      endTime: '10:00',
      location: 'Consultório / USF Luana Freitas',
      recurrence: 'none',
      reminder: 30,
      notes: 'Atendimento ambulatorial e revisão de exames.'
    },
    {
      id: 'usf',
      label: 'Plantão / USF',
      icon: '🏥',
      title: 'Atendimento USF Luana Freitas',
      tag: 'trabalho',
      startTime: '07:30',
      endTime: '12:00',
      location: 'USF Luana Freitas (ESF II)',
      recurrence: 'weekdays',
      reminder: 30,
      notes: 'Expediente MFC • COREME/FUNDHACRE.'
    },
    {
      id: 'autocuidado',
      label: 'Momento Pessoal',
      icon: '💆‍♀️',
      title: 'Momento Pessoal / Skincare & Leitura',
      tag: 'cuidados',
      startTime: '21:00',
      endTime: '22:00',
      location: 'Em casa',
      recurrence: 'none',
      reminder: 15,
      notes: 'Pausa para relaxar, skincare e leitura sem telas.'
    }
  ];

  // Utilitários de data local (sem erro de fuso horário UTC)
  function toISODate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseISODate(iso) {
    const [y, m, d] = String(iso || '').split('-').map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d);
  }

  function addDaysISO(iso, delta) {
    const d = parseISODate(iso);
    d.setDate(d.getDate() + delta);
    return toISODate(d);
  }

  function formatDateBR(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function formatDateLongPT(iso) {
    const d = parseISODate(iso);
    return d.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  function formatMonthYearPT(dateObj) {
    return dateObj.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  }

  function getTodayISO() {
    return toISODate(new Date());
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

  // Estado interno
  let events = [];
  let doneMap = {}; // chave: `${eventId}_${isoDate}` -> true
  let syncConfig = {
    googleCalendarId: '',
    showPatientAppts: true,
    notificationsEnabled: false
  };

  let currentView = 'month'; // month | week | day | list
  let cursorDate = new Date(); // mês/semana/dia exibido
  let selectedDateISO = getTodayISO();
  let activeTagFilter = 'all'; // all | trabalho | familia | cuidados
  let searchQuery = '';
  let deferredInstallPrompt = null;
  let notifiedKeys = new Set();

  function getDefaultSeedEvents() {
    const today = getTodayISO();
    const tomorrow = addDaysISO(today, 1);
    const saturday = (() => {
      const d = new Date();
      const diff = (6 - d.getDay() + 7) % 7 || 7;
      d.setDate(d.getDate() + diff);
      return toISODate(d);
    })();

    return [
      {
        id: 'CAL-SEED-1',
        title: 'Academia / Treino Matinal',
        tag: 'cuidados',
        date: today,
        startTime: '06:30',
        endTime: '07:30',
        location: 'Academia',
        recurrence: 'weekdays',
        reminder: 30,
        notes: 'Treino de segunda a sexta para manter saúde e disposição.'
      },
      {
        id: 'CAL-SEED-2',
        title: 'Atendimento USF Luana Freitas',
        tag: 'trabalho',
        date: today,
        startTime: '08:00',
        endTime: '12:00',
        location: 'USF Luana Freitas (ESF II)',
        recurrence: 'weekdays',
        reminder: 30,
        notes: 'Consultas de Medicina de Família e Comunidade (COREME/FUNDHACRE).'
      },
      {
        id: 'CAL-SEED-3',
        title: 'Cuidar da Maria Alice',
        tag: 'familia',
        date: today,
        startTime: '18:00',
        endTime: '20:00',
        location: 'Em casa',
        recurrence: 'daily',
        reminder: 15,
        notes: 'Momento especial com a Maria Alice — brincadeiras, banho e rotina.'
      },
      {
        id: 'CAL-SEED-4',
        title: 'Sair com o Marido',
        tag: 'familia',
        date: saturday,
        startTime: '20:00',
        endTime: '22:30',
        location: 'Jantar Especial',
        recurrence: 'none',
        reminder: 60,
        notes: 'Noite a dois para descansar e aproveitar juntos.'
      },
      {
        id: 'CAL-SEED-5',
        title: 'Momento de Autocuidado & Skincare',
        tag: 'cuidados',
        date: tomorrow,
        startTime: '21:00',
        endTime: '22:00',
        location: 'Em casa',
        recurrence: 'none',
        reminder: 15,
        notes: 'Pausa relaxante antes de dormir.'
      }
    ];
  }

  function loadStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        events = JSON.parse(raw);
      } else {
        events = getDefaultSeedEvents();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
      }
    } catch {
      events = getDefaultSeedEvents();
    }

    try {
      doneMap = JSON.parse(localStorage.getItem(DONE_KEY) || '{}');
    } catch {
      doneMap = {};
    }

    try {
      const savedCfg = JSON.parse(localStorage.getItem(SYNC_CFG_KEY) || '{}');
      syncConfig = { ...syncConfig, ...savedCfg };
    } catch {
      // mantém padrão
    }
  }

  function saveEvents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }

  function saveDoneMap() {
    localStorage.setItem(DONE_KEY, JSON.stringify(doneMap));
  }

  function saveSyncConfig() {
    localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(syncConfig));
  }

  // Lê consultas de pacientes do painel administrativo (sincronização automática com tag Trabalho)
  function getPatientAppointmentsAsEvents() {
    if (!syncConfig.showPatientAppts) return [];
    try {
      const raw = localStorage.getItem('dra_ivana_appointments');
      if (!raw) return [];
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];

      return list
        .filter((a) => a.status !== 'Cancelada')
        .map((a) => {
          let iso = a.date || getTodayISO();
          if (iso.includes('/')) {
            const p = iso.split('/');
            if (p.length === 3) iso = `${p[2]}-${p[1]}-${p[0]}`;
          }
          const start = a.time || '09:00';
          const [hh, mm] = start.split(':').map(Number);
          const endH = String(Math.min(23, (hh || 9) + 1)).padStart(2, '0');
          const endM = String(mm || 0).padStart(2, '0');
          return {
            id: `APPT-${a.id}`,
            sourceApptId: a.id,
            isPatientAppt: true,
            title: `Consulta: ${a.patientName}`,
            tag: 'trabalho',
            date: iso,
            startTime: start,
            endTime: `${endH}:${endM}`,
            location: a.modality || 'USF Luana Freitas',
            recurrence: 'none',
            reminder: 30,
            notes: `${a.status || 'Agendada'} • ${a.reason || ''}`.trim()
          };
        });
    } catch {
      return [];
    }
  }

  // Verifica se um evento ocorre em uma data ISO específica (suporta recorrência)
  function eventOccursOnDate(ev, targetISO) {
    if (!ev.date || targetISO < ev.date) return false;
    if (ev.date === targetISO) return true;

    const rec = ev.recurrence || 'none';
    if (rec === 'none') return false;

    const targetDate = parseISODate(targetISO);
    const startDate = parseISODate(ev.date);

    if (rec === 'daily') return true;
    if (rec === 'weekdays') {
      const dow = targetDate.getDay();
      return dow >= 1 && dow <= 5;
    }
    if (rec === 'weekly') {
      return targetDate.getDay() === startDate.getDay();
    }
    if (rec === 'monthly') {
      return targetDate.getDate() === startDate.getDate();
    }
    return false;
  }

  // Retorna todos os eventos (pessoais + pacientes) filtrados para uma data específica
  function getEventsForDate(targetISO, ignoreTagFilter = false) {
    const allSources = [...events, ...getPatientAppointmentsAsEvents()];
    const q = searchQuery.trim().toLowerCase();

    return allSources
      .filter((ev) => {
        if (!ignoreTagFilter && activeTagFilter !== 'all' && ev.tag !== activeTagFilter) {
          return false;
        }
        if (q) {
          const hay = `${ev.title} ${ev.location || ''} ${ev.notes || ''} ${TAGS[ev.tag]?.label || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return eventOccursOnDate(ev, targetISO);
      })
      .map((ev) => ({
        ...ev,
        occurrenceDate: targetISO,
        isDone: Boolean(doneMap[`${ev.id}_${targetISO}`])
      }))
      .sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));
  }

  /* ==========================================================================
     INTEGRAÇÃO GOOGLE CALENDAR & CELULAR (.ICS)
     ========================================================================== */
  function buildGoogleDateStr(isoDate, timeStr) {
    const cleanDate = isoDate.replace(/-/g, '');
    const [hh, mm] = (timeStr || '09:00').split(':');
    return `${cleanDate}T${String(hh || '09').padStart(2, '0')}${String(mm || '00').padStart(2, '0')}00`;
  }

  function getRecurrenceRRULE(rec) {
    switch (rec) {
      case 'daily': return 'RRULE:FREQ=DAILY';
      case 'weekdays': return 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR';
      case 'weekly': return 'RRULE:FREQ=WEEKLY';
      case 'monthly': return 'RRULE:FREQ=MONTHLY';
      default: return '';
    }
  }

  function getGoogleCalendarUrl(ev, occurrenceDate) {
    const dateUse = occurrenceDate || ev.date || getTodayISO();
    const tagObj = TAGS[ev.tag] || TAGS.trabalho;
    const title = `${tagObj.icon} [${tagObj.label}] ${ev.title}`;
    const startStr = buildGoogleDateStr(dateUse, ev.startTime || '09:00');
    const endStr = buildGoogleDateStr(dateUse, ev.endTime || '10:00');
    const details = `${ev.notes || ''}\n\nTag: ${tagObj.label} • Agenda Dra. Ivana Bergamin`.trim();

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${startStr}/${endStr}`,
      ctz: TIMEZONE,
      details,
      location: ev.location || ''
    });

    const rrule = getRecurrenceRRULE(ev.recurrence);
    if (rrule) params.set('recur', rrule);

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function escapeICS(str) {
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  }

  function buildVEventICS(ev, occurrenceDate) {
    const dateUse = occurrenceDate || ev.date || getTodayISO();
    const tagObj = TAGS[ev.tag] || TAGS.trabalho;
    const dtStart = buildGoogleDateStr(dateUse, ev.startTime || '09:00');
    const dtEnd = buildGoogleDateStr(dateUse, ev.endTime || '10:00');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const uid = `${ev.id}-${dateUse}@draivanabergamin.com`;
    const rrule = getRecurrenceRRULE(ev.recurrence);
    const reminderMin = Number(ev.reminder) || 15;

    const lines = [
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${TIMEZONE}:${dtStart}`,
      `DTEND;TZID=${TIMEZONE}:${dtEnd}`,
      `SUMMARY:${escapeICS(`${tagObj.icon} [${tagObj.label}] ${ev.title}`)}`,
      `CATEGORIES:${escapeICS(tagObj.label)}`,
      `LOCATION:${escapeICS(ev.location || '')}`,
      `DESCRIPTION:${escapeICS(ev.notes || `Compromisso de ${tagObj.label} — Dra. Ivana Bergamin`)}`
    ];

    if (rrule && !occurrenceDate) {
      lines.push(rrule);
    }

    lines.push(
      'BEGIN:VALARM',
      `TRIGGER:-PT${reminderMin}M`,
      'ACTION:DISPLAY',
      `DESCRIPTION:Lembrete: ${escapeICS(ev.title)}`,
      'END:VALARM',
      'END:VEVENT'
    );

    return lines.join('\r\n');
  }

  function downloadICSFile(filename, veventsArray) {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Dra. Ivana Bergamin//Calendario Pessoal e Clinico//PT-BR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Agenda Dra. Ivana Bergamin',
      `X-WR-TIMEZONE:${TIMEZONE}`,
      ...veventsArray,
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSingleEventICS(eventId, occurrenceDate) {
    const all = [...events, ...getPatientAppointmentsAsEvents()];
    const ev = all.find((e) => e.id === eventId);
    if (!ev) return;

    const safeName = ev.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 32);
    downloadICSFile(`evento-${safeName}.ics`, [buildVEventICS(ev, occurrenceDate)]);
    notify('📱 Evento salvo (.ics)! Abra o arquivo no celular para adicionar ao Apple Calendar, Android ou Google Agenda.', 'success');
  }

  function exportFullCalendarICS(tagFilter = 'all') {
    let list = [...events, ...getPatientAppointmentsAsEvents()];
    if (tagFilter !== 'all') {
      list = list.filter((e) => e.tag === tagFilter);
    }
    if (list.length === 0) {
      notify('Nenhum evento encontrado para exportar com este filtro.', 'warning');
      return;
    }

    const vevents = list.map((ev) => buildVEventICS(ev, null));
    const suffix = tagFilter === 'all' ? 'completo' : tagFilter;
    downloadICSFile(`calendario-dra-ivana-${suffix}.ics`, vevents);
    notify(`📆 Calendário exportado (${list.length} eventos)! Importe no Google Agenda ou abra no celular.`, 'success');
  }

  function importICSFromFile(file, defaultTag = 'trabalho') {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target.result || '');
      const blocks = text.split('BEGIN:VEVENT').slice(1);
      let importedCount = 0;

      blocks.forEach((block) => {
        const endIdx = block.indexOf('END:VEVENT');
        const body = endIdx >= 0 ? block.slice(0, endIdx) : block;
        const unfolded = body.replace(/\r?\n[ \t]/g, '');

        const getProp = (name) => {
          const match = unfolded.match(new RegExp(`^${name}(?:;[^:]*)?:(.*)$`, 'm'));
          return match ? match[1].trim() : '';
        };

        const summary = getProp('SUMMARY').replace(/\\n/g, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';');
        const dtStart = getProp('DTSTART');
        const dtEnd = getProp('DTEND');
        const location = getProp('LOCATION').replace(/\\,/g, ',');
        const description = getProp('DESCRIPTION').replace(/\\n/g, '\n').replace(/\\,/g, ',');

        if (!summary || !dtStart) return;

        const dateMatch = dtStart.match(/^(\d{4})(\d{2})(\d{2})/);
        if (!dateMatch) return;

        const isoDate = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
        const startTimeMatch = dtStart.match(/T(\d{2})(\d{2})/);
        const endTimeMatch = dtEnd.match(/T(\d{2})(\d{2})/);

        const startTime = startTimeMatch ? `${startTimeMatch[1]}:${startTimeMatch[2]}` : '09:00';
        const endTime = endTimeMatch ? `${endTimeMatch[1]}:${endTimeMatch[2]}` : '10:00';

        // Detecta tag pelo nome se vier do nosso próprio export ou por palavras-chave
        let detectedTag = defaultTag;
        const low = summary.toLowerCase();
        if (low.includes('[família]') || low.includes('maria alice') || low.includes('marido')) {
          detectedTag = 'familia';
        } else if (low.includes('[cuidados') || low.includes('academia') || low.includes('treino') || low.includes('pilates')) {
          detectedTag = 'cuidados';
        } else if (low.includes('[trabalho]') || low.includes('consulta') || low.includes('plantão') || low.includes('usf')) {
          detectedTag = 'trabalho';
        }

        const cleanTitle = summary.replace(/^[🩺💖🌿]\s*\[[^\]]+\]\s*/, '').trim();

        events.push({
          id: 'CAL-IMP-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          title: cleanTitle || summary,
          tag: detectedTag,
          date: isoDate,
          startTime,
          endTime,
          location,
          recurrence: 'none',
          reminder: 15,
          notes: description
        });
        importedCount++;
      });

      if (importedCount > 0) {
        saveEvents();
        renderAll();
        notify(`✅ ${importedCount} evento(s) importado(s) do arquivo .ics com sucesso!`, 'success');
      } else {
        notify('Não foi possível encontrar eventos válidos nesse arquivo .ics.', 'warning');
      }
    };
    reader.readAsText(file);
  }

  /* ==========================================================================
     GOOGLE CALENDAR EMBED (VISUALIZAÇÃO INTEGRADA)
     ========================================================================== */
  function buildGoogleEmbedUrl(input) {
    const val = String(input || '').trim();
    if (!val) return '';
    if (val.startsWith('https://calendar.google.com/calendar/embed')) {
      return val;
    }
    // Se colou um e-mail do Google (ex: ivana@gmail.com)
    const encoded = encodeURIComponent(val);
    return `https://calendar.google.com/calendar/embed?src=${encoded}&ctz=${encodeURIComponent(TIMEZONE)}&showTitle=0&showPrint=0&showCalendars=0`;
  }

  function renderGoogleEmbed() {
    const box = document.getElementById('calGoogleEmbedBox');
    const frame = document.getElementById('calGoogleEmbedFrame');
    const badge = document.getElementById('calGoogleLinkedBadge');
    if (!box || !frame) return;

    const embedUrl = buildGoogleEmbedUrl(syncConfig.googleCalendarId);
    if (embedUrl) {
      box.style.display = 'block';
      if (frame.getAttribute('data-src') !== embedUrl) {
        frame.src = embedUrl;
        frame.setAttribute('data-src', embedUrl);
      }
      if (badge) {
        badge.textContent = `✓ Google Agenda vinculado (${syncConfig.googleCalendarId.length > 28 ? 'Link Embed' : syncConfig.googleCalendarId})`;
        badge.style.display = 'inline-flex';
      }
    } else {
      box.style.display = 'none';
      if (badge) badge.style.display = 'none';
    }
  }

  /* ==========================================================================
     NOTIFICAÇÕES NO NAVEGADOR / CELULAR & PWA
     ========================================================================== */
  function requestBrowserNotifications() {
    if (!('Notification' in window)) {
      notify('Seu navegador não suporta notificações diretas. Use o botão "Celular (.ics)" ou "Google Agenda" para alertas nativos no telefone.', 'warning');
      return;
    }

    Notification.requestPermission().then((perm) => {
      if (perm === 'granted') {
        syncConfig.notificationsEnabled = true;
        saveSyncConfig();
        updateNotificationBtn();
        new Notification('📅 Calendário Dra. Ivana ativado!', {
          body: 'Você receberá lembretes de Academia, Maria Alice, Marido e Consultas.',
          icon: 'assets/img/favicon.svg'
        });
        notify('🔔 Alertas ativados neste dispositivo!', 'success');
      } else {
        notify('Permissão de notificação negada no navegador.', 'warning');
      }
    });
  }

  function updateNotificationBtn() {
    const btn = document.getElementById('calNotifBtn');
    if (!btn) return;
    if (syncConfig.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
      btn.innerHTML = '🔔 Alertas Ativos';
      btn.style.borderColor = 'var(--admin-success)';
      btn.style.color = 'var(--admin-success)';
    } else {
      btn.innerHTML = '🔔 Ativar Alertas';
    }
  }

  function checkUpcomingReminders() {
    if (!syncConfig.notificationsEnabled || !('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }
    const today = getTodayISO();
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();

    const todaysEvents = getEventsForDate(today, true);
    todaysEvents.forEach((ev) => {
      if (ev.isDone || !ev.startTime) return;
      const [h, m] = ev.startTime.split(':').map(Number);
      const evMin = (h || 0) * 60 + (m || 0);
      const remindBefore = Number(ev.reminder) || 15;
      const diff = evMin - nowMin;

      const key = `${ev.id}_${today}`;
      if (diff >= 0 && diff <= remindBefore && !notifiedKeys.has(key)) {
        notifiedKeys.add(key);
        const tagObj = TAGS[ev.tag] || TAGS.trabalho;
        new Notification(`${tagObj.icon} ${ev.title} (${ev.startTime})`, {
          body: `${tagObj.label}${ev.location ? ' • ' + ev.location : ''}`,
          icon: 'assets/img/favicon.svg'
        });
      }
    });
  }

  function setupPWAInstall() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });
  }

  function triggerMobileInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(() => {
        deferredInstallPrompt = null;
      });
    } else {
      openSyncModal('mobile');
    }
  }

  /* ==========================================================================
     RENDERIZAÇÃO DA INTERFACE
     ========================================================================== */
  function updateTagCounters() {
    const today = getTodayISO();
    const todayEvents = getEventsForDate(today, true);

    const navBadge = document.getElementById('navCalendarBadge');
    if (navBadge) {
      navBadge.textContent = todayEvents.length;
    }

    // Conta eventos do mês/semana ou lista base para os pills
    const allBase = [...events, ...getPatientAppointmentsAsEvents()];
    const countAll = allBase.length;
    const countTrabalho = allBase.filter((e) => e.tag === 'trabalho').length;
    const countFamilia = allBase.filter((e) => e.tag === 'familia').length;
    const countCuidados = allBase.filter((e) => e.tag === 'cuidados').length;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt('calCountAll', countAll);
    setTxt('calCountTrabalho', countTrabalho);
    setTxt('calCountFamilia', countFamilia);
    setTxt('calCountCuidados', countCuidados);
  }

  function renderHeaderLabel() {
    const labelEl = document.getElementById('calPeriodLabel');
    if (!labelEl) return;

    if (currentView === 'month') {
      labelEl.textContent = formatMonthYearPT(cursorDate);
    } else if (currentView === 'week') {
      const start = getWeekStart(cursorDate);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      labelEl.textContent = `${start.getDate()}/${String(start.getMonth() + 1).padStart(2, '0')} – ${end.getDate()}/${String(end.getMonth() + 1).padStart(2, '0')}/${end.getFullYear()}`;
    } else if (currentView === 'day') {
      labelEl.textContent = formatDateBR(selectedDateISO);
    } else {
      labelEl.textContent = 'Próximos 30 dias';
    }
  }

  function getWeekStart(dateObj) {
    const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const dow = d.getDay(); // 0 = Domingo
    d.setDate(d.getDate() - dow);
    return d;
  }

  function renderMainBoard() {
    const board = document.getElementById('calBoardContainer');
    if (!board) return;

    if (currentView === 'month') {
      renderMonthView(board);
    } else if (currentView === 'week') {
      renderWeekView(board);
    } else if (currentView === 'day') {
      renderDayView(board);
    } else {
      renderListView(board);
    }
  }

  function renderMonthView(board) {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDow = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = getTodayISO();

    const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    let html = `<div class="cal-weekdays">${weekdays.map((w) => `<div class="cal-weekday-cell">${w}</div>`).join('')}</div>`;
    html += `<div class="cal-month-grid">`;

    // Dias do mês anterior para preencher a primeira semana
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDow - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDay - i);
      html += buildDayCellHTML(d, true, todayISO);
    }

    // Dias do mês atual
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      html += buildDayCellHTML(d, false, todayISO);
    }

    // Completar grade até múltiplo de 7
    const totalCells = startDow + daysInMonth;
    const remainder = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remainder; i++) {
      const d = new Date(year, month + 1, i);
      html += buildDayCellHTML(d, true, todayISO);
    }

    html += `</div>`;
    board.innerHTML = html;
  }

  function buildDayCellHTML(dateObj, isOtherMonth, todayISO) {
    const iso = toISODate(dateObj);
    const dayEvents = getEventsForDate(iso);
    const classes = ['cal-day-cell'];
    if (isOtherMonth) classes.push('other-month');
    if (iso === todayISO) classes.push('is-today');
    if (iso === selectedDateISO) classes.push('is-selected');

    const visibleEvents = dayEvents.slice(0, 3);
    const hiddenCount = dayEvents.length - visibleEvents.length;

    const pillsHTML = visibleEvents
      .map((ev) => {
        const tagObj = TAGS[ev.tag] || TAGS.trabalho;
        return `<div class="cal-event-pill tag-${ev.tag} ${ev.isDone ? 'is-done' : ''}" title="${escapeHtml(`${ev.startTime} ${ev.title} (${tagObj.label})`)}">${ev.startTime ? ev.startTime + ' ' : ''}${escapeHtml(ev.title)}</div>`;
      })
      .join('');

    const moreHTML = hiddenCount > 0 ? `<div class="cal-more-indicator">+${hiddenCount} mais</div>` : '';

    return `
      <div class="${classes.join(' ')}" onclick="IvanaCalendar.selectDate('${iso}')">
        <div class="cal-day-header">
          <span class="cal-day-num">${dateObj.getDate()}</span>
          <button type="button" class="cal-day-add-mini" title="Adicionar evento neste dia" onclick="event.stopPropagation(); IvanaCalendar.openEventModal(null, '${iso}')">+</button>
        </div>
        <div class="cal-day-events">
          ${pillsHTML}
          ${moreHTML}
        </div>
      </div>
    `;
  }

  function renderWeekView(board) {
    const start = getWeekStart(cursorDate);
    const todayISO = getTodayISO();
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    let html = `<div class="cal-week-grid">`;
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = toISODate(d);
      const list = getEventsForDate(iso);

      html += `
        <div class="cal-week-col ${iso === todayISO ? 'is-today' : ''}">
          <div class="cal-week-col-header" onclick="IvanaCalendar.selectDate('${iso}')">
            <span class="cal-week-dayname">${dayNames[i]}</span>
            <span class="cal-week-daynum">${String(d.getDate()).padStart(2, '0')}</span>
          </div>
          <div class="cal-day-events" style="gap: 6px;">
            ${list.length === 0 ? `<div style="font-size:0.72rem; color:var(--admin-text-muted); text-align:center; padding:1rem 0;">Livre</div>` : list.map((ev) => {
              const tagObj = TAGS[ev.tag] || TAGS.trabalho;
              return `
                <div class="cal-event-pill tag-${ev.tag} ${ev.isDone ? 'is-done' : ''}" style="padding: 6px 7px; white-space: normal; cursor:pointer;" onclick="IvanaCalendar.selectDate('${iso}')">
                  <div style="font-size:0.67rem; opacity:0.85;">${tagObj.icon} ${ev.startTime || ''}</div>
                  <div style="font-weight:800;">${escapeHtml(ev.title)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <button type="button" class="cal-mini-action" style="margin-top:auto; justify-content:center;" onclick="IvanaCalendar.openEventModal(null, '${iso}')">+ Adicionar</button>
        </div>
      `;
    }
    html += `</div>`;
    board.innerHTML = html;
  }

  function renderDayView(board) {
    const list = getEventsForDate(selectedDateISO);
    board.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:1rem; padding-bottom:0.85rem; border-bottom:1px solid var(--admin-border);">
        <div>
          <h3 style="margin:0; font-size:1.1rem; font-weight:800; text-transform:capitalize;">${escapeHtml(formatDateLongPT(selectedDateISO))}</h3>
          <p style="margin:0.2rem 0 0; font-size:0.8rem; color:var(--admin-text-muted);">${list.length} compromisso(s) neste dia</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" onclick="IvanaCalendar.openEventModal(null, '${selectedDateISO}')">+ Novo Compromisso</button>
      </div>
      <div class="cal-event-list">
        ${list.length === 0
          ? `<div class="cal-empty-state"><span class="empty-icon">☀️</span>Nenhum compromisso marcado para este dia.<br>Use os atalhos acima para adicionar Academia, Maria Alice, Marido ou Consultas!</div>`
          : list.map((ev) => buildEventCardHTML(ev)).join('')}
      </div>
    `;
  }

  function renderListView(board) {
    const startISO = getTodayISO();
    let html = '';
    let totalFound = 0;

    for (let i = 0; i < 30; i++) {
      const iso = addDaysISO(startISO, i);
      const list = getEventsForDate(iso);
      if (list.length === 0) continue;
      totalFound += list.length;

      const labelPrefix = i === 0 ? 'Hoje • ' : i === 1 ? 'Amanhã • ' : '';
      html += `
        <div class="cal-list-group">
          <div class="cal-list-date-heading">
            <span>${labelPrefix}${escapeHtml(formatDateLongPT(iso))}</span>
            <span style="font-size:0.74rem; color:var(--admin-text-muted);">${list.length} evento(s)</span>
          </div>
          <div class="cal-event-list">
            ${list.map((ev) => buildEventCardHTML(ev)).join('')}
          </div>
        </div>
      `;
    }

    if (totalFound === 0) {
      html = `<div class="cal-empty-state"><span class="empty-icon">📆</span>Nenhum evento nos próximos 30 dias com o filtro atual.</div>`;
    }

    board.innerHTML = html;
  }

  function renderSidePanel() {
    const titleEl = document.getElementById('calSideDateTitle');
    const subEl = document.getElementById('calSideDateSub');
    const listEl = document.getElementById('calSideEventsList');
    if (!listEl) return;

    const dayEvents = getEventsForDate(selectedDateISO);
    const isToday = selectedDateISO === getTodayISO();

    if (titleEl) {
      titleEl.textContent = `${isToday ? 'Hoje • ' : ''}${formatDateBR(selectedDateISO)}`;
    }
    if (subEl) {
      subEl.textContent = `${formatDateLongPT(selectedDateISO)} • ${dayEvents.length} compromisso(s)`;
    }

    if (dayEvents.length === 0) {
      listEl.innerHTML = `
        <div class="cal-empty-state" style="padding: 1.4rem 0.5rem;">
          <span class="empty-icon">✨</span>
          Dia livre! Clique em <strong>+ Novo</strong> ou use um atalho rápido para agendar.
        </div>
      `;
      return;
    }

    listEl.innerHTML = dayEvents.map((ev) => buildEventCardHTML(ev)).join('');
  }

  function buildEventCardHTML(ev) {
    const tagObj = TAGS[ev.tag] || TAGS.trabalho;
    const occDate = ev.occurrenceDate || ev.date;
    const recLabels = {
      daily: '🔁 Todo dia',
      weekdays: '🔁 Seg a Sex',
      weekly: '🔁 Semanal',
      monthly: '🔁 Mensal'
    };
    const recText = recLabels[ev.recurrence] || '';
    const gcalUrl = getGoogleCalendarUrl(ev, occDate);

    return `
      <div class="cal-event-card tag-${ev.tag} ${ev.isDone ? 'is-done' : ''}">
        <div class="cal-event-card-top">
          <div class="cal-event-card-title-row">
            <button type="button" class="cal-check-btn ${ev.isDone ? 'checked' : ''}" title="Marcar como concluído" onclick="IvanaCalendar.toggleDone('${ev.id}', '${occDate}')">
              ${ev.isDone ? '✓' : ''}
            </button>
            <h4 class="cal-event-card-title">${escapeHtml(ev.title)}</h4>
          </div>
          <span class="cal-tag-badge tag-${ev.tag}">${tagObj.icon} ${tagObj.label}</span>
        </div>

        <div class="cal-event-meta">
          <span>🕐 <strong>${ev.startTime || '--:--'}${ev.endTime ? ' – ' + ev.endTime : ''}</strong></span>
          ${ev.location ? `<span>📍 ${escapeHtml(ev.location)}</span>` : ''}
          ${recText ? `<span>${recText}</span>` : ''}
          ${ev.isPatientAppt ? `<span style="color:var(--admin-accent); font-weight:700;">🩺 Agenda Pacientes</span>` : ''}
        </div>

        ${ev.notes ? `<p class="cal-event-notes">${escapeHtml(ev.notes)}</p>` : ''}

        <div class="cal-event-actions">
          <a href="${gcalUrl}" target="_blank" rel="noopener noreferrer" class="cal-mini-action gcal" title="Salvar direto no Google Agenda">
            📆 Google Agenda
          </a>
          <button type="button" class="cal-mini-action" onclick="IvanaCalendar.exportSingleEventICS('${ev.id}', '${occDate}')" title="Baixar .ics para iPhone/Android">
            📱 Celular (.ics)
          </button>
          ${!ev.isPatientAppt ? `
            <button type="button" class="cal-mini-action" onclick="IvanaCalendar.openEventModal('${ev.id}')">✏️ Editar</button>
            <button type="button" class="cal-mini-action danger" onclick="IvanaCalendar.deleteEvent('${ev.id}')">🗑️</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderQuickPresets() {
    const container = document.getElementById('calQuickPresets');
    if (!container) return;

    container.innerHTML = QUICK_PRESETS.map((p) => `
      <button type="button" class="cal-preset-chip preset-${p.tag}" onclick="IvanaCalendar.openPresetModal('${p.id}')">
        <span>${p.icon}</span>
        <span>+ ${escapeHtml(p.label)}</span>
      </button>
    `).join('');
  }

  function renderAll() {
    updateTagCounters();
    renderHeaderLabel();
    renderMainBoard();
    renderSidePanel();
    renderGoogleEmbed();
    updateNotificationBtn();
  }

  /* ==========================================================================
     AÇÕES DO USUÁRIO
     ========================================================================== */
  function selectDate(iso) {
    selectedDateISO = iso;
    cursorDate = parseISODate(iso);
    renderAll();
  }

  function setView(view) {
    currentView = view;
    document.querySelectorAll('.cal-view-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
    renderAll();
  }

  function navigatePeriod(delta) {
    if (currentView === 'month') {
      cursorDate = new Date(cursorDate.getFullYear(), cursorDate.getMonth() + delta, 1);
    } else if (currentView === 'week') {
      cursorDate = new Date(cursorDate.getFullYear(), cursorDate.getMonth(), cursorDate.getDate() + delta * 7);
    } else if (currentView === 'day') {
      selectedDateISO = addDaysISO(selectedDateISO, delta);
      cursorDate = parseISODate(selectedDateISO);
    }
    renderAll();
  }

  function goToday() {
    const today = getTodayISO();
    selectedDateISO = today;
    cursorDate = new Date();
    renderAll();
  }

  function setTagFilter(tag) {
    activeTagFilter = tag;
    document.querySelectorAll('.cal-tag-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tag === tag);
    });
    renderAll();
  }

  function togglePatientAppts(checked) {
    syncConfig.showPatientAppts = Boolean(checked);
    saveSyncConfig();
    renderAll();
  }

  function toggleDone(eventId, occDate) {
    const key = `${eventId}_${occDate}`;
    if (doneMap[key]) {
      delete doneMap[key];
    } else {
      doneMap[key] = true;
    }
    saveDoneMap();
    renderAll();
  }

  function deleteEvent(eventId) {
    if (!confirm('Deseja remover este compromisso do seu calendário?')) return;
    events = events.filter((e) => e.id !== eventId);
    saveEvents();
    renderAll();
    notify('🗑️ Compromisso removido do calendário.', 'info');
  }

  /* ==========================================================================
     MODAL DE CRIAÇÃO / EDIÇÃO DE EVENTO
     ========================================================================== */
  function selectModalTag(tag) {
    const input = document.getElementById('calEvTag');
    if (input) input.value = tag;
    document.querySelectorAll('.cal-tag-option').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.tag === tag);
    });
  }

  function openEventModal(eventId = null, presetDateISO = null) {
    const modal = document.getElementById('calEventModal');
    if (!modal) return;

    const titleHeader = document.getElementById('calEventModalTitle');
    const idInput = document.getElementById('calEvId');
    const titleInput = document.getElementById('calEvTitle');
    const dateInput = document.getElementById('calEvDate');
    const startInput = document.getElementById('calEvStart');
    const endInput = document.getElementById('calEvEnd');
    const locInput = document.getElementById('calEvLocation');
    const recInput = document.getElementById('calEvRecurrence');
    const remInput = document.getElementById('calEvReminder');
    const notesInput = document.getElementById('calEvNotes');
    const gcalCheck = document.getElementById('calEvAlsoGoogle');

    if (eventId) {
      const ev = events.find((e) => e.id === eventId);
      if (!ev) return;
      if (titleHeader) titleHeader.textContent = '✏️ Editar Compromisso';
      idInput.value = ev.id;
      titleInput.value = ev.title;
      dateInput.value = ev.date;
      startInput.value = ev.startTime || '09:00';
      endInput.value = ev.endTime || '10:00';
      locInput.value = ev.location || '';
      recInput.value = ev.recurrence || 'none';
      remInput.value = String(ev.reminder || 15);
      notesInput.value = ev.notes || '';
      if (gcalCheck) gcalCheck.checked = false;
      selectModalTag(ev.tag || 'trabalho');
    } else {
      if (titleHeader) titleHeader.textContent = '📆 Novo Compromisso no Calendário';
      idInput.value = '';
      titleInput.value = '';
      dateInput.value = presetDateISO || selectedDateISO || getTodayISO();
      startInput.value = '09:00';
      endInput.value = '10:00';
      locInput.value = '';
      recInput.value = 'none';
      remInput.value = '15';
      notesInput.value = '';
      if (gcalCheck) gcalCheck.checked = false;
      selectModalTag(activeTagFilter !== 'all' ? activeTagFilter : 'trabalho');
    }

    modal.classList.add('open');
    setTimeout(() => titleInput && titleInput.focus(), 60);
  }

  function openPresetModal(presetId) {
    const preset = QUICK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    openEventModal(null, selectedDateISO);
    document.getElementById('calEvTitle').value = preset.title;
    document.getElementById('calEvStart').value = preset.startTime;
    document.getElementById('calEvEnd').value = preset.endTime;
    document.getElementById('calEvLocation').value = preset.location;
    document.getElementById('calEvRecurrence').value = preset.recurrence;
    document.getElementById('calEvReminder').value = String(preset.reminder);
    document.getElementById('calEvNotes').value = preset.notes;
    selectModalTag(preset.tag);
  }

  function closeEventModal() {
    const modal = document.getElementById('calEventModal');
    if (modal) modal.classList.remove('open');
  }

  function handleEventFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('calEvId').value.trim();
    const title = document.getElementById('calEvTitle').value.trim();
    const tag = document.getElementById('calEvTag').value || 'trabalho';
    const date = document.getElementById('calEvDate').value;
    const startTime = document.getElementById('calEvStart').value || '09:00';
    const endTime = document.getElementById('calEvEnd').value || '10:00';
    const location = document.getElementById('calEvLocation').value.trim();
    const recurrence = document.getElementById('calEvRecurrence').value || 'none';
    const reminder = Number(document.getElementById('calEvReminder').value) || 15;
    const notes = document.getElementById('calEvNotes').value.trim();
    const alsoGoogle = document.getElementById('calEvAlsoGoogle')?.checked;

    if (!title || !date) {
      notify('Preencha o título e a data do compromisso.', 'warning');
      return;
    }

    let savedEvent;
    if (id) {
      const idx = events.findIndex((ev) => ev.id === id);
      if (idx >= 0) {
        events[idx] = { ...events[idx], title, tag, date, startTime, endTime, location, recurrence, reminder, notes };
        savedEvent = events[idx];
      }
      notify('✅ Compromisso atualizado!', 'success');
    } else {
      savedEvent = {
        id: 'CAL-' + Date.now(),
        title,
        tag,
        date,
        startTime,
        endTime,
        location,
        recurrence,
        reminder,
        notes
      };
      events.push(savedEvent);
      notify(`✅ "${title}" adicionado em ${TAGS[tag].label}!`, 'success');
    }

    saveEvents();
    selectedDateISO = date;
    cursorDate = parseISODate(date);
    closeEventModal();
    renderAll();

    if (alsoGoogle && savedEvent) {
      window.open(getGoogleCalendarUrl(savedEvent, date), '_blank', 'noopener,noreferrer');
    }
  }

  /* ==========================================================================
     MODAL DE SINCRONIZAÇÃO (GOOGLE AGENDA & CELULAR)
     ========================================================================== */
  function openSyncModal() {
    const modal = document.getElementById('calSyncModal');
    if (!modal) return;
    const input = document.getElementById('calGoogleIdInput');
    if (input) input.value = syncConfig.googleCalendarId || '';
    modal.classList.add('open');
  }

  function closeSyncModal() {
    const modal = document.getElementById('calSyncModal');
    if (modal) modal.classList.remove('open');
  }

  function saveGoogleLink() {
    const input = document.getElementById('calGoogleIdInput');
    if (!input) return;
    syncConfig.googleCalendarId = input.value.trim();
    saveSyncConfig();
    renderGoogleEmbed();
    closeSyncModal();
    if (syncConfig.googleCalendarId) {
      notify('🔗 Google Agenda vinculado com sucesso!', 'success');
    } else {
      notify('Vínculo de exibição do Google Agenda removido.', 'info');
    }
  }

  /* ==========================================================================
     INICIALIZAÇÃO
     ========================================================================== */
  function init() {
    loadStorage();
    setupPWAInstall();
    renderQuickPresets();

    const togglePatients = document.getElementById('calTogglePatients');
    if (togglePatients) {
      togglePatients.checked = syncConfig.showPatientAppts;
      togglePatients.addEventListener('change', (e) => togglePatientAppts(e.target.checked));
    }

    const searchInput = document.getElementById('calSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderAll();
      });
    }

    const form = document.getElementById('calEventForm');
    if (form) {
      form.addEventListener('submit', handleEventFormSubmit);
    }

    const importInput = document.getElementById('calImportICSInput');
    if (importInput) {
      importInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        const tag = document.getElementById('calImportTagSelect')?.value || 'trabalho';
        if (file) {
          importICSFromFile(file, tag);
          e.target.value = '';
        }
      });
    }

    renderAll();

    // Fechar modais ao clicar fora ou apertar ESC
    ['calEventModal', 'calSyncModal'].forEach((id) => {
      const overlay = document.getElementById(id);
      if (overlay) {
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) overlay.classList.remove('open');
        });
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeEventModal();
        closeSyncModal();
      }
    });

    // Verifica lembretes a cada 60 segundos
    checkUpcomingReminders();
    setInterval(checkUpcomingReminders, 60000);
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    refresh: renderAll,
    selectDate,
    setView,
    navigatePeriod,
    goToday,
    setTagFilter,
    toggleDone,
    deleteEvent,
    openEventModal,
    openPresetModal,
    closeEventModal,
    selectModalTag,
    exportSingleEventICS,
    exportFullCalendarICS,
    openSyncModal,
    closeSyncModal,
    saveGoogleLink,
    requestBrowserNotifications,
    triggerMobileInstall
  };
})();
