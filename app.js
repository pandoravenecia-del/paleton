(() => {
  'use strict';

  const FACTORY_CAPEX = 17000;
  const SHIFT_CAPACITY = 1248;
  const UNITS_PER_WORKER = 150;

  const VOL_COST = 0.50;
  const VOL_PRICE = 1.50;
  const VOL_MARGIN = VOL_PRICE - VOL_COST; // $1.00 (66.7%)

  const RET_COST = 0.50;
  const RET_PRICE = 3.00;
  const RET_MARGIN = RET_PRICE - RET_COST; // $2.50 (83.3%)

  const PRESETS = {
    base: {
      l1: 150,
      l2: 50,
      topRate: 60,
      topMargin: 0.75,
      opexRetail: 6500,
      b2b: 300,
      staffCost: 550,
      opexB2b: 1600,
      dso: 35,
      capexStorage: 6000,
      capexStores: 5000,
      days: 26,
    },
    conservador: {
      l1: 110,
      l2: 40,
      topRate: 45,
      topMargin: 0.65,
      opexRetail: 6500,
      b2b: 150,
      staffCost: 550,
      opexB2b: 1300,
      dso: 45,
      capexStorage: 5000,
      capexStores: 6500,
      days: 26,
    },
    optimista: {
      l1: 190,
      l2: 70,
      topRate: 70,
      topMargin: 0.85,
      opexRetail: 7250,
      b2b: 450,
      staffCost: 550,
      opexB2b: 2200,
      dso: 25,
      capexStorage: 8000,
      capexStores: 5000,
      days: 28,
    },
    max_b2b: {
      l1: 150,
      l2: 50,
      topRate: 60,
      topMargin: 0.75,
      opexRetail: 6500,
      b2b: 1248,
      staffCost: 550,
      opexB2b: 4800,
      dso: 40,
      capexStorage: 14000,
      capexStores: 5000,
      days: 26,
    },
  };

  const els = {
    l1: document.getElementById('in-l1'),
    l2: document.getElementById('in-l2'),
    topRate: document.getElementById('in-top-rate'),
    topMargin: document.getElementById('in-top-margin'),
    opexRetail: document.getElementById('in-opex-retail'),
    b2b: document.getElementById('in-b2b'),
    staffCost: document.getElementById('in-staff-cost'),
    opexB2b: document.getElementById('in-opex-b2b'),
    dso: document.getElementById('in-dso'),
    capexStorage: document.getElementById('in-capex-storage'),
    capexStores: document.getElementById('in-capex-stores'),
    days: document.getElementById('in-days'),

    valL1: document.getElementById('val-l1'),
    valL2: document.getElementById('val-l2'),
    valTopRate: document.getElementById('val-top-rate'),
    valTopMargin: document.getElementById('val-top-margin'),
    valOpexRetail: document.getElementById('val-opex-retail'),
    valB2b: document.getElementById('val-b2b'),
    valStaffCost: document.getElementById('val-staff-cost'),
    valOpexB2b: document.getElementById('val-opex-b2b'),
    valDso: document.getElementById('val-dso'),
    valCapexStorage: document.getElementById('val-capex-storage'),
    valCapexStores: document.getElementById('val-capex-stores'),
    valDays: document.getElementById('val-days'),

    outVolCap: document.getElementById('out-vol-cap'),
    outVolEbitda: document.getElementById('out-vol-ebitda'),
    outVolStaff: document.getElementById('out-vol-staff'),
    outVolRev: document.getElementById('out-vol-rev'),
    outVolGm: document.getElementById('out-vol-gm'),
    outVolCapex: document.getElementById('out-vol-capex'),
    outVolWc: document.getElementById('out-vol-wc'),
    outVolRoi: document.getElementById('out-vol-roi'),
    outVolPayback: document.getElementById('out-vol-payback'),

    outRetCap: document.getElementById('out-ret-cap'),
    outRetEbitda: document.getElementById('out-ret-ebitda'),
    outRetStaff: document.getElementById('out-ret-staff'),
    outRetRev: document.getElementById('out-ret-rev'),
    outRetGm: document.getElementById('out-ret-gm'),
    outRetCapex: document.getElementById('out-ret-capex'),
    outRetRoi: document.getElementById('out-ret-roi'),
    outRetPayback: document.getElementById('out-ret-payback'),

    outHybCap: document.getElementById('out-hyb-cap'),
    outHybEbitda: document.getElementById('out-hyb-ebitda'),
    outHybStaff: document.getElementById('out-hyb-staff'),
    outHybRev: document.getElementById('out-hyb-rev'),
    outHybGm: document.getElementById('out-hyb-gm'),
    outHybCapex: document.getElementById('out-hyb-capex'),
    outHybSynergy: document.getElementById('out-hyb-synergy'),
    outHybRoi: document.getElementById('out-hyb-roi'),
    outHybPayback: document.getElementById('out-hyb-payback'),

    kpiStaffVol: document.getElementById('kpi-staff-vol'),
    kpiStaffRet: document.getElementById('kpi-staff-ret'),
    kpiCapexVol: document.getElementById('kpi-capex-vol'),
    kpiCapexRet: document.getElementById('kpi-capex-ret'),
    kpiBeVol: document.getElementById('kpi-be-vol'),
    kpiBeRet: document.getElementById('kpi-be-ret'),
    kpiRoiVol: document.getElementById('kpi-roi-vol'),
    kpiRoiRet: document.getElementById('kpi-roi-ret'),

    barChart: document.getElementById('bar-chart-container'),
    lineChart: document.getElementById('line-chart-container'),
    takeaway: document.getElementById('sim-takeaway'),
  };

  function fmtUSD(n, decimals = 0) {
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    return (
      sign +
      '$' +
      abs.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    );
  }

  function fmtCompactUSD(n) {
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    if (abs >= 1000) {
      return sign + '$' + (abs / 1000).toFixed(abs >= 10000 ? 0 : 1) + 'k';
    }
    return sign + '$' + Math.round(abs);
  }

  function fmtPayback(months) {
    if (!Number.isFinite(months) || months <= 0) return 'No recupera';
    if (months > 60) return '> 60 meses';
    return months.toFixed(1) + ' meses';
  }

  function fmtPct(pct) {
    if (!Number.isFinite(pct)) return '—';
    return Math.round(pct) + '%';
  }

  function calcCashPayback(series) {
    for (let m = 1; m < series.length; m++) {
      if (series[m] >= 0) {
        const prev = series[m - 1];
        const curr = series[m];
        const frac = curr === prev ? 0 : (0 - prev) / (curr - prev);
        return m - 1 + Math.max(0, Math.min(1, frac));
      }
    }
    return Infinity;
  }

  function readInputs() {
    return {
      l1: Number(els.l1.value),
      l2: Number(els.l2.value),
      topRate: Number(els.topRate.value),
      topMargin: Number(els.topMargin.value),
      opexRetail: Number(els.opexRetail.value),
      b2b: Number(els.b2b.value),
      staffCost: Number(els.staffCost.value),
      opexB2b: Number(els.opexB2b.value),
      dso: Number(els.dso.value),
      capexStorage: Number(els.capexStorage.value),
      capexStores: Number(els.capexStores.value),
      days: Number(els.days.value),
    };
  }

  function compute(s) {
    // 1. Volumen B2B ($0.50 -> $1.50 a consignación)
    const volUnitsMo = s.b2b * s.days;
    const volRev = volUnitsMo * VOL_PRICE;
    const volCogs = volUnitsMo * VOL_COST;
    const volGm = volUnitsMo * VOL_MARGIN;
    const volStaff = Math.ceil(s.b2b / UNITS_PER_WORKER);
    const volStaffCost = volStaff * s.staffCost;
    const volTotalOpex = volStaffCost + s.opexB2b;
    const volEbitda = volGm - volTotalOpex;
    const volCapex = FACTORY_CAPEX + s.capexStorage;
    const volWcCost = volCogs * (s.dso / 30); // Costo directo ($0.50/u.) atrapado en consignación
    const volWcReceivable = volRev * (s.dso / 30); // Cartera pendiente a precio de venta ($1.50/u.)
    const volRoi = (volEbitda * 12 * 100) / volCapex;
    const volCapPct = (s.b2b / SHIFT_CAPACITY) * 100;

    // 2. Locales Propios (Detal $0.50 -> $3.00 + Toppings)
    const retDaily = s.l1 + s.l2;
    const retUnitsMo = retDaily * s.days;
    const topPrice = s.topMargin / 0.75; // 75% margen neto en toppings
    const topUnitsMo = retUnitsMo * (s.topRate / 100);
    const topRev = topUnitsMo * topPrice;
    const topGm = topUnitsMo * s.topMargin;

    const retRev = retUnitsMo * RET_PRICE + topRev;
    const retGm = retUnitsMo * RET_MARGIN + topGm;
    const retStaff = Math.ceil(retDaily / UNITS_PER_WORKER);
    const retStaffCost = retStaff * s.staffCost;
    const retTotalOpex = retStaffCost + s.opexRetail;
    const retEbitda = retGm - retTotalOpex;
    const retCapex = FACTORY_CAPEX + s.capexStores;
    const retRoi = (retEbitda * 12 * 100) / retCapex;
    const retCapPct = (retDaily / SHIFT_CAPACITY) * 100;

    // 3. Estrategia Híbrida (Locales Propios + B2B Selectivo)
    const hybDaily = retDaily + s.b2b;
    const hybStaff = Math.ceil(hybDaily / UNITS_PER_WORKER);
    const hybStaffCost = hybStaff * s.staffCost;
    const staffSaved = Math.max(0, (volStaff + retStaff - hybStaff) * s.staffCost);
    const overheadSynergy = Math.round(Math.min(350, s.opexB2b * 0.15)); // Compartir energía base, supervisión y compras
    const totalSynergy = staffSaved + overheadSynergy;

    const hybRev = retRev + volRev;
    const hybGm = retGm + volGm;
    const hybTotalOpex = hybStaffCost + s.opexRetail + s.opexB2b - overheadSynergy;
    const hybEbitda = hybGm - hybTotalOpex;
    const hybCapex = FACTORY_CAPEX + s.capexStores + s.capexStorage;
    const hybRoi = (hybEbitda * 12 * 100) / hybCapex;
    const hybCapPct = (hybDaily / SHIFT_CAPACITY) * 100;

    // Puntos de equilibrio diarios
    const avgRetUnitMargin = RET_MARGIN + (s.topRate / 100) * s.topMargin;
    const beVolDaily = Math.ceil(volTotalOpex / (VOL_MARGIN * s.days));
    const beRetDaily = Math.ceil(retTotalOpex / (avgRetUnitMargin * s.days));

    // Productividad diaria de margen bruto por operario de planta
    const volDailyGmPerStaff = Math.round((s.b2b * VOL_MARGIN) / volStaff);
    const retDailyGmPerStaff = Math.round((retDaily * avgRetUnitMargin) / retStaff);

    // Flujo de caja acumulado 12 meses (Mes 0 = inversión inicial)
    const lagMonths = s.dso / 30;
    const seriesVol = [-volCapex];
    const seriesRet = [-retCapex];
    const seriesHyb = [-hybCapex];

    for (let m = 1; m <= 12; m++) {
      const collectedRatio =
        m === 1
          ? Math.max(0, 1 - lagMonths)
          : m === 2 && lagMonths > 1
            ? Math.max(0, 2 - lagMonths)
            : 1;

      const volCashThisMo = volRev * collectedRatio - volCogs - volTotalOpex;
      const retCashThisMo = retEbitda;
      const hybCashThisMo =
        retEbitda +
        (volRev * collectedRatio - volCogs - s.opexB2b) -
        (hybStaffCost - retStaffCost) +
        overheadSynergy;

      seriesVol.push(seriesVol[m - 1] + volCashThisMo);
      seriesRet.push(seriesRet[m - 1] + retCashThisMo);
      seriesHyb.push(seriesHyb[m - 1] + hybCashThisMo);
    }

    // Payback real basado en flujo de caja (o aproximación analítica si supera 12 meses)
    const volPaybackCash = calcCashPayback(seriesVol);
    const volPayback = Number.isFinite(volPaybackCash)
      ? volPaybackCash
      : volEbitda > 0
        ? (volCapex + volWcCost) / volEbitda
        : Infinity;

    const retPayback = retEbitda > 0 ? retCapex / retEbitda : Infinity;

    const hybPaybackCash = calcCashPayback(seriesHyb);
    const hybPayback = Number.isFinite(hybPaybackCash)
      ? hybPaybackCash
      : hybEbitda > 0
        ? (hybCapex + volWcCost) / hybEbitda
        : Infinity;

    return {
      s,
      vol: {
        staff: volStaff,
        staffCost: volStaffCost,
        rev: volRev,
        gm: volGm,
        ebitda: volEbitda,
        wcCost: volWcCost,
        wcRec: volWcReceivable,
        roi: volRoi,
        payback: volPayback,
        capPct: volCapPct,
        capex: volCapex,
        gmPerStaff: volDailyGmPerStaff,
      },
      ret: {
        daily: retDaily,
        staff: retStaff,
        staffCost: retStaffCost,
        rev: retRev,
        gm: retGm,
        ebitda: retEbitda,
        roi: retRoi,
        payback: retPayback,
        capPct: retCapPct,
        capex: retCapex,
        gmPerStaff: retDailyGmPerStaff,
      },
      hyb: {
        daily: hybDaily,
        staff: hybStaff,
        staffCost: hybStaffCost,
        rev: hybRev,
        gm: hybGm,
        ebitda: hybEbitda,
        synergy: totalSynergy,
        roi: hybRoi,
        payback: hybPayback,
        capPct: hybCapPct,
        capex: hybCapex,
      },
      beVolDaily,
      beRetDaily,
      series: { vol: seriesVol, ret: seriesRet, hyb: seriesHyb },
    };
  }

  function renderBarChart(d) {
    const groups = [
      { label: `Solo Volumen (${d.vol.staff} pers.)`, rev: d.vol.rev, gm: d.vol.gm, ebitda: d.vol.ebitda },
      { label: `Solo Locales (${d.ret.staff} pers.)`, rev: d.ret.rev, gm: d.ret.gm, ebitda: d.ret.ebitda },
      { label: `Híbrido (${d.hyb.staff} pers.)`, rev: d.hyb.rev, gm: d.hyb.gm, ebitda: d.hyb.ebitda },
    ];

    const W = 720;
    const H = 250;
    const pad = { top: 24, right: 20, bottom: 44, left: 60 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxVal = Math.max(5000, ...groups.flatMap((g) => [g.rev, g.gm, g.ebitda])) * 1.12;
    const minVal = Math.min(0, ...groups.map((g) => g.ebitda));
    const range = maxVal - minVal;

    const yOf = (val) => pad.top + ((maxVal - val) / range) * plotH;
    const zeroY = yOf(0);

    let gridLines = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = minVal + (range * i) / ticks;
      const y = yOf(val);
      gridLines += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#ebe2d5" stroke-dasharray="${Math.abs(val) < 1 ? '' : '3 4'}" stroke-width="${Math.abs(val) < 1 ? 1.5 : 1}" />
        <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" fill="#776b61" font-size="11" font-family="JetBrains Mono, monospace">${fmtCompactUSD(val)}</text>
      `;
    }

    const groupW = plotW / groups.length;
    const barW = Math.min(44, groupW * 0.22);
    const gap = 8;

    let barsSvg = '';
    groups.forEach((g, idx) => {
      const cx = pad.left + groupW * idx + groupW / 2;
      const metrics = [
        { val: g.rev, color: '#dfcbb0' },
        { val: g.gm, color: '#e5ae24' },
        { val: g.ebitda, color: g.ebitda >= 0 ? '#647c24' : '#c8474f' },
      ];
      const totalBarsW = metrics.length * barW + (metrics.length - 1) * gap;
      const startX = cx - totalBarsW / 2;

      metrics.forEach((m, mi) => {
        const x = startX + mi * (barW + gap);
        const y = m.val >= 0 ? yOf(m.val) : zeroY;
        const h = Math.max(2, Math.abs(yOf(m.val) - zeroY));
        const labelY = m.val >= 0 ? y - 6 : y + h + 13;

        barsSvg += `
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="5" fill="${m.color}" />
          <text x="${(x + barW / 2).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="#3b322c" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace">${fmtCompactUSD(m.val)}</text>
        `;
      });

      barsSvg += `
        <text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" fill="#532703" font-size="11.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${g.label}</text>
      `;
    });

    els.barChart.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras comparando ingresos, margen bruto y utilidad operativa mensual">
        ${gridLines}
        <line x1="${pad.left}" y1="${zeroY}" x2="${W - pad.right}" y2="${zeroY}" stroke="#b8aba0" stroke-width="1.2" />
        ${barsSvg}
      </svg>
    `;
  }

  function renderLineChart(d) {
    const W = 720;
    const H = 260;
    const pad = { top: 22, right: 88, bottom: 38, left: 64 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const allVals = [...d.series.vol, ...d.series.ret, ...d.series.hyb, 0];
    const maxVal = Math.max(10000, ...allVals) * 1.1;
    const minVal = Math.min(-30000, ...allVals) * 1.1;
    const range = maxVal - minVal;

    const xOf = (m) => pad.left + (m / 12) * plotW;
    const yOf = (v) => pad.top + ((maxVal - v) / range) * plotH;
    const zeroY = yOf(0);

    let grid = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = minVal + (range * i) / ticks;
      const y = yOf(val);
      grid += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#ebe2d5" stroke-dasharray="3 4" />
        <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" fill="#776b61" font-size="11" font-family="JetBrains Mono, monospace">${fmtCompactUSD(val)}</text>
      `;
    }

    let xLabels = '';
    for (let m = 0; m <= 12; m += 2) {
      const x = xOf(m);
      xLabels += `
        <text x="${x}" y="${H - 12}" text-anchor="middle" fill="#625850" font-size="11" font-family="Plus Jakarta Sans, sans-serif">${m === 0 ? 'Inv.' : 'M' + m}</text>
      `;
    }

    function makePath(arr) {
      return arr
        .map((v, m) => `${m === 0 ? 'M' : 'L'} ${xOf(m).toFixed(1)} ${yOf(v).toFixed(1)}`)
        .join(' ');
    }

    const lines = [
      { arr: d.series.vol, color: '#532703', name: 'B2B' },
      { arr: d.series.ret, color: '#c8474f', name: 'Detal' },
      { arr: d.series.hyb, color: '#647c24', name: 'Híbrido' },
    ];

    const endLabels = lines
      .map((l) => ({ ...l, endVal: l.arr[12], y: yOf(l.arr[12]) }))
      .sort((a, b) => a.y - b.y);
    for (let i = 1; i < endLabels.length; i++) {
      if (endLabels[i].y - endLabels[i - 1].y < 16) {
        endLabels[i].y = endLabels[i - 1].y + 16;
      }
    }

    const pathsSvg = lines
      .map((l) => {
        const lastX = xOf(12);
        const lastY = yOf(l.arr[12]);
        return `
          <path d="${makePath(l.arr)}" fill="none" stroke="${l.color}" stroke-width="${l.name === 'Híbrido' ? 3.2 : 2.5}" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${lastX}" cy="${lastY}" r="4.2" fill="${l.color}" />
        `;
      })
      .join('');

    const labelsSvg = endLabels
      .map(
        (l) => `
        <text x="${xOf(12) + 10}" y="${l.y + 4}" fill="${l.color}" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">${fmtCompactUSD(l.endVal)}</text>
      `
      )
      .join('');

    els.lineChart.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de flujo de caja acumulado a 12 meses">
        ${grid}
        <line x1="${pad.left}" y1="${zeroY}" x2="${W - pad.right}" y2="${zeroY}" stroke="#532703" stroke-width="1.4" stroke-dasharray="5 3" />
        <text x="${pad.left + 6}" y="${zeroY - 6}" fill="#532703" font-size="10.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">Punto de recuperación ($0)</text>
        ${xLabels}
        ${pathsSvg}
        ${labelsSvg}
      </svg>
    `;
  }

  function updateUI() {
    const s = readInputs();
    const d = compute(s);

    // Outputs de sliders
    els.valL1.textContent = `${s.l1} u.`;
    els.valL2.textContent = `${s.l2} u.`;
    els.valTopRate.textContent = `${s.topRate}%`;
    els.valTopMargin.textContent = `$${s.topMargin.toFixed(2)}`;
    els.valOpexRetail.textContent = fmtUSD(s.opexRetail);
    els.valB2b.textContent = `${s.b2b} u.`;
    els.valStaffCost.textContent = fmtUSD(s.staffCost);
    els.valOpexB2b.textContent = fmtUSD(s.opexB2b);
    els.valDso.textContent = `${s.dso} días`;
    els.valCapexStorage.textContent = fmtUSD(s.capexStorage);
    els.valCapexStores.textContent = fmtUSD(s.capexStores);
    els.valDays.textContent = `${s.days} días`;

    // Tarjeta Volumen B2B
    els.outVolCap.textContent = `${Math.round(d.vol.capPct)}% máquina`;
    els.outVolEbitda.textContent = fmtUSD(Math.round(d.vol.ebitda));
    els.outVolStaff.textContent = `${d.vol.staff} pers. (${fmtUSD(d.vol.staffCost)})`;
    els.outVolRev.textContent = fmtUSD(Math.round(d.vol.rev));
    els.outVolGm.textContent = fmtUSD(Math.round(d.vol.gm));
    els.outVolCapex.textContent = fmtUSD(d.vol.capex);
    els.outVolWc.textContent = fmtUSD(Math.round(d.vol.wcCost));
    els.outVolRoi.textContent = fmtPct(d.vol.roi);
    els.outVolPayback.textContent = fmtPayback(d.vol.payback);

    // Tarjeta Locales Propios
    els.outRetCap.textContent = `${Math.round(d.ret.capPct)}% máquina`;
    els.outRetEbitda.textContent = fmtUSD(Math.round(d.ret.ebitda));
    els.outRetStaff.textContent = `${d.ret.staff} pers. (${fmtUSD(d.ret.staffCost)})`;
    els.outRetRev.textContent = fmtUSD(Math.round(d.ret.rev));
    els.outRetGm.textContent = fmtUSD(Math.round(d.ret.gm));
    els.outRetCapex.textContent = fmtUSD(d.ret.capex);
    els.outRetRoi.textContent = fmtPct(d.ret.roi);
    els.outRetPayback.textContent = fmtPayback(d.ret.payback);

    // Tarjeta Estrategia Híbrida
    els.outHybCap.textContent = `${Math.round(d.hyb.capPct)}% máquina`;
    els.outHybEbitda.textContent = fmtUSD(Math.round(d.hyb.ebitda));
    els.outHybStaff.textContent = `${d.hyb.staff} pers. (${fmtUSD(d.hyb.staffCost)})`;
    els.outHybRev.textContent = fmtUSD(Math.round(d.hyb.rev));
    els.outHybGm.textContent = fmtUSD(Math.round(d.hyb.gm));
    els.outHybCapex.textContent = fmtUSD(d.hyb.capex);
    els.outHybSynergy.textContent = `+${fmtUSD(d.hyb.synergy)} / mes`;
    els.outHybRoi.textContent = fmtPct(d.hyb.roi);
    els.outHybPayback.textContent = fmtPayback(d.hyb.payback);

    // Sincronizar tabla de KPIs
    els.kpiStaffVol.textContent = `${d.vol.staff} pers. → ${fmtUSD(d.vol.gmPerStaff)} margen/día por persona`;
    els.kpiStaffRet.textContent = `${d.ret.staff} pers. → ${fmtUSD(d.ret.gmPerStaff)} margen/día por persona`;
    els.kpiCapexVol.textContent = `Almacenamiento / cuarto frío (${fmtUSD(s.capexStorage)})`;
    els.kpiCapexRet.textContent = `Adecuación 2 locales (${fmtUSD(s.capexStores)})`;
    els.kpiBeVol.textContent = `~${d.beVolDaily} paletas/día cobradas`;
    els.kpiBeRet.textContent = `~${d.beRetDaily} paletas/día (con toppings)`;
    els.kpiRoiVol.textContent = `${fmtPct(d.vol.roi)} anual (${fmtPayback(d.vol.payback)})`;
    els.kpiRoiRet.textContent = `${fmtPct(d.ret.roi)} anual (${fmtPayback(d.ret.payback)})`;

    // Gráficos
    renderBarChart(d);
    renderLineChart(d);

    // Lectura ejecutiva dinámica
    const yearHybCash = Math.round(d.series.hyb[12]);
    const yearRetCash = Math.round(d.series.ret[12]);
    const yearVolCash = Math.round(d.series.vol[12]);

    els.takeaway.innerHTML = `
      <strong>Lectura de este escenario:</strong> Operando solo los 2 locales (${d.ret.daily} paletas/día, ${d.ret.staff} operarios de planta)
      se generan <strong>${fmtUSD(Math.round(d.ret.ebitda))}/mes</strong> con cobro inmediato y payback de <strong>${fmtPayback(d.ret.payback)}</strong>.
      En contraste, distribuir ${s.b2b} paletas/día a restaurantes ($1.50 a consignación) exige <strong>${d.vol.staff} operarios</strong>,
      <strong>${fmtUSD(s.opexB2b)}/mes</strong> en logística/operación, <strong>${fmtUSD(s.capexStorage)}</strong> en nuevo almacenamiento y
      mantiene <strong>${fmtUSD(Math.round(d.vol.wcCost))}</strong> en costo directo inmovilizado (${fmtUSD(Math.round(d.vol.wcRec))} en cartera por cobrar).
      Con la <strong>Estrategia Híbrida</strong> (${d.hyb.staff} operarios totales, ${Math.round(d.hyb.capPct)}% de la máquina),
      al mes 12 cerramos con <strong>${fmtUSD(yearHybCash)}</strong> de caja acumulada frente a <strong>${fmtUSD(yearRetCash)}</strong> (solo locales) y <strong>${fmtUSD(yearVolCash)}</strong> (solo B2B).
    `;
  }

  function applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    els.l1.value = p.l1;
    els.l2.value = p.l2;
    els.topRate.value = p.topRate;
    els.topMargin.value = p.topMargin;
    els.opexRetail.value = p.opexRetail;
    els.b2b.value = p.b2b;
    els.staffCost.value = p.staffCost;
    els.opexB2b.value = p.opexB2b;
    els.dso.value = p.dso;
    els.capexStorage.value = p.capexStorage;
    els.capexStores.value = p.capexStores;
    els.days.value = p.days;

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === key);
    });

    updateUI();
  }

  [
    els.l1,
    els.l2,
    els.topRate,
    els.topMargin,
    els.opexRetail,
    els.b2b,
    els.staffCost,
    els.opexB2b,
    els.dso,
    els.capexStorage,
    els.capexStores,
    els.days,
  ].forEach((input) => {
    input.addEventListener('input', () => {
      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
      updateUI();
    });
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });

  const printFn = () => window.print();
  const btnPrint = document.getElementById('btn-print');
  const btnPrintBottom = document.getElementById('btn-print-bottom');
  if (btnPrint) btnPrint.addEventListener('click', printFn);
  if (btnPrintBottom) btnPrintBottom.addEventListener('click', printFn);

  updateUI();
})();
