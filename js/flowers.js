/* Hand-drawn-ish SVG bouquets. No image files needed. */
(function () {
  const rot = (n) => `rotate(${n.toFixed(1)})`;

  const heads = {
    rose(r, [base, shade, light]) {
      let s = "";
      for (let i = 0; i < 6; i++)
        s += `<ellipse cx="0" cy="${-r * 0.5}" rx="${r * 0.56}" ry="${r * 0.62}" fill="${shade}" transform="${rot(i * 60 + 10)}"/>`;
      for (let i = 0; i < 5; i++)
        s += `<ellipse cx="0" cy="${-r * 0.3}" rx="${r * 0.46}" ry="${r * 0.48}" fill="${base}" transform="${rot(i * 72 + 40)}"/>`;
      s += `<circle r="${r * 0.36}" fill="${light}"/>`;
      const k = r / 22;
      s += `<path d="M0 0a3 3 0 1 1 4 2a6 6 0 1 1-9-1a9 9 0 1 1 13 4" transform="scale(${k})" fill="none" stroke="${shade}" stroke-width="${1.6 / k}" stroke-linecap="round"/>`;
      return s;
    },
    peony(r, [base, shade, light]) {
      let s = "";
      const layers = [[10, 1, shade], [9, 0.78, base], [7, 0.55, light]];
      layers.forEach(([n, f, c], li) => {
        for (let i = 0; i < n; i++) {
          const R = r * f;
          s += `<path d="M0 0C${-R * 0.55} ${-R * 0.35} ${-R * 0.5} ${-R} 0 ${-R}C${R * 0.5} ${-R} ${R * 0.55} ${-R * 0.35} 0 0Z" fill="${c}" stroke="${shade}" stroke-opacity=".35" stroke-width=".8" transform="${rot((360 / n) * i + li * 17)}"/>`;
        }
      });
      s += `<circle r="${r * 0.14}" fill="${shade}" opacity=".5"/>`;
      return s;
    },
    tulip(r, [base, shade, light]) {
      return `<path d="M${-r * 0.7} ${-r * 0.2}C${-r * 0.8} ${-r * 1.1} ${-r * 0.2} ${-r * 1.3} 0 ${-r * 1.15}C${-r * 0.1} ${-r * 0.6} ${-r * 0.2} ${r * 0.3} ${-r * 0.1} ${r * 0.5}C${-r * 0.5} ${r * 0.45} ${-r * 0.68} ${r * 0.2} ${-r * 0.7} ${-r * 0.2}Z" fill="${shade}"/>
        <path d="M${r * 0.7} ${-r * 0.2}C${r * 0.8} ${-r * 1.1} ${r * 0.2} ${-r * 1.3} 0 ${-r * 1.15}C${r * 0.1} ${-r * 0.6} ${r * 0.2} ${r * 0.3} ${r * 0.1} ${r * 0.5}C${r * 0.5} ${r * 0.45} ${r * 0.68} ${r * 0.2} ${r * 0.7} ${-r * 0.2}Z" fill="${shade}"/>
        <path d="M${-r * 0.5} ${-r * 0.5}C${-r * 0.55} ${-r * 1.05} ${-r * 0.15} ${-r * 0.95} 0 ${-r * 0.7}C${r * 0.15} ${-r * 0.95} ${r * 0.55} ${-r * 1.05} ${r * 0.5} ${-r * 0.5}C${r * 0.5} ${r * 0.2} ${r * 0.25} ${r * 0.5} 0 ${r * 0.52}C${-r * 0.25} ${r * 0.5} ${-r * 0.5} ${r * 0.2} ${-r * 0.5} ${-r * 0.5}Z" fill="${base}"/>
        <path d="M${-r * 0.2} ${-r * 0.4}C${-r * 0.25} 0 ${-r * 0.1} ${r * 0.3} 0 ${r * 0.4}" stroke="${light}" stroke-width="${r * 0.08}" fill="none" stroke-linecap="round" opacity=".7"/>`;
    },
    lily(r, [base, shade, accent]) {
      let s = "";
      for (let i = 0; i < 6; i++) {
        const R = r * (i % 2 ? 1.05 : 1.15);
        s += `<path d="M0 0C${-r * 0.32} ${-R * 0.3} ${-r * 0.22} ${-R * 0.8} 0 ${-R}C${r * 0.22} ${-R * 0.8} ${r * 0.32} ${-R * 0.3} 0 0Z" fill="${i % 2 ? shade : base}" transform="${rot(i * 60 + 30)}"/>
          <path d="M0 ${-r * 0.15}L0 ${-R * 0.6}" stroke="${accent}" stroke-width="${r * 0.07}" transform="${rot(i * 60 + 30)}" stroke-linecap="round"/>`;
      }
      for (let i = 0; i < 6; i++)
        s += `<g transform="${rot(i * 60)}"><path d="M0 0L0 ${-r * 0.55}" stroke="#a7b37a" stroke-width="1"/><ellipse cy="${-r * 0.58}" rx="${r * 0.05}" ry="${r * 0.1}" fill="#9c4a2c"/></g>`;
      return s;
    },
    daisy(r, [base, shade, center]) {
      let s = "";
      for (let i = 0; i < 16; i++)
        s += `<ellipse cy="${-r * 0.55}" rx="${r * 0.13}" ry="${r * 0.48}" fill="${i % 2 ? base : shade}" transform="${rot(i * 22.5)}"/>`;
      s += `<circle r="${r * 0.28}" fill="${center}"/><circle r="${r * 0.28}" fill="none" stroke="#c48a1c" stroke-width="1.5" stroke-dasharray="1.5 2.5"/>`;
      return s;
    },
  };

  const fillers = {
    eucalyptus(x, y, a) {
      let s = "";
      for (let i = 0; i < 5; i++)
        s += `<ellipse cx="${(i % 2 ? 7 : -7)}" cy="${-i * 11}" rx="6" ry="5" fill="#8ea38f" opacity=".9"/>`;
      return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 8L0 -50" stroke="#6f8470" stroke-width="1.4"/>${s}</g>`;
    },
    breath(x, y) {
      let s = "";
      for (let i = 0; i < 14; i++) {
        const t = i * 2.4, rr = 4 + i * 1.3;
        s += `<circle cx="${(Math.cos(t) * rr).toFixed(1)}" cy="${(Math.sin(t) * rr * 0.7).toFixed(1)}" r="${2 + (i % 3) * 0.6}" fill="#fffaf5"/>`;
      }
      return `<g transform="translate(${x} ${y})">${s}</g>`;
    },
    lavender(x, y, a) {
      let s = "";
      for (let i = 0; i < 9; i++)
        s += `<ellipse cx="${i % 2 ? 2.5 : -2.5}" cy="${-i * 6}" rx="3.2" ry="4.4" fill="${i % 3 ? "#9b86c9" : "#7e69b3"}"/>`;
      return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 30L0 -52" stroke="#6f8470" stroke-width="1.3"/>${s}</g>`;
    },
    leaf(x, y, a) {
      return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 20C-14 -10 -8 -46 0 -62C8 -46 14 -10 0 20Z" fill="#6f8f5f"/><path d="M0 18L0 -55" stroke="#56724a" stroke-width="1"/></g>`;
    },
  };

  // Ten head positions arranged as a dome over a gathering point.
  const SLOTS = [
    [200, 140, 34], [143, 168, 32], [257, 168, 32], [100, 214, 30], [300, 214, 30],
    [172, 214, 34], [230, 218, 34], [132, 262, 30], [268, 262, 30], [200, 268, 33],
  ];
  const FILL_SPOTS = [[78, 178, -38], [322, 178, 38], [200, 98, 0], [112, 120, -22], [288, 120, 22], [60, 250, -55], [340, 250, 55]];
  const GATHER = [200, 418];

  window.buildBouquet = function (b, opts = {}) {
    const [gx, gy] = GATHER;
    let stems = "", headsSvg = "", filler = "";

    FILL_SPOTS.forEach(([x, y, a], i) => {
      filler += `<g class="bloom" style="--d:${0.15 + i * 0.05}s">${fillers[b.filler](x, y, a)}</g>`;
    });

    // Draw back to front: larger y last
    const order = SLOTS.map((s, i) => i).sort((a, b2) => SLOTS[a][1] - SLOTS[b2][1]);
    order.forEach((i, k) => {
      const x = 200 + (SLOTS[i][0] - 200) * 1.18, y = SLOTS[i][1] + 6, r = SLOTS[i][2] * 1.3;
      const type = b.layout[i];
      const pal = b.palette[type];
      const cx = (x + gx) / 2 + (x - gx) * 0.1;
      stems += `<path class="stem" pathLength="1" d="M${gx} ${gy}Q${cx} ${(y + gy) / 2} ${x} ${y}" style="--d:${k * 0.06}s"/>`;
      const tilt = type === "tulip" ? (x - gx) * 0.18 : (x - gx) * 0.08;
      headsSvg += `<g transform="translate(${x} ${y}) rotate(${tilt.toFixed(1)})"><g class="bloom" style="--d:${0.45 + k * 0.09}s">${heads[type](r, pal)}</g></g>`;
    });

    const w = b.wrap;
    return `<svg viewBox="0 0 400 540" class="bouquet${opts.cls ? " " + opts.cls : ""}" role="img" aria-label="${b.name}: ${b.flowers}">
      <path d="M92 300L200 520L308 300C260 330 140 330 92 300Z" fill="${w}" opacity=".55"/>
      <g class="stems">${stems}</g>
      ${filler}
      ${headsSvg}
      <path class="wrap" d="M70 316C130 352 270 352 330 316L222 520H178Z" fill="${w}"/>
      <path d="M70 316L178 520" stroke="#000" stroke-opacity=".08" stroke-width="2"/>
      <path d="M200 342L200 520" stroke="#000" stroke-opacity=".06" stroke-width="18"/>
      <g transform="translate(200 432)" fill="#c9a46a">
        <path d="M0 0C-30 -24 -46 -6 -34 8C-24 18 -8 6 0 0Z"/><path d="M0 0C30 -24 46 -6 34 8C24 18 8 6 0 0Z"/>
        <path d="M-3 2L-18 44L-8 40L0 6Z" opacity=".85"/><path d="M3 2L18 44L8 40L0 6Z" opacity=".85"/>
        <circle r="7" fill="#b48d55"/>
      </g>
    </svg>`;
  };
})();
