/* Стадионные активности (билеты, шоу, выезды) и Народный рейтинг (работа с обществом вне поля в будние дни) */

declare global {
  interface Window {
    __RPL_STADIUM_ACT__?: {
      renderClubStadiumTab: (
        container: HTMLElement,
        clubData: any,
        onRefresh: () => void,
        preselectFid?: string
      ) => Promise<void>;
      renderClubCommunityTab: (
        container: HTMLElement,
        clubData: any,
        onRefresh: () => void
      ) => Promise<void>;
      renderMatchdaySummaryStrip: (matchData: any) => string;
      renderPeoplesRatingPage: (container: HTMLElement) => Promise<void>;
      renderPeoplesRatingPanel: (container: HTMLElement) => Promise<void>;
      renderAdminSeasonTicketsPanel: (
        host: HTMLElement,
        opts?: { compact?: boolean; onEvaluated?: (res: any) => void }
      ) => Promise<void>;
      fetchTeamRatingBadge: (teamId: string) => Promise<any>;
    };
  }
}

function saEsc(s: any): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function saNum(n: any): string {
  return Math.round(Number(n || 0)).toLocaleString("ru-RU");
}

function saRub(n: any): string {
  const v = Math.round(Number(n || 0));
  return v < 0 ? `−${Math.abs(v).toLocaleString("ru-RU")} ₽` : `${v.toLocaleString("ru-RU")} ₽`;
}

function saEur(n: any): string {
  const v = Math.round(Number(n || 0));
  return v < 0 ? `−€${Math.abs(v).toLocaleString("ru-RU")}` : `€${v.toLocaleString("ru-RU")}`;
}

function getAppBridge(): any {
  return (window as any).__RPL_APP__ || {};
}

function ensureStadiumActStyles() {
  if (typeof document === "undefined") return;
  let st = document.getElementById("rpl_stad_act_styles") as HTMLStyleElement | null;
  if (!st) {
    st = document.createElement("style");
    st.id = "rpl_stad_act_styles";
    document.head.appendChild(st);
  }
  st.textContent = `
    .sa-wrap{display:flex;flex-direction:column;gap:14px}
    .sa-num{font-variant-numeric:tabular-nums}
    .sa-hero{
      background:linear-gradient(135deg,#0d2f21 0%,#14442f 65%,#195238 100%);
      color:#fff;border-radius:12px;padding:18px 20px;
      display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;
      border:1px solid rgba(255,255,255,0.08);
    }
    .sa-hero-kpis{display:flex;gap:10px;flex-wrap:wrap}
    .sa-kpi{
      background:rgba(255,255,255,0.09);border:1px solid rgba(255,255,255,0.14);
      border-radius:9px;padding:9px 13px;min-width:125px;
    }
    .sa-kpi-l{font-size:11px;color:#b8d4c3;letter-spacing:.3px}
    .sa-kpi-v{font-size:18px;font-weight:800;margin-top:2px;font-variant-numeric:tabular-nums}
    .sa-mot-alert{
      background:#fefce8;border:1px solid #f59e0b;
      border-radius:10px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;
    }
    .sa-fx-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
    .sa-fx-btn{
      text-align:left;padding:9px 12px;border-radius:9px;border:1px solid var(--line);
      background:#fff;cursor:pointer;min-width:215px;flex-shrink:0;transition:border-color .15s,background .15s;
    }
    .sa-fx-btn:hover{border-color:#195238;background:#f8fcf9}
    .sa-fx-btn.on{border-color:#0d2f21;background:#eef7f1;box-shadow:inset 0 0 0 1px #0d2f21}
    .sa-grid-2{display:grid;grid-template-columns:1.25fr 0.95fr;gap:14px;align-items:start}
    @media(max-width:860px){.sa-grid-2{grid-template-columns:1fr}}
    .sa-section{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 16px}
    .sa-sec-hdr{font-size:14px;font-weight:800;color:var(--deep);margin:0 0 8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
    .sa-rule-box{
      background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:9px 11px;font-size:12px;color:#334155;line-height:1.45;margin-top:8px
    }
    .sa-opt-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    @media(max-width:600px){.sa-opt-grid{grid-template-columns:1fr}}
    .sa-cat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    @media(max-width:900px){.sa-cat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:560px){.sa-cat-grid{grid-template-columns:1fr}}
    .sa-chk-card{
      display:flex;gap:9px;align-items:flex-start;padding:9px 10px;border:1px solid var(--line);
      border-radius:9px;background:#fcfefd;cursor:pointer;transition:border-color .12s,background .12s;text-align:left;
    }
    .sa-chk-card:hover{border-color:#86efac;background:#f8fcf9}
    .sa-chk-card.on{border-color:#15803d;background:#f0fdf4;box-shadow:inset 0 0 0 1px #15803d}
    .sa-chk-card input[type="checkbox"]{margin-top:3px;accent-color:#0d2f21}
    .sa-summary-box{
      background:#f8fbf9;border:1px solid #cce0d2;border-radius:10px;padding:14px 16px;position:sticky;top:14px;
    }
    .sa-stat-row{
      display:flex;justify-content:space-between;align-items:center;gap:8px;
      padding:6px 0;border-bottom:1px dashed #e2e8f0;font-size:13px;
    }
    .sa-stat-row:last-child{border-bottom:0}
    .sa-bar-track{height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-top:4px}
    .sa-bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#16a34a,#0d2f21)}
    .sa-match-strip{
      background:#fff;border:1px solid var(--line);border-radius:10px;padding:11px 14px;margin:10px 0 14px;
      display:flex;flex-direction:column;gap:8px;
    }
    .sa-match-strip-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
    .sa-nr-pill-track{display:inline-flex;align-items:center;gap:6px;min-width:92px}
    .sa-preset-btn{
      border:1px solid var(--line);background:#f8fafc;color:var(--ink);border-radius:6px;
      padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;font-variant-numeric:tabular-nums;
      white-space:nowrap;flex-shrink:0;transition:border-color .12s,background .12s;
    }
    .sa-preset-btn:hover{border-color:#195238;background:#f0fdf4}
    .sa-preset-btn.on{background:var(--deep);border-color:var(--deep);color:#f0c419}
    .sa-preset-btn:disabled{opacity:.48;cursor:not-allowed}
    .sa-pillar-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
    @media(max-width:780px){.sa-pillar-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    .sa-pillar-box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:11px 13px}
    .sa-roster-grid{display:flex;flex-wrap:wrap;gap:6px;max-height:190px;overflow-y:auto;padding:2px 0}
    .sa-player-btn{
      border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:7px;
      padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;
      transition:border-color .12s,background .12s;
    }
    .sa-player-btn.on{background:#f0fdf4;border-color:#15803d;color:#14532d;font-weight:700}
    .sa-act-item{
      border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:#fff;
      display:flex;flex-direction:column;gap:6px;
    }
    .sa-act-item.highlight{border-color:#16a34a;background:#f7fef9}
    .sa-act-item.bad{border-color:#fca5a5;background:#fef2f2}
    .sa-pr-detail-row td{background:#f8fbf9;padding:12px 14px;border-bottom:1px solid var(--line)}
    .sa-badge-sin{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;white-space:nowrap}
    .sa-sin-heartfelt{background:#dcfce7;color:#14532d;border:1px solid #86efac}
    .sa-sin-ordinary{background:#f1f5f9;color:#334155;border:1px solid #cbd5e1}
    .sa-sin-formal{background:#fef3c7;color:#92400e;border:1px solid #fcd34d}
    .sa-sin-showoff{background:#fee2e2;color:#991b1b;border:1px solid #fca5a5}
    .sa-scene-box{
      background:#ffffff;border:1px solid #195238;border-radius:12px;padding:18px 20px;
      display:flex;flex-direction:column;gap:14px;
    }
    .sa-promise-row{
      display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;
      padding:9px 12px;border:1px solid var(--line);border-radius:9px;background:#fff;
    }
    .sa-decay-banner{
      border-radius:10px;padding:11px 14px;font-size:13px;line-height:1.45;
      display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;
    }
    .sa-outcome-box{
      border-radius:11px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;
    }
    .sa-field-lbl{font-size:12.5px;font-weight:700;color:var(--deep);display:block;margin-bottom:5px}
    .sa-textarea{
      width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;
      font-family:inherit;font-size:13.5px;line-height:1.45;color:var(--ink);background:#fff;resize:vertical;
    }
    .sa-textarea:focus{outline:none;border-color:#0d2f21;box-shadow:0 0 0 2px rgba(13,47,33,.08)}
  `;
}

let SELECTED_CLUB_FID = "";
let PR_FILTER_COMP = "";
let PR_SEARCH_Q = "";
let PR_ONLY_ACTIVE = false;
let PR_EXPANDED_TID = "";

const COMM_DRAFT: {
  teamId: string;
  promiseIdToFulfill: string | null;
  activityDate: string;
  venueName: string;
  description: string;
  playerIds: string[];
  includeCoach: boolean;
  aidRub: number;
  promiseText: string;
  promiseDays: number;
  resolveVisitId: string;
  resolveText: string;
  resolveExtraAidRub: number;
  resolvePromiseText: string;
  resolvePromiseDays: number;
  lastCreatedId: string;
  lastOutcome: { activity: any; promiseCreated?: any; promiseFulfilled?: any } | null;
} = {
  teamId: "",
  promiseIdToFulfill: null,
  activityDate: "",
  venueName: "",
  description: "",
  playerIds: [],
  includeCoach: true,
  aidRub: 0,
  promiseText: "",
  promiseDays: 14,
  resolveVisitId: "",
  resolveText: "",
  resolveExtraAidRub: 0,
  resolvePromiseText: "",
  resolvePromiseDays: 14,
  lastCreatedId: "",
  lastOutcome: null,
};

const ST_DRAFT: {
  teamId: string;
  priceRub: number;
  quotaPct: number;
  includeCup: boolean;
} = {
  teamId: "",
  priceRub: 0,
  quotaPct: 25,
  includeCup: true,
};

function getClientBaseOrgCostRub(comp: string, capacity: number): number {
  const cap = Math.max(500, Math.round(Number(capacity || 15000)));
  const c = String(comp || "rpl").toLowerCase();
  let fixed = 120_000;
  let perSeat = 112;
  if (c === "supercup") {
    fixed = 2_200_000;
    perSeat = 150;
  } else if (c === "rpl") {
    fixed = 1_800_000;
    perSeat = 145;
  } else if (c === "cup") {
    fixed = 900_000;
    perSeat = 125;
  } else if (c === "fnl") {
    fixed = 450_000;
    perSeat = 118;
  }
  return Math.round((fixed + cap * perSeat) / 1000) * 1000;
}

function computeClientKnownParams(hub: any, fxItem: any, draft: any) {
  const f = fxItem.forecast || {};
  const qr = f.quotaRule || {};
  const capacity = Number(f.capacity || 15000);
  const comp = String(fxItem.comp || "rpl").toLowerCase();
  const isNeutral = qr.ruleCode === "neutral_50";
  const price = Math.max(1, Math.min(100_000, Math.round(Number(draft.homeTicketPriceRub ?? f.homeTicketPriceRub ?? 1400))));
  const rubPerEur = Number(hub?.rubPerEur || 105);

  const effAwayPct = isNeutral ? 50 : comp === "rpl" ? 7 : 10;
  const awayQuotaSeats = isNeutral
    ? Math.floor(capacity * 0.5)
    : Math.max(40, Math.round(capacity * (effAwayPct / 100)));
  const homeQuotaSeats = Math.max(100, capacity - awayQuotaSeats);

  const homeBaseOrgCostRub = Number(f.homeBaseOrgCostRub || getClientBaseOrgCostRub(comp, capacity));
  const seasonPassHolders = Number(f.seasonPassHolders || 0);
  const seasonPassAttendees = Number(f.seasonPassAttendees || 0);

  const shows = hub?.catalog?.shows || [];
  const outreach = hub?.catalog?.outreach || [];
  let showCostRub = 0;
  for (const id of draft.showActivities || []) {
    const it = shows.find((x: any) => x.id === id);
    if (it) showCostRub += Number(it.costRub || 0);
  }
  let homeOutCost = 0;
  for (const id of draft.homeOutreach || []) {
    const it = outreach.find((x: any) => x.id === id);
    if (it) homeOutCost += Number(it.costRub || 0);
  }
  let awayOutCost = 0;
  for (const id of draft.awayOutreach || []) {
    const it = outreach.find((x: any) => x.id === id);
    if (it) awayOutCost += Number(it.costRub || 0);
  }

  const defAnchor = Number(f.fairAnchorRub || hub?.catalog?.defaultTicketPriceRub || 1000);
  const ratio = price / Math.max(100, defAnchor);
  let priceLabel = "Рыночная цена";
  if (ratio <= 0.16) priceLabel = "Убыточный демпинг (ниже себестоимости)";
  else if (ratio <= 0.65) priceLabel = "Очень доступная цена";
  else if (ratio <= 0.9) priceLabel = "Дружелюбная цена";
  else if (ratio <= 1.2) priceLabel = "Стандартная цена";
  else if (ratio <= 1.75) priceLabel = "Повышенная цена";
  else if (ratio <= 3.5) priceLabel = "Завышенная цена";
  else if (ratio <= 8.0) priceLabel = "Очень высокая (низкий спрос)";
  else priceLabel = "Заградительная цена (придут единицы)";

  const effBuyoutPct = Math.max(0, Math.min(100, Number(draft.awayBuyoutPct || 0)));
  const awayBoughtSeats = Math.round(awayQuotaSeats * (effBuyoutPct / 100));
  const resalePrice = awayBoughtSeats > 0 ? Math.max(0, Math.min(price, Math.round(Number(draft.awayResalePriceRub ?? price)))) : price;
  const discountRub = awayBoughtSeats > 0 ? Math.max(0, price - resalePrice) : 0;

  const awayBuyoutGrossRub = awayBoughtSeats * price;
  const homeShowAndOutRub = showCostRub + homeOutCost;
  const homeOutlayRub = homeBaseOrgCostRub + homeShowAndOutRub;
  const awayMaxOutlayRub = awayBuyoutGrossRub + awayOutCost;

  const maxWalkUpPaidSeats = Math.max(0, capacity - seasonPassHolders);
  const maxPossibleGateAtSelloutRub = maxWalkUpPaidSeats * price;
  const isGuaranteedDumpingLoss = maxPossibleGateAtSelloutRub < homeOutlayRub;

  const actCount = (draft.showActivities || []).length;
  const motReady = !fxItem.isMatchOfTheTour || actCount >= 2 || (actCount >= 1 && (draft.homeOutreach || []).length >= 1);

  return {
    capacity,
    effAwayPct,
    awayQuotaSeats,
    homeQuotaSeats,
    price,
    defAnchor,
    ratio,
    priceLabel,
    rubPerEur,
    seasonPassHolders,
    seasonPassAttendees,
    homeBaseOrgCostRub,
    showCostRub,
    homeOutCost,
    homeShowAndOutRub,
    homeOutlayRub,
    homeOutlayEur: Math.round(homeOutlayRub / rubPerEur),
    maxPossibleGateAtSelloutRub,
    isGuaranteedDumpingLoss,
    effBuyoutPct,
    awayBoughtSeats,
    resalePrice,
    discountRub,
    awayBuyoutGrossRub,
    awayOutCost,
    awayMaxOutlayRub,
    awayMaxOutlayEur: Math.round(awayMaxOutlayRub / rubPerEur),
    actCount,
    motReady,
    motNeedActs: fxItem.isMatchOfTheTour ? Math.max(0, 2 - actCount) : 0,
  };
}

function formatDateRuShort(iso: string): string {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso || "");
  return `${m[3]}.${m[2]}.${m[1]}`;
}

function classifyClientDatePreview(dateStr: string, suggestedDates: any[]) {
  const found = (suggestedDates || []).find((d: any) => d.dateStr === dateStr);
  if (found) return found;
  const m = String(dateStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) {
    return {
      dateStr,
      weekdayLabel: "День",
      weekdayShort: "—",
      isWeekday: true,
      isClubMatchday: false,
      dayKind: "ordinary_weekday",
      dayKindLabel: "Обычный будний день вне поля",
      dayMultiplier: 1.35,
      alreadyLogged: false,
    };
  }
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  const wi = dt.getUTCDay();
  const names = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
  const shorts = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const isWeekday = wi >= 1 && wi <= 5;
  return {
    dateStr,
    weekdayLabel: names[wi],
    weekdayShort: shorts[wi],
    isWeekday,
    isClubMatchday: false,
    dayKind: isWeekday ? "ordinary_weekday" : "weekend_off",
    dayKindLabel: isWeekday ? "Обычный будний день вне поля" : "Выходной день без матча",
    dayMultiplier: isWeekday ? 1.35 : 0.95,
    alreadyLogged: false,
  };
}

async function renderClubCommunityTab(
  container: HTMLElement,
  clubData: any,
  onRefresh: () => void
) {
  ensureStadiumActStyles();
  const { api, act, toast } = getAppBridge();
  const tid = clubData?.team?.id || clubData?.stadiumMatchday?.teamId;
  if (!tid) {
    container.innerHTML = `<div class="panel warn">Клуб не выбран</div>`;
    return;
  }

  container.innerHTML = `<div class="panel"><div class="empty">Загрузка Народного рейтинга и хроники клуба…</div></div>`;
  let hub: any;
  try {
    hub = await api(`/club/community-hub?teamId=${encodeURIComponent(tid)}`);
  } catch (err: any) {
    container.innerHTML = `<div class="panel warn">Ошибка загрузки: ${saEsc(err?.message || err)}</div>`;
    return;
  }
  if (!container.isConnected) return;

  const roster: any[] = hub.roster || [];
  const suggestedDates: any[] = hub.suggestedDates || [];
  const activities: any[] = hub.activities || [];
  const promises: any[] = hub.promises || [];
  const activePromises = promises.filter((p) => p.status === "active");
  const brokenPromises = promises.filter((p) => p.status === "broken");
  let pendingVisit: any = hub.pendingVisit || null;

  const rating = hub.fanRating || { rank: null, totalClubs: 0, score: 35, stats: {} };
  const stats = rating.stats || {};

  if (COMM_DRAFT.teamId !== tid) {
    COMM_DRAFT.teamId = tid;
    COMM_DRAFT.promiseIdToFulfill = null;
    const firstAvailDate =
      suggestedDates.find((d) => !d.alreadyLogged) ||
      suggestedDates[0];
    COMM_DRAFT.activityDate = firstAvailDate?.dateStr || hub.currentGameDate || new Date().toISOString().slice(0, 10);
    COMM_DRAFT.venueName = "";
    COMM_DRAFT.description = "";
    COMM_DRAFT.playerIds = roster.slice(0, 2).map((p) => p.id);
    COMM_DRAFT.includeCoach = !!hub.coachName;
    COMM_DRAFT.aidRub = 0;
    COMM_DRAFT.promiseText = "";
    COMM_DRAFT.promiseDays = 14;
    COMM_DRAFT.resolveVisitId = "";
    COMM_DRAFT.resolveText = "";
    COMM_DRAFT.resolveExtraAidRub = 0;
    COMM_DRAFT.resolvePromiseText = "";
    COMM_DRAFT.resolvePromiseDays = 14;
    COMM_DRAFT.lastOutcome = null;
  }

  const syncPendingVisitDraft = () => {
    if (pendingVisit && COMM_DRAFT.resolveVisitId !== pendingVisit.id) {
      COMM_DRAFT.resolveVisitId = pendingVisit.id;
      COMM_DRAFT.resolveText = "";
      COMM_DRAFT.resolveExtraAidRub = 0;
      COMM_DRAFT.resolvePromiseText = pendingVisit.plannedPromiseText || "";
      COMM_DRAFT.resolvePromiseDays = Number(pendingVisit.plannedPromiseDays || 14);
    } else if (!pendingVisit && COMM_DRAFT.resolveVisitId) {
      COMM_DRAFT.resolveVisitId = "";
      COMM_DRAFT.resolveText = "";
      COMM_DRAFT.resolveExtraAidRub = 0;
      COMM_DRAFT.resolvePromiseText = "";
      COMM_DRAFT.resolvePromiseDays = 14;
    }
  };

  const paintAll = () => {
    syncPendingVisitDraft();
    const matchedPromise =
      (COMM_DRAFT.promiseIdToFulfill && activePromises.find((p) => p.id === COMM_DRAFT.promiseIdToFulfill)) ||
      (COMM_DRAFT.venueName.trim().length >= 3
        ? activePromises.find((p) => {
            const pv = String(p.venueName || "").toLowerCase();
            const cv = COMM_DRAFT.venueName.trim().toLowerCase();
            return pv === cv || pv.includes(cv) || cv.includes(pv);
          })
        : null) ||
      null;

    const dateStatus = classifyClientDatePreview(COMM_DRAFT.activityDate, suggestedDates);
    const aidEur = Math.round(Number(COMM_DRAFT.aidRub || 0) / Number(hub.rubPerEur || 105));
    const weekdayBtns = suggestedDates.slice(0, 8);

    const isFalling = rating.trend === "decaying" || rating.trend === "falling";
    const trendColor = isFalling ? "#fca5a5" : rating.trend === "rising" ? "#86efac" : "#b8d4c3";
    const trendArrow = isFalling ? "↓" : rating.trend === "rising" ? "↑" : "•";

    const statusTone =
      dateStatus.alreadyLogged
        ? { bg: "#fee2e2", border: "#fca5a5", color: "#991b1b", text: `На ${formatDateRuShort(dateStatus.dateStr)} (${dateStatus.weekdayLabel}) уже было событие — выберите другой день.` }
        : dateStatus.dayKind === "matchday"
          ? { bg: "#f8fafc", border: "#cbd5e1", color: "#334155", text: `${dateStatus.weekdayLabel}, ${formatDateRuShort(dateStatus.dateStr)} — день матча (${dateStatus.matchLabel || "игра клуба"}).` }
          : { bg: "#f8fafc", border: "#cbd5e1", color: "#334155", text: `${dateStatus.weekdayLabel}, ${formatDateRuShort(dateStatus.dateStr)} — свободный от матчей день.` };

    const out = COMM_DRAFT.lastOutcome;
    const outAct = out?.activity || null;

    const tq = hub.taskQuota || {
      maxPerDay: 5,
      used: 0,
      remainingTasks: 5,
      limitReached: false,
      resetAt: null,
      remainingMs: 0,
      longDone: false,
      shortDone: false,
      adsWatchedCount: 0,
      adsRequiredPerTask: 2,
      taskUnlocked: false,
    };
    const nowMs = Date.now();
    const resetTargetMs =
      Number(tq.resetAt || 0) ||
      (Number(tq.remainingMs || 0) > 0 ? nowMs + Number(tq.remainingMs) : 0);
    const blkLong = tq.blocks?.community_long || {};
    const blkShort = tq.blocks?.community_short || {};
    const longCdTarget =
      Number(blkLong.nextAvailableAt || 0) ||
      (Number(blkLong.cooldownRemainingMs || 0) > 0 ? nowMs + Number(blkLong.cooldownRemainingMs) : 0);
    const shortCdTarget =
      Number(blkShort.nextAvailableAt || 0) ||
      (Number(blkShort.cooldownRemainingMs || 0) > 0 ? nowMs + Number(blkShort.cooldownRemainingMs) : 0);
    const longInCd = !tq.limitReached && !tq.longDone && longCdTarget > nowMs;
    const shortInCd = !tq.limitReached && !tq.shortDone && shortCdTarget > nowMs;

    const fmtQuotaTimer = (ms: number) => {
      const s = Math.max(0, Math.floor(ms / 1000));
      const hh = String(Math.floor(s / 3600)).padStart(2, "0");
      const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
      const ss = String(s % 60).padStart(2, "0");
      return `${hh}:${mm}:${ss}`;
    };
    const fmtCdShort = (ms: number) => {
      const s = Math.max(0, Math.ceil(ms / 1000));
      const mm = String(Math.floor(s / 60)).padStart(2, "0");
      const ss = String(s % 60).padStart(2, "0");
      return `${mm}:${ss}`;
    };
    const adGateBadge = tq.limitReached
      ? { bg: "#fef2f2", border: "#fca5a5", color: "#991b1b", text: `Лимит ${tq.used}/${tq.maxPerDay} за 24 ч исчерпан` }
      : tq.taskUnlocked
        ? { bg: "#f0fdf4", border: "#86efac", color: "#166534", text: "✓ Задача разблокирована (2/2 рекламы)" }
        : { bg: "#fffbeb", border: "#fde68a", color: "#92400e", text: `Просмотрено ${tq.adsWatchedCount}/2 · осталось задач: ${tq.remainingTasks}/${tq.maxPerDay}` };

    container.innerHTML = `
      <div class="sa-wrap">
        <div class="sa-hero">
          <div style="flex:1;min-width:260px">
            <div style="font-size:11px;letter-spacing:.4px;color:#f0c419;font-weight:700">Работа с обществом вне поля</div>
            <h2 style="margin:4px 0 6px;color:#fff;font-size:20px;text-wrap:balance">${saEsc(hub.teamName)} · Общество и репутация клуба</h2>
            <div style="margin-top:11px;display:flex;gap:8px;flex-wrap:wrap">
              <a href="#/peoples-rating" class="btn sm" style="background:#f0c419;color:#0d2f21;font-weight:800;text-decoration:none;white-space:nowrap">Таблица Народного рейтинга</a>
            </div>
          </div>
          <div class="sa-hero-kpis">
            <div class="sa-kpi">
              <div class="sa-kpi-l">Народный рейтинг</div>
              <div class="sa-kpi-v" style="color:${isFalling ? "#fca5a5" : "#f0c419"}">${rating.score}/100</div>
              <div class="small sa-num" style="color:${trendColor};font-weight:700">${trendArrow} ${saEsc(rating.trendLabel || "Ровно")}</div>
              <div class="small" style="color:#b8d4c3">${rating.rank ? `${rating.rank}-е из ${rating.totalClubs} клубов` : "—"}</div>
            </div>
            <div class="sa-kpi">
              <div class="sa-kpi-l">События и дела</div>
              <div class="sa-kpi-v">${stats.totalActions || 0}</div>
              <div class="small sa-num" style="color:#b8d4c3">Обещаний: ${activePromises.length} · пауза: ${stats.daysSinceLastAction || 0} дн.</div>
            </div>
            <div class="sa-kpi">
              <div class="sa-kpi-l">Задачи за 24 часа</div>
              <div class="sa-kpi-v" style="color:${tq.limitReached ? "#fca5a5" : "#fff"}">${tq.used}/${tq.maxPerDay}</div>
              <div class="small sa-num" style="color:#b8d4c3">${resetTargetMs > nowMs ? `Сброс: <span id="comm_kpi_timer">${fmtQuotaTimer(resetTargetMs - nowMs)}</span>` : `Доступно: ${tq.remainingTasks}`}</div>
            </div>
          </div>
        </div>

        <div class="sa-section" style="border-color:${tq.taskUnlocked ? "#86efac" : tq.limitReached ? "#fca5a5" : "#cbd5e1"};background:${tq.taskUnlocked ? "#f7fef9" : tq.limitReached ? "#fffafa" : "#ffffff"}">
          <div class="sa-sec-hdr">
            <span>Допуск на 1 задачу общества (макс. ${tq.maxPerDay} задач за 24 ч)</span>
            <span class="small sa-num" style="padding:3px 9px;border-radius:6px;font-weight:700;background:${adGateBadge.bg};border:1px solid ${adGateBadge.border};color:${adGateBadge.color}">
              ${saEsc(adGateBadge.text)}
            </span>
          </div>
          <div class="small muted" style="line-height:1.45;margin-bottom:10px">
            Для выполнения 1 задачи необходимо посмотреть 2 рекламы Adsgram (одну длинную и одну короткую) и <b>обязательно кликнуть по рекламе</b>. Перерыв между просмотрами 1 блока — <b>2 минуты</b>.
            ${resetTargetMs > nowMs ? ` · Ближайшее обновление слота через <b id="comm_quota_timer" class="sa-num">${fmtQuotaTimer(resetTargetMs - nowMs)}</b>.` : ""}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <button type="button" class="btn sm ${tq.longDone || longInCd ? "alt" : ""}" id="comm_ad_long_btn" ${tq.longDone || tq.limitReached || longInCd ? "disabled" : ""} style="font-variant-numeric:tabular-nums;${tq.longDone ? "border-color:#86efac;background:#f0fdf4;color:#166534;font-weight:700" : ""}">
              ${tq.longDone
                ? "✓ 1. Длинная реклама (клик подтверждён)"
                : tq.limitReached
                  ? "1. Длинная реклама (лимит 5/5)"
                  : longInCd
                    ? `⏳ 1. Длинная реклама (<span id="comm_long_cd">${fmtCdShort(longCdTarget - nowMs)}</span>)`
                    : "▶ 1. Длинная реклама (нужен клик)"}
            </button>
            <button type="button" class="btn sm ${tq.shortDone || shortInCd ? "alt" : ""}" id="comm_ad_short_btn" ${tq.shortDone || tq.limitReached || shortInCd ? "disabled" : ""} style="font-variant-numeric:tabular-nums;${tq.shortDone ? "border-color:#86efac;background:#f0fdf4;color:#166534;font-weight:700" : ""}">
              ${tq.shortDone
                ? "✓ 2. Короткая реклама (клик подтверждён)"
                : tq.limitReached
                  ? "2. Короткая реклама (лимит 5/5)"
                  : shortInCd
                    ? `⏳ 2. Короткая реклама (<span id="comm_short_cd">${fmtCdShort(shortCdTarget - nowMs)}</span>)`
                    : "▶ 2. Короткая реклама (нужен клик)"}
            </button>
          </div>
        </div>

        ${outAct ? `
          <div class="sa-outcome-box" style="background:#f8fbf9;border:1px solid #cbd5e1">
            <div class="row sp" style="gap:8px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <b>Итог события: ${saEsc(outAct.venueName)}</b>
                ${out?.promiseFulfilled ? `<span class="sa-badge-sin sa-sin-heartfelt">Обещание выполнено</span>` : ""}
                ${out?.promiseCreated ? `<span class="sa-badge-sin sa-sin-formal">Новое обещание: ${saEsc(out.promiseCreated.title)}</span>` : ""}
              </div>
              <div class="row" style="gap:10px;align-items:center">
                <button type="button" class="btn alt sm" id="comm_close_outcome" style="white-space:nowrap">Закрыть</button>
              </div>
            </div>
            <div style="font-size:13.5px;line-height:1.45;color:var(--ink)">${saEsc(outAct.reactionText)}</div>
          </div>
        ` : ""}

        ${pendingVisit ? `
          <div class="sa-scene-box">
            <div class="row sp" style="gap:8px;flex-wrap:wrap">
              <div>
                <div class="small" style="font-weight:700;color:#15803d">На месте · ${saEsc(pendingVisit.weekdayLabel)}, ${formatDateRuShort(pendingVisit.activityDate)} · ${saEsc(pendingVisit.venueName)}</div>
                <h3 style="margin:3px 0 0;font-size:18px;color:var(--deep)">${saEsc(pendingVisit.sceneTitle)}</h3>
              </div>
              <button type="button" class="btn alt sm" id="comm_cancel_pending" style="white-space:nowrap">Передумать и вернуться к замыслу</button>
            </div>
            <div style="font-size:14px;line-height:1.55;color:var(--ink);background:#f8fbf9;border:1px solid var(--line);border-radius:9px;padding:12px 14px">
              ${saEsc(pendingVisit.sceneText)}
            </div>
            <div class="small muted" style="line-height:1.45">
              <b>Ваш замысел:</b> «${saEsc(pendingVisit.description)}» ·
              <b>От клуба:</b> ${pendingVisit.participants?.length ? saEsc(pendingVisit.participants.map((p: any) => p.name).join(", ")) : "без заявленных игроков"}${pendingVisit.includeCoach && pendingVisit.coachName ? `, гл. тренер ${saEsc(pendingVisit.coachName)}` : ""}${pendingVisit.aidRub > 0 ? ` · Траты: ${saRub(pendingVisit.aidRub)}` : ""}
            </div>
            <div>
              <label class="sa-field-lbl" for="comm_resolve_text">Как ответите людям и что именно сделаете прямо сейчас?</label>
              <textarea id="comm_resolve_text" class="sa-textarea" rows="3" maxlength="420" placeholder="${saEsc(pendingVisit.scenePromptHint || "Опишите своими словами, что именно сделают представители клуба в этой ситуации…")}">${saEsc(COMM_DRAFT.resolveText)}</textarea>
              <div class="small muted" style="margin-top:4px">${saEsc(pendingVisit.scenePromptHint || "От действий и поведения команды зависит живая реакция людей.")}</div>
            </div>
            <div class="sa-opt-grid">
              <div>
                <label class="sa-field-lbl" for="comm_resolve_aid">Дополнительные траты прямо на месте (₽, необязательно)</label>
                <input id="comm_resolve_aid" type="number" min="0" max="1000000" step="1000" value="${Number(COMM_DRAFT.resolveExtraAidRub || 0)}" style="width:100%" class="sa-num">
              </div>
              <div>
                <label class="sa-field-lbl" for="comm_resolve_promise">Если даёте обещание на будущее (необязательно)</label>
                <div style="display:flex;gap:6px">
                  <input id="comm_resolve_promise" type="text" maxlength="140" value="${saEsc(COMM_DRAFT.resolvePromiseText)}" placeholder="Например: вернёмся через 2 недели с мячами" style="flex:1;min-width:0">
                  <select id="comm_resolve_promise_days" style="width:92px" class="sa-num">
                    ${[7, 14, 21, 30].map((d) => `<option value="${d}" ${Number(COMM_DRAFT.resolvePromiseDays) === d ? "selected" : ""}>${d} дн.</option>`).join("")}
                  </select>
                </div>
              </div>
            </div>
            <div class="row sp" style="gap:10px;flex-wrap:wrap">
              <span class="small muted">Опишите поведение клуба на месте — решение полностью за вами.</span>
              <button type="button" class="btn" id="comm_resolve_btn" style="padding:10px 18px;font-weight:700;white-space:nowrap" ${!tq.taskUnlocked ? "disabled" : ""}>
                ${tq.limitReached
                  ? `Лимит 5/5 за 24 ч`
                  : !tq.taskUnlocked
                    ? `Нужны 2 рекламы с кликом (${tq.adsWatchedCount}/2)`
                    : "Завершить событие →"}
              </button>
            </div>
          </div>
        ` : `
          ${(activePromises.length > 0 || brokenPromises.length > 0) ? `
            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>Обещания и шефство клуба</span>
                <span class="small muted">Дал слово — сдержи до срока, иначе потеряешь уважение</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px">
                ${activePromises.map((p) => {
                  const isMarked = COMM_DRAFT.promiseIdToFulfill === p.id;
                  return `
                    <div class="sa-promise-row" style="${isMarked ? "border-color:#15803d;background:#f0fdf4" : ""}">
                      <div>
                        <div style="font-weight:800;font-size:13.5px;color:var(--deep)">🤝 ${saEsc(p.title)}</div>
                        <div class="small muted sa-num">Место: ${saEsc(p.venueName)} · Срок до ${formatDateRuShort(p.dueDate)} (${p.daysLeft >= 0 ? `осталось ${p.daysLeft} дн.` : "истекает"})</div>
                      </div>
                      <button type="button" class="btn sm ${isMarked ? "alt" : ""}" data-fulfill-promise="${saEsc(p.id)}" style="white-space:nowrap">${isMarked ? "Выбрано ✓" : "Выполнить это обещание →"}</button>
                    </div>
                  `;
                }).join("")}
                ${brokenPromises.slice(0, 3).map((p) => `
                  <div class="sa-promise-row" style="background:#fef2f2;border-color:#fca5a5">
                    <div>
                      <div style="font-weight:700;font-size:13px;color:#991b1b">Не выполнено обещание: ${saEsc(p.title)}</div>
                      <div class="small sa-num" style="color:#7f1d1d">Срок вышел ${formatDateRuShort(p.dueDate)}</div>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <div class="sa-grid-2">
            <div style="display:flex;flex-direction:column;gap:12px">
              <div class="sa-section">
                <div class="sa-sec-hdr">
                  <span>1. Ваше событие</span>
                  <span class="small muted">Свободный сценарий клуба</span>
                </div>
                ${matchedPromise ? `
                  <div class="sa-rule-box" style="background:#f0fdf4;border-color:#86efac;color:#14532d;margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                    <span>🤝 Это событие связано с обещанием: <b>${saEsc(matchedPromise.title)}</b></span>
                    ${COMM_DRAFT.promiseIdToFulfill === matchedPromise.id ? `<button type="button" class="btn alt sm" id="comm_unpin_promise" style="white-space:nowrap">Открепить</button>` : ""}
                  </div>
                ` : ""}
                <div style="display:flex;flex-direction:column;gap:11px">
                  <div>
                    <label class="sa-field-lbl" for="comm_venue">Куда отправляется клуб?</label>
                    <input id="comm_venue" value="${saEsc(COMM_DRAFT.venueName)}" placeholder="Например: Школа №12, городской парк, дворовая площадка, больница, ТРЦ…" maxlength="120" style="width:100%">
                  </div>
                  <div>
                    <label class="sa-field-lbl" for="comm_desc">Что и как именно решите сделать?</label>
                    <textarea id="comm_desc" class="sa-textarea" rows="4" maxlength="420" placeholder="Опишите формат, атмосферу и детали события своими словами…">${saEsc(COMM_DRAFT.description)}</textarea>
                  </div>
                </div>
              </div>

              <div class="sa-section">
                <div class="sa-sec-hdr">
                  <span>2. Дата события</span>
                  <span class="small muted sa-num">Игровая дата: ${formatDateRuShort(hub.currentGameDate)}</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                  ${weekdayBtns.map((d) => {
                    const isSel = d.dateStr === COMM_DRAFT.activityDate;
                    const mark = d.alreadyLogged ? " · занято" : d.isClubMatchday ? " · матч" : "";
                    return `
                      <button type="button" class="sa-preset-btn ${isSel ? "on" : ""}" data-comm-date="${saEsc(d.dateStr)}" ${d.alreadyLogged ? "disabled" : ""}>
                        ${saEsc(d.weekdayShort)} ${formatDateRuShort(d.dateStr).slice(0, 5)}${mark}
                      </button>
                    `;
                  }).join("")}
                </div>
                <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
                  <div>
                    <label class="small muted" style="display:block;margin-bottom:3px">Любая дата (${formatDateRuShort(hub.minAllowedDate)} — ${formatDateRuShort(hub.maxAllowedDate)}):</label>
                    <input id="comm_date_inp" type="date" min="${saEsc(hub.minAllowedDate)}" max="${saEsc(hub.maxAllowedDate)}" value="${saEsc(COMM_DRAFT.activityDate)}" class="sa-num">
                  </div>
                  <div style="flex:1;min-width:220px;padding:9px 11px;border-radius:8px;font-size:12.5px;background:${statusTone.bg};border:1px solid ${statusTone.border};color:${statusTone.color}">
                    ${saEsc(statusTone.text)}
                  </div>
                </div>
              </div>

              <div class="sa-section">
                <div class="sa-sec-hdr">
                  <span>3. Участники, траты и обещание (по желанию)</span>
                  <span class="small muted sa-num">Игроков: ${COMM_DRAFT.playerIds.length}/5</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:11px">
                  <div>
                    <label class="sa-field-lbl">Кто из игроков примет участие (0–5):</label>
                    <div class="sa-roster-grid">
                      ${roster.length ? roster.map((p) => {
                        const on = COMM_DRAFT.playerIds.includes(p.id);
                        return `<button type="button" class="sa-player-btn ${on ? "on" : ""}" data-comm-pid="${saEsc(p.id)}">${saEsc(p.name)}${p.pos ? ` · ${saEsc(p.pos)}` : ""}</button>`;
                      }).join("") : `<span class="small muted">Именная заявка игроков не загружена — вы можете описать состав участников прямо в тексте.</span>`}
                    </div>
                    ${hub.coachName ? `
                      <label style="display:inline-flex;align-items:center;gap:7px;margin-top:8px;font-size:12.5px;cursor:pointer">
                        <input type="checkbox" id="comm_coach_chk" ${COMM_DRAFT.includeCoach ? "checked" : ""} style="accent-color:#0d2f21">
                        <span>Приедет главный тренер <b>${saEsc(hub.coachName)}</b></span>
                      </label>
                    ` : ""}
                  </div>
                  <div class="sa-opt-grid">
                    <div>
                      <label class="sa-field-lbl" for="comm_aid_inp">Бюджет события (₽)</label>
                      <input id="comm_aid_inp" type="number" min="0" max="1000000" step="1000" value="${Number(COMM_DRAFT.aidRub || 0)}" style="width:100%" class="sa-num">
                      <div class="small muted sa-num" style="margin-top:3px">${COMM_DRAFT.aidRub > 0 ? `${saRub(COMM_DRAFT.aidRub)} (${saEur(-aidEur)})` : "0 ₽ — без финансовых затрат"}</div>
                    </div>
                    <div>
                      <label class="sa-field-lbl" for="comm_promise_inp">Дать обещание людям на срок (необязательно)</label>
                      <div style="display:flex;gap:6px">
                        <input id="comm_promise_inp" type="text" maxlength="140" value="${saEsc(COMM_DRAFT.promiseText)}" placeholder="Например: провести мастер-класс через 2 нед." style="flex:1;min-width:0">
                        <select id="comm_promise_days" style="width:86px" class="sa-num">
                          ${[7, 14, 21, 30].map((d) => `<option value="${d}" ${Number(COMM_DRAFT.promiseDays) === d ? "selected" : ""}>${d} дн.</option>`).join("")}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="sa-summary-box">
              <div class="sa-sec-hdr" style="margin-bottom:6px">
                <span>Ваш план события</span>
                <span class="small muted sa-num">${formatDateRuShort(COMM_DRAFT.activityDate)}</span>
              </div>
              <div class="sa-stat-row"><span>Место</span><b id="comm_sum_venue">${saEsc(COMM_DRAFT.venueName.trim() || "Пока не указано")}</b></div>
              <div class="sa-stat-row"><span>День</span><b class="sa-num">${saEsc(dateStatus.weekdayLabel)}${dateStatus.isClubMatchday ? " · день матча" : ""}</b></div>
              <div class="sa-stat-row"><span>От клуба</span><b class="sa-num">${COMM_DRAFT.playerIds.length} игр.${COMM_DRAFT.includeCoach && hub.coachName ? " + тренер" : ""}</b></div>
              ${matchedPromise ? `<div class="sa-stat-row"><span>Обещание</span><b style="color:#15803d">По данному слову</b></div>` : ""}
              ${COMM_DRAFT.promiseText.trim() ? `<div class="sa-stat-row"><span>Новое слово</span><b class="sa-num">На ${COMM_DRAFT.promiseDays} дн.</b></div>` : ""}
              <div class="sa-stat-row"><span>Траты</span><b id="comm_sum_aid" class="sa-num">${COMM_DRAFT.aidRub > 0 ? `${saRub(COMM_DRAFT.aidRub)} (${saEur(-aidEur)})` : "0 ₽"}</b></div>
              <div class="sa-rule-box" style="margin-top:10px">
                На месте возникнет живая ситуация — вы сами решите, как повести себя и отреагировать.
              </div>
              <div style="margin-top:12px">
                <button type="button" class="btn" id="comm_start_btn" style="width:100%;padding:10px 14px;font-weight:700;white-space:nowrap" ${dateStatus.alreadyLogged || !tq.taskUnlocked ? "disabled" : ""}>
                  ${tq.limitReached
                    ? `Лимит задач за 24 ч (${tq.used}/${tq.maxPerDay})`
                    : !tq.taskUnlocked
                      ? `Просмотрите 2 рекламы выше (${tq.adsWatchedCount}/2)`
                      : "Перейти к событию →"}
                </button>
              </div>
            </div>
          </div>
        `}

        <div class="panel">
          <div class="row sp" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
            <h3 style="margin:0">Хроника работы с обществом (${activities.length})</h3>
            <span class="small muted">События клуба и живой отклик горожан</span>
          </div>
          ${activities.length ? `
            <div style="display:flex;flex-direction:column;gap:9px">
              ${activities.map((a) => {
                const isNew = a.id === COMM_DRAFT.lastCreatedId;
                const names = (a.participants || []).map((p: any) => p.name).join(", ");
                const resLine = a.userResolution || a.dilemmaChoiceLabel || "";
                return `
                  <div class="sa-act-item ${isNew ? "highlight" : ""}">
                    <div class="row sp" style="gap:8px;flex-wrap:wrap">
                      <div style="font-weight:800;font-size:14px;color:var(--deep);display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                        <span>${a.icon || "🤝"} ${saEsc(a.venueName)}${a.categoryTitle ? ` · ${saEsc(a.categoryTitle)}` : ""}</span>
                      </div>
                      <div class="small muted sa-num">${saEsc(a.weekdayLabel)}, ${formatDateRuShort(a.activityDate)}${a.aidRub > 0 ? ` · ${saRub(a.aidRub)}` : ""}</div>
                    </div>
                    <div style="font-size:13px;line-height:1.45;color:var(--ink)">${saEsc(a.description)}</div>
                    ${resLine ? `<div class="small" style="color:#334155"><b>На месте:</b> ${saEsc(resLine)}</div>` : ""}
                    ${(names || a.includeCoach) ? `
                      <div class="small" style="color:#334155">
                        <b>От клуба:</b> ${saEsc(names)}${names && a.includeCoach && a.coachName ? ", " : ""}${a.includeCoach && a.coachName ? `гл. тренер ${saEsc(a.coachName)}` : ""}
                      </div>
                    ` : ""}
                    ${a.reactionText ? `
                      <div style="font-size:12.5px;color:#334155;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:7px 10px;line-height:1.4">
                        <b>Отклик людей:</b> ${saEsc(a.reactionText)}
                      </div>
                    ` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          ` : `
            <div class="empty">Клуб ещё не проводил городских событий. Опишите первую инициативу выше.</div>
          `}
        </div>
      </div>
    `;

    container.querySelector("#comm_close_outcome")?.addEventListener("click", () => {
      COMM_DRAFT.lastOutcome = null;
      paintAll();
    });

    container.querySelector("#comm_cancel_pending")?.addEventListener("click", async () => {
      const res = await act(() => api("/club/community/cancel", { teamId: tid }), "Возврат к замыслу");
      if (res?.hub) {
        hub = res.hub;
        pendingVisit = null;
        paintAll();
      }
    });

    container.querySelector("#comm_resolve_text")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.resolveText = ev.target.value;
    });
    container.querySelector("#comm_resolve_aid")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.resolveExtraAidRub = Math.max(0, Math.min(1_000_000, Math.round(Number(ev.target.value || 0))));
    });
    container.querySelector("#comm_resolve_promise")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.resolvePromiseText = ev.target.value;
    });
    container.querySelector("#comm_resolve_promise_days")?.addEventListener("change", (ev: any) => {
      COMM_DRAFT.resolvePromiseDays = Math.max(3, Math.min(30, Math.round(Number(ev.target.value || 14))));
    });

    container.querySelector("#comm_resolve_btn")?.addEventListener("click", async () => {
      if (!pendingVisit) return;
      if (COMM_DRAFT.resolveText.trim().length < 8) {
        if (toast) toast("Напишите своими словами, что именно вы сделаете на месте (минимум 8 символов)", "err");
        return;
      }
      const res = await act(
        () =>
          api("/club/community/resolve", {
            teamId: tid,
            visitId: pendingVisit.id,
            userResolution: COMM_DRAFT.resolveText,
            extraAidRub: COMM_DRAFT.resolveExtraAidRub,
            promiseText: COMM_DRAFT.resolvePromiseText,
            promiseDays: COMM_DRAFT.resolvePromiseDays,
          }),
        ""
      );
      if (res?.hub) {
        COMM_DRAFT.lastOutcome = {
          activity: res.activity,
          promiseCreated: res.promiseCreated,
          promiseFulfilled: res.promiseFulfilled,
        };
        COMM_DRAFT.lastCreatedId = res.activity?.id || "";
        COMM_DRAFT.venueName = "";
        COMM_DRAFT.description = "";
        COMM_DRAFT.promiseText = "";
        COMM_DRAFT.aidRub = 0;
        COMM_DRAFT.promiseIdToFulfill = null;
        COMM_DRAFT.resolveVisitId = "";
        COMM_DRAFT.resolveText = "";
        COMM_DRAFT.resolveExtraAidRub = 0;
        COMM_DRAFT.resolvePromiseText = "";
        clubData.fanRating = res.hub.fanRating;
        if (toast && res.activity) {
          toast("Событие завершено — отклик горожан добавлен в хронику", false);
        }
        onRefresh();
      }
    });

    const wireAdBtn = (btnId: string, blockKey: "community_long" | "community_short", adTitle: string, adSub: string) => {
      const btn = container.querySelector(btnId) as HTMLButtonElement | null;
      if (!btn) return;
      btn.addEventListener("click", async () => {
        if (btn.disabled) return;
        const ext = (window as any).__RPL_EXT__;
        if (!ext?.runAdsgramBlock) {
          if (toast) toast("Модуль рекламы Adsgram ещё не загружен", true);
          return;
        }
        const prevHtml = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = "⏳ Показ рекламы (нужен клик)…";
        try {
          const adRes = await ext.runAdsgramBlock(blockKey, adTitle, adSub, { teamId: tid });
          if (!adRes?.adProof || !adRes?.clicked) {
            btn.disabled = false;
            btn.innerHTML = prevHtml;
            return;
          }
          const cred = await act(
            () => api("/club/community/ad-credit", { teamId: tid, blockKey, adProof: adRes.adProof }),
            ""
          );
          if (cred?.hub) {
            hub = cred.hub;
            pendingVisit = hub.pendingVisit || pendingVisit;
            if (toast) {
              const nextQ = cred.taskQuota || hub.taskQuota;
              toast(
                nextQ?.taskUnlocked
                  ? "Обе рекламы с кликом подтверждены — можно выполнить задачу!"
                  : `Реклама засчитана (${nextQ?.adsWatchedCount || 1}/2). Осталось посмотреть ещё одну рекламу с кликом.`,
                false
              );
            }
            paintAll();
            return;
          }
        } catch (err: any) {
          if (toast) toast(err?.message || "Не удалось подтвердить просмотр рекламы", true);
        }
        btn.disabled = false;
        btn.innerHTML = prevHtml;
      });
    };

    wireAdBtn(
      "#comm_ad_long_btn",
      "community_long",
      "Задача общества (1/2) — Длинная реклама",
      "Досмотрите длинную рекламу и обязательно кликните по объявлению"
    );
    wireAdBtn(
      "#comm_ad_short_btn",
      "community_short",
      "Задача общества (2/2) — Короткая реклама",
      "Досмотрите короткую рекламу и обязательно кликните по объявлению"
    );

    if ((container as any).__commQuotaTimer) {
      clearInterval((container as any).__commQuotaTimer);
      (container as any).__commQuotaTimer = null;
    }

    if (resetTargetMs > nowMs || longInCd || shortInCd) {
      const qTimer = setInterval(() => {
        if (!container.isConnected) {
          clearInterval(qTimer);
          return;
        }
        const nowTick = Date.now();
        if (resetTargetMs > nowMs) {
          const left = resetTargetMs - nowTick;
          const kEl = container.querySelector("#comm_kpi_timer");
          const qEl = container.querySelector("#comm_quota_timer");
          if (left <= 0) {
            clearInterval(qTimer);
            onRefresh();
            return;
          }
          const formatted = fmtQuotaTimer(left);
          if (kEl) kEl.textContent = formatted;
          if (qEl) qEl.textContent = formatted;
        }
        if (longInCd) {
          const leftL = longCdTarget - nowTick;
          const lEl = container.querySelector("#comm_long_cd");
          if (leftL <= 0) {
            clearInterval(qTimer);
            onRefresh();
            return;
          }
          if (lEl) lEl.textContent = fmtCdShort(leftL);
        }
        if (shortInCd) {
          const leftS = shortCdTarget - nowTick;
          const sEl = container.querySelector("#comm_short_cd");
          if (leftS <= 0) {
            clearInterval(qTimer);
            onRefresh();
            return;
          }
          if (sEl) sEl.textContent = fmtCdShort(leftS);
        }
      }, 1000);
      (container as any).__commQuotaTimer = qTimer;
    }

    container.querySelectorAll("[data-fulfill-promise]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = (btn as HTMLElement).dataset.fulfillPromise || "";
        const pr = activePromises.find((x) => x.id === pid);
        if (!pr) return;
        COMM_DRAFT.promiseIdToFulfill = pr.id;
        COMM_DRAFT.venueName = pr.venueName || "";
        paintAll();
      });
    });

    container.querySelector("#comm_unpin_promise")?.addEventListener("click", () => {
      COMM_DRAFT.promiseIdToFulfill = null;
      paintAll();
    });

    container.querySelectorAll("[data-comm-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        COMM_DRAFT.activityDate = (btn as HTMLElement).dataset.commDate || COMM_DRAFT.activityDate;
        paintAll();
      });
    });

    container.querySelector("#comm_date_inp")?.addEventListener("change", (ev: any) => {
      const val = String(ev.target.value || "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        COMM_DRAFT.activityDate = val;
        paintAll();
      }
    });

    container.querySelector("#comm_venue")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.venueName = ev.target.value;
      const el = container.querySelector("#comm_sum_venue");
      if (el) el.textContent = COMM_DRAFT.venueName.trim() || "Пока не указано";
    });

    container.querySelector("#comm_desc")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.description = ev.target.value;
    });

    container.querySelector("#comm_promise_inp")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.promiseText = ev.target.value;
    });

    container.querySelector("#comm_promise_days")?.addEventListener("change", (ev: any) => {
      COMM_DRAFT.promiseDays = Math.max(3, Math.min(30, Math.round(Number(ev.target.value || 14))));
      paintAll();
    });

    container.querySelectorAll("[data-comm-pid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = (btn as HTMLElement).dataset.commPid || "";
        if (!pid) return;
        if (COMM_DRAFT.playerIds.includes(pid)) {
          COMM_DRAFT.playerIds = COMM_DRAFT.playerIds.filter((x) => x !== pid);
        } else {
          if (COMM_DRAFT.playerIds.length >= 5) {
            if (toast) toast("Можно выбрать до 5 игроков для одного выезда", "err");
            return;
          }
          COMM_DRAFT.playerIds.push(pid);
        }
        paintAll();
      });
    });

    container.querySelector("#comm_coach_chk")?.addEventListener("change", (ev: any) => {
      COMM_DRAFT.includeCoach = !!ev.target.checked;
      paintAll();
    });

    container.querySelector("#comm_aid_inp")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.aidRub = Math.max(0, Math.min(1_000_000, Math.round(Number(ev.target.value || 0))));
      const nextEur = Math.round(Number(COMM_DRAFT.aidRub || 0) / Number(hub.rubPerEur || 105));
      const el = container.querySelector("#comm_sum_aid");
      if (el) el.textContent = COMM_DRAFT.aidRub > 0 ? `${saRub(COMM_DRAFT.aidRub)} (${saEur(-nextEur)})` : "0 ₽";
    });

    container.querySelector("#comm_start_btn")?.addEventListener("click", async () => {
      if (COMM_DRAFT.venueName.trim().length < 2) {
        if (toast) toast("Напишите, куда именно отправляется клуб (например, школа, двор или больница)", "err");
        return;
      }
      if (COMM_DRAFT.description.trim().length < 12) {
        if (toast) toast("Опишите своими словами, что именно и как сделает команда (минимум 12 символов)", "err");
        return;
      }
      const res = await act(
        () =>
          api("/club/community/start", {
            teamId: tid,
            promiseIdToFulfill: COMM_DRAFT.promiseIdToFulfill,
            activityDate: COMM_DRAFT.activityDate,
            venueName: COMM_DRAFT.venueName,
            description: COMM_DRAFT.description,
            playerIds: COMM_DRAFT.playerIds,
            includeCoach: COMM_DRAFT.includeCoach,
            aidRub: COMM_DRAFT.aidRub,
            promiseText: COMM_DRAFT.promiseText,
            promiseDays: COMM_DRAFT.promiseDays,
          }),
        ""
      );
      if (res?.pendingVisit) {
        pendingVisit = res.pendingVisit;
        hub = res.hub || hub;
        paintAll();
      }
    });
  };

  paintAll();
}

async function renderClubStadiumTab(
  container: HTMLElement,
  clubData: any,
  onRefresh: () => void,
  preselectFid?: string
) {
  ensureStadiumActStyles();
  const { api, act, fmtD } = getAppBridge();
  const tid = clubData?.team?.id || clubData?.stadiumMatchday?.teamId;
  if (!tid) {
    container.innerHTML = `<div class="panel warn">Клуб не выбран</div>`;
    return;
  }

  let hub = clubData?.stadiumMatchday || null;
  if (!hub && typeof api === "function") {
    container.innerHTML = `<div class="panel"><div class="empty">Загрузка билетов и расписания стадиона…</div></div>`;
    try {
      hub = await api(`/club/matchday-hub?teamId=${encodeURIComponent(tid)}`);
    } catch (err: any) {
      container.innerHTML = `<div class="panel warn">Ошибка загрузки: ${saEsc(err?.message || err)}</div>`;
      return;
    }
  }

  const upcoming: any[] = hub?.upcoming || [];
  if (preselectFid && upcoming.some((u) => u.fixtureId === preselectFid)) {
    SELECTED_CLUB_FID = preselectFid;
  } else if (!SELECTED_CLUB_FID || !upcoming.some((u) => u.fixtureId === SELECTED_CLUB_FID)) {
    const motPending = upcoming.find((u) => u.role === "home" && u.isMatchOfTheTour && !u.forecast?.motCompliant);
    SELECTED_CLUB_FID = (motPending || upcoming[0])?.fixtureId || "";
  }

  const recentSettled: any[] = hub?.recentSettled || [];
  const motPendingCount = Number(hub?.motNeedActionCount || 0);

  const selectedFx = upcoming.find((x) => x.fixtureId === SELECTED_CLUB_FID) || upcoming[0] || null;
  const draft = selectedFx
    ? {
        homeTicketPriceRub: selectedFx.plan.homeTicketPriceRub,
        homeQuotaChoicePct: selectedFx.plan.homeQuotaChoicePct,
        showActivities: [...(selectedFx.plan.showActivities || [])],
        starArtistName: selectedFx.plan.starArtistName || "",
        bannerText: selectedFx.plan.bannerText || "",
        homeOutreach: [...(selectedFx.plan.homeOutreach || [])],
        homeAppealText: selectedFx.plan.homeAppealText || "",
        awayPaymentGuarantee: !!selectedFx.plan.awayPaymentGuarantee,
        awayBuyoutPct: Number(selectedFx.plan.awayBuyoutPct || 0),
        awayResalePriceRub: Number(selectedFx.plan.awayResalePriceRub ?? selectedFx.plan.homeTicketPriceRub),
        awayOutreach: [...(selectedFx.plan.awayOutreach || [])],
        awayAppealText: selectedFx.plan.awayAppealText || "",
      }
    : null;

  const paintEditor = () => {
    const editorHost = container.querySelector("#sa_editor_host") as HTMLElement | null;
    if (!editorHost || !selectedFx || !draft) return;

    const est = computeClientKnownParams(hub, selectedFx, draft);
    const comp = String(selectedFx.comp || "rpl").toLowerCase();
    const lockDisabled = selectedFx.locked ? "disabled" : "";
    const qr = selectedFx.forecast?.quotaRule || {};

    if (selectedFx.role === "home") {
      const defAvgRub = Number(est.defAnchor || hub?.catalog?.defaultTicketPriceRub || (comp === "rpl" ? 1400 : comp === "cup" ? 800 : 500));
      const priceEurText = (est.price / est.rubPerEur).toFixed(est.price < 500 ? 2 : 1).replace(/\.0$/, "");
      const presetPrices = [
        { lbl: `1 € (${est.rubPerEur} ₽)`, val: est.rubPerEur },
        { lbl: "500 ₽", val: 500 },
        { lbl: `Рынок (${saRub(defAvgRub)})`, val: defAvgRub },
        { lbl: "10 000 ₽", val: 10000 },
        { lbl: "50 000 ₽", val: 50000 },
      ];

      editorHost.innerHTML = `
        ${selectedFx.isMatchOfTheTour ? `
          <div class="sa-mot-alert" style="margin-bottom:12px">
            <div style="min-width:0">
              <div style="font-weight:800;font-size:13.5px;color:#92400e">
                ⭐ МАТЧ ТУРА: ${saEsc(selectedFx.matchOfTheTourReason || "Центральная игра тура")}
                ${est.motReady
                  ? `<span style="color:#166534;margin-left:8px">· Шоу-программа готова</span>`
                  : `<span style="color:#991b1b;margin-left:8px">· Требуются обязательные активности (ещё ${est.motNeedActs})</span>`}
              </div>
              <div class="small" style="color:#78350f;margin-top:3px">
                В Матче тура больше внимания ТВ и трибун — по регламенту обязательны предматчевые активности (звезда, огни, плакаты). Если не настроить до старта, лига запустит базовый шоу-пакет.
              </div>
            </div>
            ${!selectedFx.locked ? `<button type="button" class="btn sm" id="sa_btn_mot_pack" style="background:#0d2f21;color:#f0c419;white-space:nowrap">⚡ Включить пакет «Матч тура»</button>` : ""}
          </div>
        ` : ""}

        <div class="sa-grid-2">
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>🎟️ Цена билета на матч (задаёт клуб в ₽ или €) и квота гостей</span>
                <span class="small muted">${saEsc(est.priceLabel)}</span>
              </div>
              <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:8px">
                <div style="flex:1;min-width:190px">
                  <label class="small muted" style="display:block;margin-bottom:4px">Быстрый ползунок (1 – 15 000 ₽):</label>
                  <input id="sa_home_price_range" type="range" min="1" max="15000" step="10" value="${Math.min(15000, Math.max(1, draft.homeTicketPriceRub))}" ${lockDisabled} style="width:100%;accent-color:#0d2f21">
                </div>
                <div style="width:125px">
                  <label class="small muted" style="display:block;margin-bottom:3px">Цена в ₽</label>
                  <input id="sa_home_price" type="number" min="1" max="100000" step="1" value="${draft.homeTicketPriceRub}" ${lockDisabled} style="width:100%;font-weight:800" class="sa-num">
                </div>
                <div style="width:110px">
                  <label class="small muted" style="display:block;margin-bottom:3px">В € (курс ${est.rubPerEur})</label>
                  <input id="sa_home_price_eur" type="number" min="0.01" max="952" step="0.5" value="${priceEurText}" ${lockDisabled} style="width:100%;font-weight:700" class="sa-num">
                </div>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">
                ${presetPrices.map((p) => `<button type="button" class="sa-preset-btn ${Number(est.price) === p.val ? "on" : ""}" data-price-preset="${p.val}" ${lockDisabled}>${saEsc(p.lbl)}</button>`).join("")}
              </div>
              <div class="small muted" style="margin-bottom:6px">
                Среднерыночный ориентир для турнира — <b>${saRub(defAvgRub)}</b> (≈ ${saEur(Math.round(defAvgRub / est.rubPerEur))}). Вы можете поставить любую цену от 1 ₽ до 100 000 ₽.
              </div>

              ${est.isGuaranteedDumpingLoss ? `
                <div class="sa-rule-box" style="background:#fef2f2;border-color:#fca5a5;color:#991b1b;margin-top:6px">
                  <b>Внимание — плановый минус!</b> Даже при полном стадионе максимальная выручка с разовых билетов (${saRub(est.maxPossibleGateAtSelloutRub)}) меньше расходов на базовую организацию матча и шоу (${saRub(est.homeOutlayRub)}). Клуб гарантированно уйдёт в минус.
                </div>
              ` : ""}

              ${est.ratio >= 4.0 ? `
                <div class="sa-rule-box" style="background:#fffbeb;border-color:#fcd34d;color:#92400e;margin-top:6px">
                  <b>Заградительная цена (в ${est.ratio.toFixed(1)}× выше рынка):</b> разовые билеты по такой цене купят буквально пару человек${est.seasonPassHolders > 0 ? `, на трибуны придут в основном владельцы заранее купленных абонементов (${saNum(est.seasonPassHolders)} чел.)` : ""}.
                </div>
              ` : ""}

              <div class="sa-rule-box" style="background:#f0fdf4;border-color:#86efac;color:#14532d;margin-top:8px">
                <b>${saEsc(qr.ruleLabel || (comp === "rpl" ? "РПЛ: квота гостей всегда 7%" : "Кубок / ФНЛ: квота гостей всегда 10%"))}</b><br>
                Домашним болельщикам: <b>${100 - est.effAwayPct}%</b> (${saNum(est.homeQuotaSeats)} мест) · Гостям: <b>${est.effAwayPct}%</b> (${saNum(est.awayQuotaSeats)} мест).
              </div>
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>🎭 Предматчевое шоу и активности на стадионе</span>
                <span class="small muted sa-num">Затраты: <b>${saRub(est.showCostRub)}</b></span>
              </div>
              <div class="sa-opt-grid">
                ${(hub.catalog?.shows || []).map((it: any) => {
                  const on = draft.showActivities.includes(it.id);
                  return `
                    <label class="sa-chk-card ${on ? "on" : ""}">
                      <input type="checkbox" data-show-chk="${saEsc(it.id)}" ${on ? "checked" : ""} ${lockDisabled}>
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:13px">${it.icon} ${saEsc(it.shortTitle)}</div>
                        <div class="small muted" style="line-height:1.35;margin-top:2px">${saEsc(it.description)}</div>
                        <div class="small sa-num" style="margin-top:4px;font-weight:700;color:#0d2f21">
                          Стоимость: ${saRub(it.costRub)}
                        </div>
                      </div>
                    </label>
                  `;
                }).join("")}
              </div>

              ${draft.showActivities.includes("star_concert") ? `
                <div style="margin-top:10px;padding:9px 11px;border-radius:8px;background:#fefce8;border:1px solid #fde047">
                  <label class="small" style="font-weight:700;display:block;margin-bottom:4px">🎤 Кто выступает перед матчем (артист / шоу):</label>
                  <input id="sa_star_artist" value="${saEsc(draft.starArtistName)}" placeholder="Например: Баста, Симфонический оркестр, Сектор Газа трибьют…" maxlength="90" ${lockDisabled} style="width:100%">
                  <div class="row" style="gap:5px;flex-wrap:wrap;margin-top:6px">
                    ${(hub.catalog?.presetArtists || []).map((a: string) => `<button type="button" class="sa-preset-btn" data-artist-pick="${saEsc(a)}" ${lockDisabled}>${saEsc(a)}</button>`).join("")}
                  </div>
                </div>
              ` : ""}

              ${draft.showActivities.includes("banners_tifo") ? `
                <div style="margin-top:8px">
                  <label class="small" style="font-weight:700;display:block;margin-bottom:3px">🚩 Надпись на главном баннере / плакате трибун:</label>
                  <input id="sa_banner_text" value="${saEsc(draft.bannerText)}" placeholder="Например: «Город с тобой! Вперёд к победе!»" maxlength="110" ${lockDisabled} style="width:100%">
                </div>
              ` : ""}
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>📣 Пригласить зрителей на стадион (влияет только на явку и сборы)</span>
                <span class="small muted sa-num">Бюджет акций: <b>${saRub(est.homeOutCost)}</b></span>
              </div>
              <div class="sa-opt-grid">
                ${(hub.catalog?.outreach || []).map((it: any) => {
                  const on = draft.homeOutreach.includes(it.id);
                  return `
                    <label class="sa-chk-card ${on ? "on" : ""}">
                      <input type="checkbox" data-home-out="${saEsc(it.id)}" ${on ? "checked" : ""} ${lockDisabled}>
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:13px">${it.icon} ${saEsc(it.shortTitle)}</div>
                        <div class="small muted" style="line-height:1.35;margin-top:2px">${saEsc(it.description)}</div>
                        <div class="small sa-num" style="margin-top:4px;font-weight:700;color:#15803d">
                          ${it.costRub > 0 ? `Бюджет: ${saRub(it.costRub)}` : "Бесплатно"}
                        </div>
                      </div>
                    </label>
                  `;
                }).join("")}
              </div>
              <div style="margin-top:9px">
                <label class="small" style="font-weight:700;display:block;margin-bottom:3px">Свой призыв к болельщикам (прозвучит в афише и эфире матча):</label>
                <input id="sa_home_appeal" value="${saEsc(draft.homeAppealText)}" placeholder="Например: «Все на стадион! Нам нужна ваша громкая поддержка с первой минуты!»" maxlength="160" ${lockDisabled} style="width:100%">
              </div>
            </div>
          </div>

          <div class="sa-summary-box">
            <div class="sa-sec-hdr" style="margin-bottom:6px">
              <span>📋 Параметры и расходы матча</span>
              <span class="small muted sa-num">${saNum(est.capacity)} мест</span>
            </div>
            <div style="font-size:12.5px;color:#334155;margin-bottom:8px">
              🏟 <b>${saEsc(selectedFx.stadiumName)}</b> · ${saEsc(selectedFx.homeName)} — ${saEsc(selectedFx.awayName)}
            </div>
            <div class="sa-stat-row"><span>Домашние трибуны (${100 - est.effAwayPct}%)</span><b class="sa-num">${saNum(est.homeQuotaSeats)} мест</b></div>
            <div class="sa-stat-row"><span>Гостевая квота (${est.effAwayPct}%)</span><b class="sa-num">${saNum(est.awayQuotaSeats)} мест</b></div>
            ${est.seasonPassHolders > 0 ? `<div class="sa-stat-row"><span>Абонементы на этом матче</span><b class="sa-num" style="color:#15803d">${est.seasonPassAttendees > 0 ? `~${saNum(est.seasonPassAttendees)} из ` : ""}${saNum(est.seasonPassHolders)} чел. (88–95%, билет 0 ₽)</b></div>` : ""}
            <div class="sa-stat-row"><span>Цена разового билета</span><b class="sa-num">${saRub(est.price)} <span class="muted small">(≈ ${priceEurText} €)</span></b></div>
            <div class="sa-stat-row"><span>Базовая организация матча (охрана, арена, коммуналка)</span><b class="sa-num" style="color:#b91c1c">−${saRub(est.homeBaseOrgCostRub)}</b></div>
            <div class="sa-stat-row"><span>Предматчевое шоу (${est.actCount})</span><b class="sa-num" style="${est.showCostRub > 0 ? "color:#b91c1c" : ""}">${est.showCostRub > 0 ? `−${saRub(est.showCostRub)}` : "0 ₽"}</b></div>
            <div class="sa-stat-row"><span>Акции привлечения (${(draft.homeOutreach || []).length})</span><b class="sa-num" style="${est.homeOutCost > 0 ? "color:#b91c1c" : ""}">${est.homeOutCost > 0 ? `−${saRub(est.homeOutCost)}` : "0 ₽"}</b></div>
            <div class="sa-stat-row" style="border-top:2px solid #cbd5e1;margin-top:4px;padding-top:8px">
              <b>Обязательные расходы матча</b>
              <b class="sa-num" style="color:#b91c1c;font-size:14.5px">−${saRub(est.homeOutlayRub)} <span class="muted small">(${saEur(-est.homeOutlayEur)})</span></b>
            </div>
            <div class="sa-rule-box" style="margin-top:10px;background:#f8fafc;border-color:#cbd5e1;color:#334155">
              Посещаемость и чистый баланс определит симуляция матча (сборы от разовых билетов минус базовая организация и шоу). На <b>Народный рейтинг</b> влияет только работа вне поля.
            </div>
            ${draft.awayBuyoutPct > 0 ? `
              <div class="sa-rule-box" style="margin-top:10px;background:#eff6ff;border-color:#93c5fd;color:#1e3a8a">
                🚌 Клуб-гость выкупает <b>${draft.awayBuyoutPct}%</b> сектора (${saNum(est.awayBoughtSeats)} бил.) и продаёт своим фанатам по <b>${saRub(draft.awayResalePriceRub)}</b>.
              </div>
            ` : ""}
            <div style="margin-top:12px">
              ${selectedFx.locked
                ? `<div class="tag" style="width:100%;justify-content:center;background:#fee2e2;color:#991b1b">🔒 ${saEsc(selectedFx.lockReason || "Правки закрыты")}</div>`
                : `<button type="button" class="btn" id="sa_save_home" style="width:100%;padding:10px 14px;font-weight:700">💾 Сохранить цену билета и программу</button>`}
            </div>
          </div>
        </div>
      `;

      const priceInp = editorHost.querySelector("#sa_home_price") as HTMLInputElement | null;
      const priceEurInp = editorHost.querySelector("#sa_home_price_eur") as HTMLInputElement | null;
      const priceRange = editorHost.querySelector("#sa_home_price_range") as HTMLInputElement | null;
      if (priceInp) {
        priceInp.onchange = () => {
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Math.round(Number(priceInp.value || defAvgRub))));
          paintEditor();
        };
      }
      if (priceEurInp) {
        priceEurInp.onchange = () => {
          const eurVal = Math.max(0.01, Math.min(952, Number(priceEurInp.value || 1)));
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Math.round(eurVal * est.rubPerEur)));
          paintEditor();
        };
      }
      if (priceRange) {
        priceRange.onchange = () => {
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Math.round(Number(priceRange.value || defAvgRub))));
          paintEditor();
        };
        priceRange.oninput = () => {
          if (priceInp) priceInp.value = priceRange.value;
          if (priceEurInp) {
            const v = Number(priceRange.value || 0);
            priceEurInp.value = (v / est.rubPerEur).toFixed(v < 500 ? 2 : 1).replace(/\.0$/, "");
          }
        };
      }
      editorHost.querySelectorAll("[data-price-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Number((btn as HTMLElement).dataset.pricePreset || defAvgRub)));
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_btn_mot_pack")?.addEventListener("click", () => {
        for (const id of ["banners_tifo", "lights_pyro", ...(comp === "rpl" || comp === "cup" || comp === "supercup" ? ["star_concert"] : [])]) {
          if (!draft.showActivities.includes(id)) draft.showActivities.push(id);
        }
        if (!draft.homeOutreach.includes("social_appeal")) draft.homeOutreach.push("social_appeal");
        if (!draft.starArtistName) draft.starArtistName = hub.catalog?.presetArtists?.[0] || "Хэдлайнер матча тура";
        paintEditor();
      });
      editorHost.querySelectorAll("[data-show-chk]").forEach((el) => {
        el.addEventListener("change", (ev: any) => {
          const id = (el as HTMLElement).dataset.showChk!;
          if (ev.target.checked) {
            if (!draft.showActivities.includes(id)) draft.showActivities.push(id);
          } else {
            draft.showActivities = draft.showActivities.filter((x: string) => x !== id);
          }
          paintEditor();
        });
      });
      editorHost.querySelectorAll("[data-home-out]").forEach((el) => {
        el.addEventListener("change", (ev: any) => {
          const id = (el as HTMLElement).dataset.homeOut!;
          if (ev.target.checked) {
            if (!draft.homeOutreach.includes(id)) draft.homeOutreach.push(id);
          } else {
            draft.homeOutreach = draft.homeOutreach.filter((x: string) => x !== id);
          }
          paintEditor();
        });
      });
      editorHost.querySelectorAll("[data-artist-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.starArtistName = (btn as HTMLElement).dataset.artistPick || "";
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_star_artist")?.addEventListener("input", (ev: any) => {
        draft.starArtistName = ev.target.value;
      });
      editorHost.querySelector("#sa_banner_text")?.addEventListener("input", (ev: any) => {
        draft.bannerText = ev.target.value;
      });
      editorHost.querySelector("#sa_home_appeal")?.addEventListener("input", (ev: any) => {
        draft.homeAppealText = ev.target.value;
      });
      editorHost.querySelector("#sa_save_home")?.addEventListener("click", async () => {
        const res = await act(
          () =>
            api("/club/stadium/plan", {
              teamId: tid,
              fixtureId: selectedFx.fixtureId,
              homeTicketPriceRub: draft.homeTicketPriceRub,
              homeQuotaChoicePct: draft.homeQuotaChoicePct,
              showActivities: draft.showActivities,
              starArtistName: draft.starArtistName,
              bannerText: draft.bannerText,
              homeOutreach: draft.homeOutreach,
              homeAppealText: draft.homeAppealText,
            }),
          "Цена билетов, расходы и программа матча сохранены!"
        );
        if (res?.hub) {
          clubData.stadiumMatchday = res.hub;
          clubData.fanRating = res.hub.fanRating;
          onRefresh();
        }
      });
    } else {
      const hostPrice = Number(selectedFx.plan?.homeTicketPriceRub || est.price);
      const buyoutPcts = [0, 25, 50, 75, 100];
      const discountRub = est.awayBoughtSeats > 0 ? Math.max(0, hostPrice - est.resalePrice) : 0;

      editorHost.innerHTML = `
        <div class="sa-grid-2">
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>🚌 Гостевой сектор, квота и выкуп билетов (₽)</span>
                <span class="small muted">Средняя цена хозяев: ${saRub(hostPrice)}</span>
              </div>
              <div class="sa-rule-box" style="margin-top:0;margin-bottom:10px">
                <b>${saEsc(qr.ruleLabel || "Гостевая квота")}</b><br>
                <span>${saEsc(qr.ruleExplanation || "")} Вместимость гостевой квоты: <b>${saNum(est.awayQuotaSeats)}</b> мест (${est.effAwayPct}%).</span>
              </div>

              <div style="margin-bottom:10px">
                <div class="small" style="font-weight:700;margin-bottom:5px">Сколько билетов из гостевой квоты выкупит клуб для своих болельщиков:</div>
                <div class="row" style="gap:6px;flex-wrap:wrap">
                  ${buyoutPcts.map((pct) => {
                    return `<button type="button" class="sa-preset-btn ${Number(est.effBuyoutPct) === pct ? "on" : ""}" data-buyout-pct="${pct}" ${lockDisabled}>${pct}% квоты</button>`;
                  }).join("")}
                </div>
              </div>

              ${est.awayBoughtSeats > 0 ? `
                <div style="padding:10px 12px;border-radius:9px;background:#f0fdf4;border:1px solid #86efac">
                  <div class="row sp" style="margin-bottom:4px">
                    <label class="small" style="font-weight:700;color:#14532d">💸 Цена перепродажи своим болельщикам (₽):</label>
                    <b class="sa-num" style="color:#15803d">${saRub(draft.awayResalePriceRub)} ${discountRub > 0 ? `(дешевле на ${saRub(discountRub)}!)` : "(без скидки)"}</b>
                  </div>
                  <input id="sa_away_resale" type="range" min="0" max="${hostPrice}" step="${hostPrice <= 200 ? 1 : 50}" value="${Math.min(hostPrice, Number(draft.awayResalePriceRub || 0))}" ${lockDisabled} style="width:100%;accent-color:#0d2f21">
                  <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
                    <button type="button" class="sa-preset-btn ${draft.awayResalePriceRub === 0 ? "on" : ""}" data-resale-rub="0" ${lockDisabled}>0 ₽ (бесплатный выезд!)</button>
                    <button type="button" class="sa-preset-btn ${draft.awayResalePriceRub === Math.round(hostPrice * 0.5) ? "on" : ""}" data-resale-rub="${Math.round(hostPrice * 0.5)}" ${lockDisabled}>Полцены (${saRub(Math.round(hostPrice * 0.5))})</button>
                    <button type="button" class="sa-preset-btn ${draft.awayResalePriceRub === hostPrice ? "on" : ""}" data-resale-rub="${hostPrice}" ${lockDisabled}>По номиналу (${saRub(hostPrice)})</button>
                  </div>
                </div>
              ` : `<div class="small muted">Выберите долю выкупа выше, чтобы снизить цену билета для своих болельщиков.</div>`}
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>📣 Позвать болельщиков на гостевой выезд</span>
                <span class="small muted sa-num">Затраты: <b>${saRub(est.awayOutCost)}</b></span>
              </div>
              <div class="sa-opt-grid">
                ${(hub.catalog?.outreach || []).map((it: any) => {
                  const on = draft.awayOutreach.includes(it.id);
                  return `
                    <label class="sa-chk-card ${on ? "on" : ""}">
                      <input type="checkbox" data-away-out="${saEsc(it.id)}" ${on ? "checked" : ""} ${lockDisabled}>
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:13px">${it.icon} ${saEsc(it.shortTitle)}</div>
                        <div class="small muted" style="line-height:1.35;margin-top:2px">${saEsc(it.description)}</div>
                        <div class="small sa-num" style="margin-top:4px;font-weight:700;color:#15803d">
                          ${it.costRub > 0 ? `Бюджет: ${saRub(it.costRub)}` : "Бесплатно"}
                        </div>
                      </div>
                    </label>
                  `;
                }).join("")}
              </div>
              <div style="margin-top:9px">
                <label class="small" style="font-weight:700;display:block;margin-bottom:3px">Призыв к выездному сектору:</label>
                <input id="sa_away_appeal" value="${saEsc(draft.awayAppealText)}" placeholder="Например: «Едем в гости! Клуб оплачивает половину билета!»" maxlength="160" ${lockDisabled} style="width:100%">
              </div>
            </div>
          </div>

          <div class="sa-summary-box">
            <div class="sa-sec-hdr"><span>🚌 Условия выездной квоты</span></div>
            <div class="sa-stat-row"><span>Доступно мест гостям (${est.effAwayPct}%)</span><b class="sa-num">${saNum(est.awayQuotaSeats)} мест</b></div>
            <div class="sa-stat-row"><span>Средняя цена билета хозяев</span><b class="sa-num">${saRub(hostPrice)}</b></div>
            <div class="sa-stat-row"><span>Клуб выкупает билетов</span><b class="sa-num">${saNum(est.awayBoughtSeats)} шт. (${saRub(est.awayBuyoutGrossRub)})</b></div>
            <div class="sa-stat-row"><span>Цена для своих болельщиков</span><b class="sa-num" style="color:#15803d">${est.awayBoughtSeats > 0 ? `${saRub(est.resalePrice)}${discountRub > 0 ? ` (−${saRub(discountRub)})` : ""}` : "по номиналу"}</b></div>
            <div class="sa-stat-row"><span>Акции и фан-автобусы</span><b class="sa-num" style="color:#b91c1c">−${saRub(est.awayOutCost)}</b></div>
            <div class="sa-stat-row" style="border-top:2px solid #cbd5e1;margin-top:4px;padding-top:8px">
              <b>Максимальные вложения до возврата</b>
              <b class="sa-num" style="color:${est.awayMaxOutlayRub > 0 ? "#b91c1c" : "#334155"}">${est.awayMaxOutlayRub > 0 ? `−${saRub(est.awayMaxOutlayRub)}` : "0 ₽"} <span class="muted small">(${saEur(-est.awayMaxOutlayEur)})</span></b>
            </div>
            <div class="sa-rule-box" style="margin-top:10px;background:#f8fafc;border-color:#cbd5e1;color:#334155">
              Число выездных болельщиков определит симуляция матча (часть суммы вернётся от перепродажи фанатам по ${saRub(est.resalePrice)}).
            </div>
            <div style="margin-top:12px">
              ${selectedFx.locked
                ? `<div class="tag" style="width:100%;justify-content:center;background:#fee2e2;color:#991b1b">🔒 ${saEsc(selectedFx.lockReason || "Правки закрыты")}</div>`
                : `<button type="button" class="btn" id="sa_save_away" style="width:100%;padding:10px 14px;font-weight:700">💾 Подтвердить выездную квоту и скидку</button>`}
            </div>
          </div>
        </div>
      `;

      editorHost.querySelectorAll("[data-buyout-pct]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.awayBuyoutPct = Number((btn as HTMLElement).dataset.buyoutPct || 0);
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_away_resale")?.addEventListener("input", (ev: any) => {
        draft.awayResalePriceRub = Number(ev.target.value || 0);
        paintEditor();
      });
      editorHost.querySelectorAll("[data-resale-rub]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.awayResalePriceRub = Number((btn as HTMLElement).dataset.resaleRub || 0);
          paintEditor();
        });
      });
      editorHost.querySelectorAll("[data-away-out]").forEach((el) => {
        el.addEventListener("change", (ev: any) => {
          const id = (el as HTMLElement).dataset.awayOut!;
          if (ev.target.checked) {
            if (!draft.awayOutreach.includes(id)) draft.awayOutreach.push(id);
          } else {
            draft.awayOutreach = draft.awayOutreach.filter((x: string) => x !== id);
          }
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_away_appeal")?.addEventListener("input", (ev: any) => {
        draft.awayAppealText = ev.target.value;
      });
      editorHost.querySelector("#sa_save_away")?.addEventListener("click", async () => {
        const res = await act(
          () =>
            api("/club/stadium/away-tickets", {
              teamId: tid,
              fixtureId: selectedFx.fixtureId,
              awayBuyoutPct: draft.awayBuyoutPct,
              awayResalePriceRub: draft.awayResalePriceRub,
              awayOutreach: draft.awayOutreach,
              awayAppealText: draft.awayAppealText,
            }),
          "Выкуп гостевых билетов и призыв болельщиков сохранены!"
        );
        if (res?.hub) {
          clubData.stadiumMatchday = res.hub;
          clubData.fanRating = res.hub.fanRating;
          onRefresh();
        }
      });
    }
  };

  const stState = hub?.seasonTicket || null;
  if (stState && ST_DRAFT.teamId !== tid) {
    ST_DRAFT.teamId = tid;
    ST_DRAFT.priceRub = Number(stState.fairPassAnchorRub || 15000);
    ST_DRAFT.quotaPct = 25;
    ST_DRAFT.includeCup = true;
  }
  const rubPerEurSt = Number(hub?.rubPerEur || 105);

  const stCounterTag = stState
    ? `<span class="tag sa-num" style="background:${stState.launched ? (stState.evaluated ? "#f0fdf4" : "#fffbeb") : stState.rplWindowClosed ? "#fef2f2" : "#eff6ff"};color:${stState.launched ? (stState.evaluated ? "#166534" : "#92400e") : stState.rplWindowClosed ? "#991b1b" : "#1e3a8a"};border-color:${stState.launched ? (stState.evaluated ? "#86efac" : "#fcd34d") : stState.rplWindowClosed ? "#fca5a5" : "#bfdbfe"};font-weight:700">🎫 Продано абонементов: ${stState.launched ? (stState.evaluated ? saNum(stState.campaign?.soldCount) : "на проверке") : "0"}</span>`
    : "";

  container.innerHTML = `
    <div class="sa-wrap">
      ${stState ? `<div id="sa_season_tickets_host"></div>` : ""}

      ${upcoming.length ? `
        <div class="panel" style="padding:12px 14px">
          <div class="row sp" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <div class="small muted" style="font-weight:700">Выберите ближайший матч (дома или на выезде):</div>
            <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
              ${motPendingCount > 0 ? `<span class="small" style="color:#92400e;font-weight:700">⭐ Матчей тура ждёт активности: ${motPendingCount}</span>` : ""}
              ${stCounterTag}
            </div>
          </div>
          <div class="sa-fx-strip">
            ${upcoming.map((u) => `
              <button type="button" class="sa-fx-btn ${u.fixtureId === SELECTED_CLUB_FID ? "on" : ""}" data-select-fx="${saEsc(u.fixtureId)}">
                <div class="row sp" style="gap:6px;margin-bottom:3px">
                  <span class="small" style="font-weight:700;color:${u.role === "home" ? "#166534" : "#1d4ed8"}">${u.role === "home" ? "ДОМА" : "ВЫЕЗД"}</span>
                  ${u.isMatchOfTheTour ? `<span class="small" style="font-weight:700;color:#92400e">⭐ МАТЧ ТУРА</span>` : `<span class="small muted">${saEsc(u.label)}</span>`}
                </div>
                <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                  ${u.role === "home" ? `против ${saEsc(u.oppName)}` : `в гостях у ${saEsc(u.oppName)}`}
                </div>
                <div class="small muted sa-num" style="margin-top:2px">
                  ${fmtD ? fmtD(u.realDate) : saEsc(u.realDate)} · ${saRub(u.plan.homeTicketPriceRub)} · квота ${u.forecast?.quotaRule?.effectiveAwayQuotaPct || 10}%
                </div>
              </button>
            `).join("")}
          </div>
        </div>
        <div id="sa_editor_host"></div>
      ` : `<div class="panel"><div class="empty">Ближайших официальных матчей пока нет.</div></div>`}

      ${recentSettled.length ? `
        <div class="panel">
          <h3 style="margin:0 0 10px">📈 Посещаемость, организация и сборы последних матчей</h3>
          <div class="wrap">
            <table>
              <thead>
                <tr>
                  <th class="l">Матч</th>
                  <th>Счёт</th>
                  <th>Посещаемость</th>
                  <th>Билет</th>
                  <th>Сборы / Чистыми</th>
                  <th class="l">Шоу и атмосфера</th>
                </tr>
              </thead>
              <tbody>
                ${recentSettled.map((r) => {
                  const att = r.attendance || {};
                  const netEur = Number(att.homeNetEur ?? 0);
                  return `
                    <tr>
                      <td class="l"><a href="#/match/${saEsc(r.fixtureId)}"><b>${saEsc(r.homeName)} — ${saEsc(r.awayName)}</b></a><div class="small muted">${saEsc(r.compName)}</div></td>
                      <td class="sa-num"><b>${saEsc(r.score)}</b></td>
                      <td class="sa-num"><b>${saNum(att.total)}</b> <span class="muted small">/ ${saNum(att.capacity)} (${att.pct || 0}%)</span>${Number(att.seasonPassAttendees || 0) > 0 ? `<div class="small muted">в т.ч. аб.: ${saNum(att.seasonPassAttendees)}</div>` : ""}</td>
                      <td class="sa-num">${saRub(att.ticketPriceRub)}</td>
                      <td class="sa-num">
                        ${r.isHome && att.homeNetRub != null
                          ? `<b style="color:${Number(att.homeNetRub) < 0 ? "#b91c1c" : "#15803d"}">${saRub(att.homeNetRub)}</b><div class="small muted">${saEur(netEur)} · баз. ${saRub(att.homeBaseOrgCostRub)}</div>`
                          : `<span class="muted small">Гостевой выезд</span>`}
                      </td>
                      <td class="l">${att.showHighlights ? saEsc(att.showHighlights) : `<span class="muted small">Без шоу-программы</span>`}</td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : ""}
    </div>
  `;

  const paintSeasonTicketsCard = () => {
    const host = container.querySelector("#sa_season_tickets_host") as HTMLElement | null;
    if (!host || !stState) return;

    if (stState.launched && stState.campaign) {
      const c = stState.campaign;
      const isPending =
        stState.status === "pending" ||
        c.status === "pending" ||
        (!c.evaluatedAt && Number(c.soldCount || 0) <= 0 && c.status !== "evaluated");
      const perMatchRub = c.homeLeagueMatchesCount > 0 ? Math.round(c.priceRub / c.homeLeagueMatchesCount) : c.priceRub;

      if (isPending) {
        host.innerHTML = `
          <div class="sa-section" style="border-color:#fcd34d;background:#fffbeb">
            <div class="sa-sec-hdr">
              <span style="color:#92400e">🎫 Сезонные абонементы (${saEsc(c.season)}) — заявка подана <span class="small" style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:2px 8px;border-radius:6px;font-weight:700;margin-left:4px">⏳ Ожидает проверки админа</span></span>
              <span class="small" style="color:#92400e;font-weight:700">1 раз за сезон</span>
            </div>
            <div class="sa-pillar-grid">
              <div class="sa-pillar-box">
                <div class="small muted">Заявленная цена</div>
                <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${saRub(c.priceRub)} <span class="small muted">(≈ ${saRub(perMatchRub)}/матч)</span></div>
              </div>
              <div class="sa-pillar-box">
                <div class="small muted">Выделенная квота</div>
                <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${c.quotaPct}% <span class="small muted">(${saNum(c.maxQuotaSeats)} мест)</span></div>
              </div>
              <div class="sa-pillar-box">
                <div class="small muted">Матчи по карте</div>
                <div class="sa-num" style="font-size:14px;font-weight:800;color:#15803d;margin-top:4px">${c.homeLeagueMatchesCount} игр лиги${c.includeCup ? " + Кубок" : ""}</div>
                <div class="small muted">Билеты 0 ₽ · явка 88–95%</div>
              </div>
              <div class="sa-pillar-box">
                <div class="small muted">Подсчёт покупателей</div>
                <div class="sa-num" style="font-size:14px;font-weight:800;color:#b45309;margin-top:4px">Перед 1-м туром</div>
                <div class="small muted">После проверки ИИ</div>
              </div>
            </div>
            <div class="sa-rule-box" style="margin-top:10px;background:#fff;border-color:#fde68a;color:#78350f">
              ${saEsc(c.demandSummary || "Заявка принята. Перед 1-м туром администратор нажмёт «Проверить абонементы», и ИИ сразу посчитает количество проданных абонементов на весь сезон и зачислит выручку в бюджет клуба.")}
            </div>
          </div>
        `;
        return;
      }

      const fillPct = c.maxQuotaSeats > 0 ? Math.round((c.soldCount / c.maxQuotaSeats) * 100) : 0;
      const isAi = c.evalSource === "ai";
      host.innerHTML = `
        <div class="sa-section">
          <div class="sa-sec-hdr">
            <span>🎫 Сезонные абонементы (${saEsc(c.season)}) — подсчитаны на весь сезон ${isAi ? `<span class="small" style="background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;padding:2px 7px;border-radius:6px;font-weight:700;margin-left:4px">🧠 Подсчитано ИИ</span>` : ""}</span>
            <span class="small sa-num" style="color:#15803d;font-weight:700">+${saRub(c.grossRevenueRub)} (${saEur(c.grossRevenueEur)})</span>
          </div>
          <div class="sa-pillar-grid">
            <div class="sa-pillar-box">
              <div class="small muted">Купили абонемент</div>
              <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${saNum(c.soldCount)} <span class="small muted">/ ${saNum(c.maxQuotaSeats)} (${fillPct}%)</span></div>
            </div>
            <div class="sa-pillar-box">
              <div class="small muted">Цена абонемента</div>
              <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${saRub(c.priceRub)} <span class="small muted">(≈ ${saRub(perMatchRub)}/матч)</span></div>
            </div>
            <div class="sa-pillar-box">
              <div class="small muted">Посещение и билеты</div>
              <div class="sa-num" style="font-size:14px;font-weight:800;color:#15803d;margin-top:4px">88–95% явка · 0 ₽</div>
              <div class="small muted">${c.homeLeagueMatchesCount} игр лиги${c.includeCup ? " + Кубок" : ""}</div>
            </div>
            <div class="sa-pillar-box">
              <div class="small muted">Выделенная квота трибун</div>
              <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${c.quotaPct}% <span class="small muted">домашних мест</span></div>
            </div>
          </div>
          <div class="sa-rule-box" style="margin-top:10px;background:#f0fdf4;border-color:#86efac;color:#14532d">
            <div>${saEsc(c.demandSummary)}</div>
            ${c.audienceNote ? `<div class="small" style="margin-top:4px;color:#166534;font-weight:600">${saEsc(c.audienceNote)}</div>` : ""}
            <div class="small" style="margin-top:4px;color:#166534">Число владельцев зафиксировано на весь сезон (настройка 1 раз до старта РПЛ). На домашние матчи приходят 88–95% владельцев карт, билеты для них бесплатные (0 ₽).</div>
          </div>
        </div>
      `;
      return;
    }

    if (stState.rplWindowClosed) {
      host.innerHTML = `
        <div class="sa-section" style="border-color:#fca5a5;background:#fef2f2">
          <div class="sa-sec-hdr">
            <span style="color:#991b1b">🔒 Сезонные абонементы (${saEsc(stState.season)}) — настройка закрыта</span>
            <span class="small" style="color:#991b1b;font-weight:700">Окно до 1-го матча РПЛ истекло</span>
          </div>
          <div class="sa-rule-box" style="margin-top:4px;background:#fff;border-color:#fecaca;color:#7f1d1d">
            ${saEsc(stState.rplWindowReason || "Настройка сезонного абонемента доступна 1 раз за сезон и строго до первого матча РПЛ.")}
            В следующем сезоне вы сможете запустить продажу абонементов до старта 1-го тура РПЛ — нейросеть сразу рассчитает число покупателей.
          </div>
        </div>
      `;
      return;
    }

    const homeMatchCnt = Math.max(1, Number(stState.remainingHomeLeagueMatches || stState.totalHomeLeagueMatches || 15));
    const maxQuotaSeats = Math.max(10, Math.round(Number(stState.homeQuotaSeats || 1000) * (ST_DRAFT.quotaPct / 100)));
    const stEurText = (ST_DRAFT.priceRub / rubPerEurSt).toFixed(ST_DRAFT.priceRub < 500 ? 2 : 1).replace(/\.0$/, "");
    const perMatchEqRub = Math.round(ST_DRAFT.priceRub / homeMatchCnt);
    const fairPassAnchor = Number(stState.fairPassAnchorRub || 15000);
    const stRatio = ST_DRAFT.priceRub / Math.max(200, fairPassAnchor);
    const firstRplInfo = stState.firstRplMatchLabel
      ? `Первый матч РПЛ: ${saEsc(stState.firstRplMatchLabel)}${stState.firstRplMatchDate ? ` (${formatDateRuShort(stState.firstRplMatchDate)}${stState.firstRplMatchTime ? ` ${saEsc(stState.firstRplMatchTime)}` : ""})` : ""}`
      : "До старта 1-го тура РПЛ";

    host.innerHTML = `
      <div class="sa-section">
        <div class="sa-sec-hdr">
          <span>🎫 Сезонные абонементы (1 раз за сезон · до первого матча РПЛ)</span>
          <span class="small muted sa-num">Ориентир: ${saRub(fairPassAnchor)} (≈ ${saEur(Math.round(fairPassAnchor / rubPerEurSt))})</span>
        </div>
        <div class="sa-rule-box" style="margin-top:0;margin-bottom:12px;background:#eff6ff;border-color:#93c5fd;color:#1e3a8a">
          <b>Правила абонементов:</b> настроить можно <b>только 1 раз за сезон</b> и строго <b>до первого матча РПЛ</b> (${firstRplInfo}). Перед 1-м туром администратор проверит поданные абонементы, и <b>ИИ сразу посчитает</b> число покупателей на весь сезон — обычно на домашние матчи приходят <b>88–95% владельцев</b> (кто-то может заболеть, иметь дела или пропустить неяркий матч), а билеты на игры для них <b>бесплатные (0 ₽)</b>.
        </div>
        <div class="sa-grid-2" style="align-items:start">
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">
              <div style="width:140px">
                <label class="small muted" style="display:block;margin-bottom:3px">Цена абонемента (₽)</label>
                <input id="st_price_rub" type="number" min="1" max="500000" step="50" value="${ST_DRAFT.priceRub}" style="width:100%;font-weight:800" class="sa-num">
              </div>
              <div style="width:115px">
                <label class="small muted" style="display:block;margin-bottom:3px">В € (курс ${rubPerEurSt})</label>
                <input id="st_price_eur" type="number" min="0.01" max="4760" step="1" value="${stEurText}" style="width:100%;font-weight:700" class="sa-num">
              </div>
              <div style="flex:1;min-width:170px">
                <div class="row sp small muted" style="margin-bottom:3px">
                  <span>Квота мест под абонементы</span>
                  <b id="st_quota_lbl" class="sa-num">${ST_DRAFT.quotaPct}% (${saNum(maxQuotaSeats)} мест)</b>
                </div>
                <input id="st_quota_pct" type="range" min="5" max="${stState.maxAllowedQuotaPct || 55}" step="1" value="${ST_DRAFT.quotaPct}" style="width:100%;accent-color:#0d2f21">
              </div>
            </div>

            <div class="row" style="gap:6px;flex-wrap:wrap">
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === rubPerEurSt ? "on" : ""}" data-st-preset="${rubPerEurSt}">1 € (${rubPerEurSt} ₽)</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === Math.round(fairPassAnchor * 0.7 / 100) * 100 ? "on" : ""}" data-st-preset="${Math.round(fairPassAnchor * 0.7 / 100) * 100}">Скидка 30%</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === fairPassAnchor ? "on" : ""}" data-st-preset="${fairPassAnchor}">Рыночная (${saRub(fairPassAnchor)})</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === fairPassAnchor * 3 ? "on" : ""}" data-st-preset="${fairPassAnchor * 3}">Премиум ×3</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === 150000 ? "on" : ""}" data-st-preset="150000">150 000 ₽</button>
            </div>

            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer">
              <input type="checkbox" id="st_include_cup" ${ST_DRAFT.includeCup ? "checked" : ""} style="accent-color:#0d2f21">
              <span>Включить в абонемент домашние матчи Кубка России (повышает спрос болельщиков)</span>
            </label>
          </div>

          <div style="background:#f8fbf9;border:1px solid #cce0d2;border-radius:9px;padding:12px 14px;display:flex;flex-direction:column;gap:6px">
            <div class="sa-stat-row"><span>Домашних игр лиги в сезоне</span><b class="sa-num">${homeMatchCnt}</b></div>
            <div class="sa-stat-row"><span>Удельная цена 1 матча по карте</span><b class="sa-num">${saRub(perMatchEqRub)}</b></div>
            <div class="sa-stat-row"><span>Разовый билет владельцу абонемента</span><b class="sa-num" style="color:#15803d">Бесплатно (0 ₽)</b></div>
            <div class="sa-stat-row"><span>Базовая организация 1 матча арены</span><b class="sa-num" style="color:#b91c1c">−${saRub(stState.baseOrgPerMatchRub)}</b></div>
            ${stRatio <= 0.16 ? `<div class="small" style="color:#991b1b;font-weight:700">По символической цене квоту выкупят мгновенно, но выручка не покроет расходы матчей.</div>` : stRatio >= 4.0 ? `<div class="small" style="color:#92400e;font-weight:700">Завышенная цена отпугнёт фанатов — купят считанные единицы.</div>` : `<div class="small muted">После проверки администратором перед 1-м туром ИИ посчитает продажи на весь сезон и сразу зачислит выручку на счёт клуба.</div>`}
            <button type="button" class="btn" id="st_launch_btn" style="width:100%;margin-top:4px;padding:9px 12px;font-weight:700">🎫 Подать настройки абонементов на сезон</button>
          </div>
        </div>
      </div>
    `;

    host.querySelector("#st_price_rub")?.addEventListener("change", (ev: any) => {
      ST_DRAFT.priceRub = Math.max(1, Math.min(500_000, Math.round(Number(ev.target.value || fairPassAnchor))));
      paintSeasonTicketsCard();
    });
    host.querySelector("#st_price_eur")?.addEventListener("change", (ev: any) => {
      const eur = Math.max(0.01, Math.min(4760, Number(ev.target.value || 1)));
      ST_DRAFT.priceRub = Math.max(1, Math.min(500_000, Math.round(eur * rubPerEurSt)));
      paintSeasonTicketsCard();
    });
    const quotaInp = host.querySelector("#st_quota_pct") as HTMLInputElement | null;
    if (quotaInp) {
      quotaInp.oninput = () => {
        const pct = Math.max(5, Math.min(stState.maxAllowedQuotaPct || 55, Math.round(Number(quotaInp.value || 25))));
        ST_DRAFT.quotaPct = pct;
        const lbl = host.querySelector("#st_quota_lbl");
        const seats = Math.max(10, Math.round(Number(stState.homeQuotaSeats || 1000) * (pct / 100)));
        if (lbl) lbl.textContent = `${pct}% (${saNum(seats)} мест)`;
      };
      quotaInp.onchange = () => paintSeasonTicketsCard();
    }
    host.querySelector("#st_include_cup")?.addEventListener("change", (ev: any) => {
      ST_DRAFT.includeCup = !!ev.target.checked;
      paintSeasonTicketsCard();
    });
    host.querySelectorAll("[data-st-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ST_DRAFT.priceRub = Math.max(1, Math.min(500_000, Number((btn as HTMLElement).dataset.stPreset || fairPassAnchor)));
        paintSeasonTicketsCard();
      });
    });
    const launchBtn = host.querySelector("#st_launch_btn") as HTMLButtonElement | null;
    launchBtn?.addEventListener("click", async () => {
      if (launchBtn.disabled) return;
      const origText = launchBtn.textContent || "";
      launchBtn.disabled = true;
      launchBtn.textContent = "⏳ Отправка заявки на сезон…";
      try {
        const res = await act(
          () =>
            api("/club/stadium/season-tickets", {
              teamId: tid,
              priceRub: ST_DRAFT.priceRub,
              quotaPct: ST_DRAFT.quotaPct,
              includeCup: ST_DRAFT.includeCup,
            }),
          "Заявка на абонементы подана! Перед 1-м туром админ проверит заявки, и ИИ посчитает продажи."
        );
        if (res?.hub) {
          clubData.stadiumMatchday = res.hub;
          clubData.fanRating = res.hub.fanRating;
          onRefresh();
        }
      } finally {
        if (launchBtn.isConnected) {
          launchBtn.disabled = false;
          launchBtn.textContent = origText;
        }
      }
    });
  };

  paintSeasonTicketsCard();

  container.querySelectorAll("[data-select-fx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      SELECTED_CLUB_FID = (btn as HTMLElement).dataset.selectFx || "";
      renderClubStadiumTab(container, clubData, onRefresh, SELECTED_CLUB_FID);
    });
  });

  if (selectedFx && draft) paintEditor();
}

function renderMatchdaySummaryStrip(matchData: any): string {
  ensureStadiumActStyles();
  const f = matchData?.fixture;
  if (!f || f.intraSquad) return "";
  const att = matchData?.attendance || f?.attendance || null;
  const sp = matchData?.stadiumPlan || null;
  if (!att && !sp) return "";

  if (att && (att.total != null || att.totalAttendance != null) && (Number(att.total ?? att.totalAttendance) > 0 || att.homeNetRub != null)) {
    const total = att.total ?? att.totalAttendance ?? 0;
    const pct = att.pct ?? att.fillPct ?? 0;
    const stPass = Number(att.seasonPassAttendees || 0);
    const hasFinance = att.homeNetRub != null;
    const netPos = Number(att.homeNetRub || 0) >= 0;
    return `
      <div class="sa-match-strip">
        <div class="sa-match-strip-top">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span style="font-weight:800;color:var(--deep)">👥 Посещаемость: <span class="sa-num">${saNum(total)} / ${saNum(att.capacity)}</span> (${pct}%)${stPass > 0 ? ` <span class="small muted">(в т.ч. ${saNum(stPass)} по абонементам — билет 0 ₽)</span>` : ""}</span>
            <span>·</span>
            <span>🚌 Гостевых болельщиков: <b class="sa-num">${saNum(att.awayFans)}</b> <span class="muted small">(квота ${att.awayQuotaPct || 10}%)</span></span>
            <span>·</span>
            <span>🎟️ Билет: <b class="sa-num">${saRub(att.ticketPriceRub)}</b>${att.awayBuyoutPct > 0 && att.awayResalePriceRub < att.ticketPriceRub ? ` <span class="small" style="color:#15803d">(выездным фанатам по ${saRub(att.awayResalePriceRub)})</span>` : ""}</span>
          </div>
          ${att.recordBroken ? `<span class="small" style="color:#713f12;font-weight:800">🏆 Рекорд арены!</span>` : ""}
        </div>
        ${hasFinance ? `
          <div class="small sa-num" style="color:#334155">
            💰 Разовые сборы: <b>${saRub(att.homeGateRevenueRub)}</b> · Базовая орг. матча: <b style="color:#b91c1c">−${saRub(att.homeBaseOrgCostRub)}</b> · Итог арены: <b style="color:${netPos ? "#15803d" : "#b91c1c"}">${saRub(att.homeNetRub)} (${saEur(att.homeNetEur)})</b>
          </div>
        ` : ""}
        ${att.showHighlights ? `<div class="small" style="color:#0d2f21">🎭 <b>Шоу перед матчем:</b> ${saEsc(att.showHighlights)}</div>` : ""}
        ${att.atmosphereLabel ? `<div class="small muted">📢 ${saEsc(att.atmosphereLabel)}</div>` : ""}
      </div>
    `;
  }

  if (sp && sp.totalAttendance != null && Number(sp.totalAttendance) > 0) {
    const pct = sp.fillPct ?? 0;
    return `
      <div class="sa-match-strip">
        <div class="sa-match-strip-top">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px">
            <span style="font-weight:800;color:var(--deep)">👥 На трибунах: <span class="sa-num">${saNum(sp.totalAttendance)} / ${saNum(sp.capacity)}</span> (${pct}%)</span>
            <span>·</span>
            <span>🚌 Гостевой сектор: <b class="sa-num">${saNum(sp.awayFans)}</b> <span class="muted small">(квота ${sp.effectiveAwayQuotaPct}%)</span></span>
            <span>·</span>
            <span>🎟️ Билет: <b class="sa-num">${saRub(sp.homeTicketPriceRub)}</b></span>
          </div>
          ${sp.isMatchOfTheTour ? `<span class="small" style="color:#92400e;font-weight:700">⭐ Шоу-программа Матча тура</span>` : ""}
        </div>
        ${sp.showHighlights ? `<div class="small" style="color:#0d2f21">🎭 <b>Программа на арене:</b> ${saEsc(sp.showHighlights)}</div>` : ""}
        ${sp.atmosphereLabel ? `<div class="small muted">📢 ${saEsc(sp.atmosphereLabel)}</div>` : ""}
      </div>
    `;
  }

  return `
    <div class="sa-match-strip">
      <div class="sa-match-strip-top">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px">
          <span>🏟 Вместимость: <b class="sa-num">${saNum(sp.capacity)}</b> мест</span>
          <span>·</span>
          <span>🎟️ Средний билет: <b class="sa-num">${saRub(sp.homeTicketPriceRub)}</b></span>
          ${Number(sp.seasonPassHolders || 0) > 0 ? `<span>·</span><span>🎫 Абонементы: <b class="sa-num">${saNum(sp.seasonPassHolders)}</b> (билет 0 ₽)</span>` : ""}
          <span>·</span>
          <span>🚌 Квота гостей: <b>${sp.effectiveAwayQuotaPct}%</b> (до <b class="sa-num">${saNum(sp.awayQuotaSeats)}</b> мест)${sp.awayBuyoutPct > 0 && sp.awayResalePriceRub < sp.homeTicketPriceRub ? ` · <span style="color:#15803d">выкуп клуба по ${saRub(sp.awayResalePriceRub)}</span>` : ""}</span>
        </div>
        ${sp.isMatchOfTheTour ? `<span class="small" style="color:#92400e;font-weight:700">⭐ Шоу-программа Матча тура</span>` : ""}
      </div>
      ${sp.showHighlights ? `<div class="small" style="color:#0d2f21">🎭 <b>Программа на арене:</b> ${saEsc(sp.showHighlights)}</div>` : ""}
      ${sp.homeAppealText || sp.awayAppealText ? `<div class="small muted">📣 ${sp.homeAppealText ? `Хозяева: «${saEsc(sp.homeAppealText)}»` : ""}${sp.homeAppealText && sp.awayAppealText ? " · " : ""}${sp.awayAppealText ? `Гости: «${saEsc(sp.awayAppealText)}»` : ""}</div>` : ""}
    </div>
  `;
}

async function renderPeoplesRatingPanel(container: HTMLElement) {
  ensureStadiumActStyles();
  const { api } = getAppBridge();
  container.innerHTML = `<div class="panel"><div class="empty">Загрузка Народного рейтинга клубов…</div></div>`;

  let data: any;
  try {
    data = await api("/stadium/peoples-rating");
  } catch (err: any) {
    container.innerHTML = `<div class="panel warn">Не удалось загрузить рейтинг: ${saEsc(err?.message || err)}</div>`;
    return;
  }

  const fullList: any[] = data?.leaderboard || [];
  const activeCount = fullList.filter((x) => (x.stats?.totalActions || 0) > 0).length;

  const drawTable = () => {
    const q = PR_SEARCH_Q.trim().toLowerCase();
    const filtered = fullList.filter((r) => {
      if (PR_FILTER_COMP && r.comp !== PR_FILTER_COMP) return false;
      if (PR_ONLY_ACTIVE && !(r.stats?.totalActions > 0)) return false;
      if (
        q &&
        !String(r.teamName || "").toLowerCase().includes(q) &&
        !String(r.city || "").toLowerCase().includes(q) &&
        !String(r.stadiumName || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const box = container.querySelector("#pr_table_host") as HTMLElement | null;
    if (!box) return;
    if (!filtered.length) {
      box.innerHTML = `<div class="panel"><div class="empty">Клубы по фильтру не найдены.</div></div>`;
      return;
    }

    box.innerHTML = `
      <div class="panel wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th class="l">Клуб</th>
              <th class="l">Лига / Город</th>
              <th>Народный рейтинг</th>
              <th>Событий вне поля</th>
              <th>Участие состава</th>
              <th class="l">Последнее событие</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((r, idx) => {
              const st = r.stats || {};
              const last = st.lastActivity || null;
              const isOpen = PR_EXPANDED_TID === r.teamId;
              const logs: any[] = r.recentLogs || [];
              return `
                <tr data-pr-row="${saEsc(r.teamId)}" style="cursor:pointer">
                  <td class="pos sa-num">${idx + 1}</td>
                  <td class="l">
                    <a href="#/team/${saEsc(r.teamId)}" class="t-cell" style="text-decoration:none;color:inherit" onclick="event.stopPropagation()">
                      ${r.logo ? `<img class="t-logo" src="${saEsc(r.logo)}" alt=""/>` : ""}
                      <b>${saEsc(r.teamName)}</b>
                    </a>
                  </td>
                  <td class="l">
                    <div class="small" style="font-weight:700">${saEsc(r.compName)}</div>
                    <div class="small muted">${saEsc(r.city || r.stadiumName || "—")}</div>
                  </td>
                  <td>
                    <div class="sa-nr-pill-track">
                      <b class="sa-num" style="font-size:15px;color:${r.score >= 65 ? "#15803d" : r.score >= 35 ? "#0d2f21" : "#b91c1c"}">${r.score}</b>
                      <span class="small muted">/100</span>
                    </div>
                    <div class="sa-bar-track"><div class="sa-bar-fill" style="width:${r.score}%;${r.trend === "falling" || r.trend === "decaying" ? "background:linear-gradient(90deg,#dc2626,#991b1b)" : ""}"></div></div>
                    <div class="small sa-num" style="color:${r.trend === "falling" || r.trend === "decaying" ? "#b91c1c" : r.trend === "rising" ? "#15803d" : "#64748b"};margin-top:2px;font-weight:700">
                      ${saEsc(r.trendLabel || "Ровно")}
                    </div>
                  </td>
                  <td class="sa-num">
                    <b>${st.totalActions || 0}</b>
                    <div class="small muted">${st.daysSinceLastAction ? `пауза ${st.daysSinceLastAction} дн.` : st.totalActions ? "активно" : "нет дел"}</div>
                  </td>
                  <td class="sa-num">
                    <b>${st.playersParticipatedTotal || 0} игр.</b>
                    <div class="small muted">${st.fulfilledPromisesCount ? `сдержано: ${st.fulfilledPromisesCount}` : st.brokenPromisesCount ? `не выполнено: ${st.brokenPromisesCount}` : "—"}</div>
                  </td>
                  <td class="l">
                    ${last ? `
                      <div class="small" style="font-weight:700;color:var(--deep)">${last.icon || "🤝"} ${saEsc(last.categoryTitle)} · ${saEsc(last.venueName)}</div>
                      <div class="small muted sa-num">${saEsc(last.weekdayShort)}, ${formatDateRuShort(last.activityDate)}</div>
                    ` : `<span class="small muted">Нет событий</span>`}
                  </td>
                </tr>
                ${isOpen ? `
                  <tr class="sa-pr-detail-row">
                    <td colspan="7" class="l">
                      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px">
                        <div class="small" style="color:#0d2f21;font-weight:700">
                          Последние события клуба вне поля (${logs.length})
                        </div>
                        <a href="#/team/${saEsc(r.teamId)}" class="small" style="font-weight:700;color:#15803d">Открыть профиль клуба →</a>
                      </div>
                      ${logs.length ? `
                        <div style="display:flex;flex-direction:column;gap:6px">
                          ${logs.map((lg) => `
                              <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:8px 10px">
                                <div class="row sp" style="gap:8px;flex-wrap:wrap">
                                  <span class="small" style="font-weight:700">${saEsc(lg.label)}</span>
                                </div>
                                ${lg.reactionText ? `<div class="small muted" style="margin-top:3px">${saEsc(lg.reactionText)}</div>` : ""}
                              </div>
                            `).join("")}
                        </div>
                      ` : `<div class="small muted">Клуб ещё не проводил городских событий вне поля.</div>`}
                    </td>
                  </tr>
                ` : ""}
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    box.querySelectorAll("[data-pr-row]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const tid = (tr as HTMLElement).dataset.prRow || "";
        PR_EXPANDED_TID = PR_EXPANDED_TID === tid ? "" : tid;
        drawTable();
      });
    });
  };

  const comps = [
    ["", "Все лиги"],
    ["rpl", "РПЛ"],
    ["fnl", "ФНЛ"],
    ["2la_gold", "2Л-А Золото"],
    ["2la_silver", "2Л-А Серебро"],
    ["media", "Медиалига"],
  ];

  container.innerHTML = `
    <div class="sa-wrap">
      <div class="sa-hero">
        <div style="flex:1;min-width:260px">
          <div style="font-size:11px;letter-spacing:.4px;color:#f0c419;font-weight:700">Активность вне поля и работа с обществом</div>
          <h2 style="margin:4px 0 6px;color:#fff;text-wrap:balance">🔥 Народный рейтинг клубов</h2>
          <div style="font-size:12.5px;color:#d6e8dc;max-width:700px;line-height:1.5">
            Отражает отношение болельщиков и жителей города к клубу за пределами футбольного поля: реальные дела, социальные инициативы, участие команды и живой отклик людей.
          </div>
        </div>
        ${fullList[0] ? `
          <div class="sa-kpi" style="min-width:205px">
            <div class="sa-kpi-l">Лидер Народного рейтинга</div>
            <div class="sa-kpi-v" style="font-size:15px;color:#f0c419">${saEsc(fullList[0].teamName)}</div>
            <div class="small sa-num" style="color:#d6e8dc">${fullList[0].score}/100 · событий: ${fullList[0].stats?.totalActions || 0}</div>
          </div>
        ` : ""}
      </div>

      <div class="panel" style="padding:12px 14px">
        <div class="row sp" style="gap:10px;flex-wrap:wrap">
          <div class="row" style="gap:6px;flex-wrap:wrap">
            ${comps.map(([id, lbl]) => `<button type="button" class="btn sm ${PR_FILTER_COMP === id ? "" : "alt"}" data-pr-comp="${id}" style="white-space:nowrap">${lbl}</button>`).join("")}
            <button type="button" class="btn sm ${PR_ONLY_ACTIVE ? "" : "alt"}" id="pr_only_active" style="white-space:nowrap">С акциями (${activeCount})</button>
          </div>
          <input id="pr_search" value="${saEsc(PR_SEARCH_Q)}" placeholder="🔍 Поиск клуба или города…" style="min-width:210px">
        </div>
      </div>

      <div id="pr_table_host"></div>
    </div>
  `;

  drawTable();
  container.querySelectorAll("[data-pr-comp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      PR_FILTER_COMP = (btn as HTMLElement).dataset.prComp || "";
      renderPeoplesRatingPanel(container);
    });
  });
  container.querySelector("#pr_only_active")?.addEventListener("click", () => {
    PR_ONLY_ACTIVE = !PR_ONLY_ACTIVE;
    renderPeoplesRatingPanel(container);
  });
  container.querySelector("#pr_search")?.addEventListener("input", (ev: any) => {
    PR_SEARCH_Q = ev.target.value;
    drawTable();
  });
}

async function renderPeoplesRatingPage(container: HTMLElement) {
  await renderPeoplesRatingPanel(container);
}

async function fetchTeamRatingBadge(teamId: string) {
  const { api } = getAppBridge();
  if (!api || !teamId) return null;
  try {
    const data = await api("/stadium/peoples-rating");
    const list: any[] = data?.leaderboard || [];
    const idx = list.findIndex((x) => x.teamId === teamId);
    if (idx < 0) return null;
    return { rank: idx + 1, total: list.length, ...list[idx] };
  } catch {
    return null;
  }
}

async function renderAdminSeasonTicketsPanel(
  host: HTMLElement,
  opts?: { compact?: boolean; onEvaluated?: (res: any) => void }
) {
  if (!host || !host.isConnected) return;
  ensureStadiumActStyles();
  const { api, act } = getAppBridge();
  if (!api) return;

  host.innerHTML = `<div class="panel"><div class="small muted">Загрузка заявок на сезонные абонементы…</div></div>`;

  let data: any;
  try {
    data = await api("/admin/stadium/season-tickets");
  } catch (err: any) {
    host.innerHTML = `<div class="panel warn">Не удалось загрузить заявки на абонементы: ${saEsc(err?.message || err)}</div>`;
    return;
  }
  if (!host.isConnected) return;

  const items: any[] = data?.items || [];
  const pendingCount = Number(data?.pendingCount || 0);
  const evaluatedCount = Number(data?.evaluatedCount || 0);
  const totalSubmitted = Number(data?.totalSubmitted || 0);

  if (opts?.compact && totalSubmitted === 0 && data?.rplWindowClosed) {
    host.innerHTML = "";
    return;
  }

  host.innerHTML = `
    <div class="panel" style="border-color:${pendingCount > 0 ? "#f59e0b" : "#cce0d2"};background:${pendingCount > 0 ? "#fffbeb" : "#fff"}">
      <div class="row sp" style="gap:12px;flex-wrap:wrap;align-items:center">
        <div style="flex:1;min-width:240px">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <h3 style="margin:0;font-size:16px">🎫 Проверка сезонных абонементов (${saEsc(data?.season || "")})</h3>
            ${pendingCount > 0
              ? `<span class="tag" style="background:#fef3c7;color:#92400e;border-color:#f59e0b;font-weight:700">Ожидают проверки: ${pendingCount}</span>`
              : evaluatedCount > 0
                ? `<span class="tag" style="background:#dcfce7;color:#166534;border-color:#86efac;font-weight:700">Все проверены (${evaluatedCount})</span>`
                : `<span class="tag" style="background:#f1f5f9;color:#475569">Заявок пока нет</span>`}
          </div>
          <div class="small muted" style="margin-top:4px;line-height:1.45">
            Клубы настраивают абонементы 1 раз до старта РПЛ. Нажмите «Проверить абонементы», чтобы ИИ сразу один раз посчитал количество покупателей для всех поданных клубов на весь сезон и зачислил выручку (дальше на матчи ходят 88–95% владельцев с бесплатным билетом 0 ₽).
          </div>
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
          ${pendingCount > 0 ? `
            <button type="button" class="btn" id="adm_st_evaluate_btn" style="background:#0d7b51;color:#fff;font-weight:800;white-space:nowrap">
              🧠 Проверить абонементы (${pendingCount})
            </button>
          ` : `
            <button type="button" class="btn alt sm" id="adm_st_refresh_btn" style="white-space:nowrap">🔄 Обновить</button>
          `}
        </div>
      </div>

      ${items.length ? `
        <div class="wrap" style="margin-top:12px">
          <table>
            <thead>
              <tr>
                <th class="l">Клуб</th>
                <th class="l">Лига / Арена</th>
                <th>Цена</th>
                <th>Квота</th>
                <th class="l">Статус / Продано на сезон</th>
                <th>Выручка</th>
              </tr>
            </thead>
            <tbody>
              ${items.map((it) => `
                <tr>
                  <td class="l">
                    <div class="t-cell">
                      ${it.teamLogo ? `<img class="t-logo" src="${saEsc(it.teamLogo)}" alt=""/>` : ""}
                      <b>${saEsc(it.teamName)}</b>
                    </div>
                  </td>
                  <td class="l">
                    <div class="small" style="font-weight:700">${saEsc(it.compName)}</div>
                    <div class="small muted">${saEsc(it.stadiumName)}</div>
                  </td>
                  <td class="sa-num">
                    <b>${saRub(it.priceRub)}</b>
                    <div class="small muted">${it.includeCup ? "+ Кубок" : "Без Кубка"}</div>
                  </td>
                  <td class="sa-num">${it.quotaPct}% <span class="small muted">(${saNum(it.maxQuotaSeats)})</span></td>
                  <td class="l">
                    ${it.isEvaluated
                      ? `<div class="sa-num" style="font-weight:800;color:#15803d">${it.evalSource === "ai" ? "🧠 ИИ" : "📊 Расчёт"}: ${saNum(it.soldCount)} / ${saNum(it.maxQuotaSeats)} шт.</div>
                         ${it.demandSummary ? `<div class="small muted" style="max-width:340px;white-space:normal;line-height:1.35">${saEsc(it.demandSummary)}</div>` : ""}`
                      : `<span class="tag" style="background:#fef3c7;color:#92400e;border-color:#fcd34d;font-weight:700">⏳ На проверке (не посчитано)</span>`}
                  </td>
                  <td class="sa-num">
                    ${it.isEvaluated
                      ? `<b style="color:#15803d">+${saRub(it.grossRevenueRub)}</b><div class="small muted">+${saEur(it.grossRevenueEur)}</div>`
                      : `<span class="muted small">—</span>`}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : ""}
    </div>
  `;

  host.querySelector("#adm_st_refresh_btn")?.addEventListener("click", () => {
    renderAdminSeasonTicketsPanel(host, opts);
  });

  const evalBtn = host.querySelector("#adm_st_evaluate_btn") as HTMLButtonElement | null;
  evalBtn?.addEventListener("click", async () => {
    if (evalBtn.disabled) return;
    const origTxt = evalBtn.textContent || "";
    evalBtn.disabled = true;
    evalBtn.textContent = "🧠 ИИ считает продажи по клубам…";
    try {
      const res = await act(
        () => api("/admin/stadium/season-tickets/evaluate", { season: data?.season }),
        (r: any) =>
          r?.evaluatedNowCount > 0
            ? `Абонементы проверены! ИИ подсчитал продажи у ${r.evaluatedNowCount} кл., средства зачислены.`
            : "Нет заявок в ожидании проверки"
      );
      if (res) {
        await renderAdminSeasonTicketsPanel(host, opts);
        if (typeof opts?.onEvaluated === "function") {
          opts.onEvaluated(res);
        }
      }
    } finally {
      if (evalBtn.isConnected) {
        evalBtn.disabled = false;
        evalBtn.textContent = origTxt;
      }
    }
  });
}

window.__RPL_STADIUM_ACT__ = {
  renderClubStadiumTab,
  renderClubCommunityTab,
  renderMatchdaySummaryStrip,
  renderPeoplesRatingPage,
  renderPeoplesRatingPanel,
  renderAdminSeasonTicketsPanel,
  fetchTeamRatingBadge,
};
