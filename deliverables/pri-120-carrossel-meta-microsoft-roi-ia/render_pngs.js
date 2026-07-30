const fs = require('fs');
const path = require('path');
process.env.FONTCONFIG_FILE = path.join(__dirname, 'fonts', 'fonts.conf');
const sharp = require('sharp');

const W = 1080;
const H = 1350;
const root = __dirname;
const imgDir = path.join(root, 'img');
const outDir = path.join(root, 'png');
fs.mkdirSync(outDir, { recursive: true });

const green = '#0E9957';
const dark = '#0d0d0d';
const white = '#ffffff';

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rich(value) {
  return esc(value).replace(/\[\[(.+?)\]\]/g, `<tspan fill="${green}" font-style="italic" font-weight="800">$1</tspan>`);
}

function wrap(text, maxChars) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function text(lines, x, y, size, fill, opts = {}) {
  const lineHeight = opts.lineHeight || Math.round(size * 1.25);
  const weight = opts.weight || 400;
  const anchor = opts.anchor || 'start';
  const family = opts.family || 'Inter, Arial, sans-serif';
  return lines.map((line, i) =>
    `<text x="${x}" y="${y + i * lineHeight}" fill="${fill}" font-family="${family}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${rich(line)}</text>`
  ).join('\n');
}

function header(light = false) {
  const fill = light ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.50)';
  return `<g fill="${fill}" font-family="Inter, Arial, sans-serif" font-size="14" letter-spacing="1">
    <text x="48" y="40">EDUARDO ROLIM</text>
    <text x="540" y="40" text-anchor="middle">@OEDUARDO.1</text>
    <text x="1032" y="40" text-anchor="end">JULHO 2026 ®</text>
  </g>`;
}

function progress(index, total, light = false) {
  const bg = light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
  return `<rect x="0" y="1343" width="${W}" height="7" fill="${bg}"/><rect x="0" y="1343" width="${Math.round(W * index / total)}" height="7" fill="${green}"/>`;
}

function number(index, total, light = false) {
  const fill = light ? 'rgba(0,0,0,0.48)' : 'rgba(255,255,255,0.78)';
  return `<text x="44" y="1320" fill="${fill}" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="500">${index}/${total}</text>`;
}

function arrow(light = false) {
  const stroke = light ? green : white;
  return `<g opacity="0.58" stroke="${stroke}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <line x1="1010" y1="1322" x2="1030" y2="1322"/>
    <polyline points="1023 1315 1030 1322 1023 1329"/>
  </g>`;
}

function svg(body, background = 'transparent') {
  return Buffer.from(`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${W}" height="${H}" fill="${background}"/>
    ${body}
  </svg>`);
}

async function cover(input, width, height) {
  return sharp(input).resize(width, height, { fit: 'cover', position: 'centre' }).toBuffer();
}

async function slide01() {
  const photo = await cover(path.join(imgDir, 'slide_01.jpg'), W, H);
  const overlay = svg(`
    <defs>
      <linearGradient id="coverFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(0,0,0,0.00)"/>
        <stop offset="35%" stop-color="rgba(0,0,0,0.08)"/>
        <stop offset="62%" stop-color="rgba(0,0,0,0.45)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.72)"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#coverFade)"/>
    ${header(false)}
    ${text(wrap('Meta e Microsoft divulgaram resultados em 29/07/2026. A lição foi simples: gastar com IA não basta.', 44), 540, 900, 28, white, { weight: 900, lineHeight: 40, anchor: 'middle' })}
    ${text(['IA SEM [[ROI]]', 'VIROU CUSTO', 'NARRATIVO.'], 540, 1032, 78, white, { family: 'ImpactLocal, Impact, Arial Narrow, sans-serif', weight: 900, lineHeight: 74, anchor: 'middle' })}
    <rect x="382" y="1220" width="316" height="62" rx="31" fill="${green}"/>
    <text x="523" y="1260" fill="${white}" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="800" text-anchor="middle">VEJA O PONTO</text>
    <g stroke="${white}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <line x1="614" y1="1250" x2="642" y2="1250"/><polyline points="634 1242 642 1250 634 1258"/>
    </g>
    ${progress(1, 7, false)}
  `);
  await sharp({ create: { width: W, height: H, channels: 4, background: '#000000' } })
    .composite([{ input: photo }, { input: overlay }])
    .png()
    .toFile(path.join(outDir, 'slide_01.png'));
}

async function splitSlide(output, index, tag, title, bullets, imageName, opts = {}) {
  const photo = await cover(path.join(imgDir, imageName), 540, H);
  const titleY = opts.titleY || 480;
  const titleSize = opts.titleSize || 56;
  const titleLineHeight = opts.titleLineHeight || 60;
  const titleWrap = opts.titleWrap || 16;
  const dividerY = opts.dividerY || 650;
  const bulletStartY = opts.bulletStartY || 760;
  const bulletGap = opts.bulletGap || 150;
  const bulletSize = opts.bulletSize || 28;
  const bulletLineHeight = opts.bulletLineHeight || 42;
  const bulletWrap = opts.bulletWrap || 29;
  const tagY = opts.tagY || 330;
  const overlay = svg(`
    <rect x="0" y="0" width="540" height="${H}" fill="${dark}"/>
    ${header(false)}
    <rect x="44" y="${tagY}" width="${Math.max(140, tag.length * 16)}" height="42" rx="4" fill="${green}"/>
    <text x="${44 + Math.max(140, tag.length * 16) / 2}" y="${tagY + 28}" fill="${white}" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="800" text-anchor="middle">${esc(tag.toUpperCase())}</text>
    ${text(wrap(title, titleWrap), 44, titleY, titleSize, white, { weight: 800, lineHeight: titleLineHeight })}
    <rect x="44" y="${dividerY}" width="48" height="3" fill="${green}"/>
    ${text(wrap(`• ${bullets[0]}`, bulletWrap), 44, bulletStartY, bulletSize, 'rgba(255,255,255,0.88)', { lineHeight: bulletLineHeight })}
    ${text(wrap(`• ${bullets[1]}`, bulletWrap), 44, bulletStartY + bulletGap, bulletSize, 'rgba(255,255,255,0.88)', { lineHeight: bulletLineHeight })}
    ${text(wrap(`• ${bullets[2]}`, bulletWrap), 44, bulletStartY + (bulletGap * 2), bulletSize, 'rgba(255,255,255,0.88)', { lineHeight: bulletLineHeight })}
    ${number(index, 7, false)}
    ${arrow(false)}
    ${progress(index, 7, false)}
  `);
  await sharp({ create: { width: W, height: H, channels: 4, background: dark } })
    .composite([
      { input: photo, left: 540, top: 0 },
      { input: svg(`<rect width="540" height="${H}" fill="rgba(0,0,0,0.12)"/>`), left: 540, top: 0 },
      { input: overlay },
    ])
    .png()
    .toFile(path.join(outDir, output));
}

async function slide03() {
  const overlay = svg(`
    ${header(true)}
    <rect x="64" y="300" width="56" height="4" rx="2" fill="${green}"/>
    ${text(wrap('Meta mostrou escala. Ainda precisa provar [[retorno]].', 24), 64, 430, 52, dark, { weight: 800, lineHeight: 60 })}
    <line x1="64" y1="544" x2="1016" y2="544" stroke="rgba(0,0,0,0.10)"/>
    ${text(wrap('Receita de US$ 60,8 bi, custos e despesas crescendo 55%, lucro líquido caindo 14% e capex trimestral de US$ 31,08 bi. A narrativa veio com agentes pessoais e empresariais.', 40), 64, 640, 34, 'rgba(0,0,0,0.72)', { lineHeight: 50 })}
    <rect x="64" y="950" width="952" height="132" fill="#f5f5f5"/>
    <rect x="64" y="950" width="5" height="132" fill="${green}"/>
    ${text(wrap('O ponto não é julgar a aposta. É notar que promessa sem indicador aumenta a cobrança.', 44), 92, 1028, 30, dark, { weight: 700, lineHeight: 38 })}
    ${number(3, 7, true)}
    ${arrow(true)}
    ${progress(3, 7, true)}
  `, white);
  await sharp({ create: { width: W, height: H, channels: 4, background: white } })
    .composite([{ input: overlay }])
    .png()
    .toFile(path.join(outDir, 'slide_03.png'));
}

async function slide04() {
  const photo = await cover(path.join(imgDir, 'slide_04.jpg'), W, 580);
  const overlay = svg(`
    ${header(false)}
    <rect x="0" y="580" width="${W}" height="${H - 580}" fill="${dark}"/>
    <rect x="56" y="650" width="60" height="3" fill="${green}"/>
    ${text(wrap('Microsoft conectou IA à adoção [[pagante]].', 24), 56, 742, 46, white, { weight: 800, lineHeight: 54 })}
    <line x1="56" y1="864" x2="1024" y2="864" stroke="rgba(255,255,255,0.18)"/>
    ${text(wrap('Receita de US$ 90 bi, Azure acima de US$ 100 bi no ano fiscal, Microsoft 365 Copilot acima de 30 milhões de assentos pagos e capex trimestral de US$ 41 bi.', 48), 56, 946, 27, 'rgba(255,255,255,0.78)', { lineHeight: 42 })}
    ${number(4, 7, false)}
    ${arrow(false)}
    ${progress(4, 7, false)}
  `);
  await sharp({ create: { width: W, height: H, channels: 4, background: dark } })
    .composite([{ input: photo, left: 0, top: 0 }, { input: overlay }])
    .png()
    .toFile(path.join(outDir, 'slide_04.png'));
}

async function slide05() {
  const photo = await cover(path.join(imgDir, 'slide_05.jpg'), W, H);
  const overlay = svg(`
    <defs>
      <linearGradient id="tdFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(0,0,0,0.00)"/>
        <stop offset="30%" stop-color="rgba(0,0,0,0.05)"/>
        <stop offset="58%" stop-color="rgba(0,0,0,0.55)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.80)"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#tdFade)"/>
    ${header(false)}
    <rect x="64" y="430" width="56" height="4" rx="2" fill="${green}"/>
    ${text(wrap('A leitura útil não é falar de [[ação]].', 24), 64, 566, 56, white, { weight: 700, lineHeight: 62 })}
    <line x1="64" y1="676" x2="1016" y2="676" stroke="rgba(255,255,255,0.18)"/>
    ${text(wrap('Quem caiu, quem subiu, quem ganhou e quem perdeu é ruído para esta pauta.', 45), 64, 770, 33, 'rgba(255,255,255,0.82)', { lineHeight: 49 })}
    <line x1="64" y1="970" x2="1016" y2="970" stroke="rgba(255,255,255,0.18)"/>
    ${text(wrap('Para negócio, IA precisa aparecer ligada a receita, adoção, produtividade ou margem.', 42), 64, 1060, 33, 'rgba(255,255,255,0.82)', { lineHeight: 49 })}
    ${number(5, 7, false)}
    ${arrow(false)}
    ${progress(5, 7, false)}
  `);
  await sharp({ create: { width: W, height: H, channels: 4, background: '#000000' } })
    .composite([{ input: photo }, { input: svg(`<rect width="${W}" height="${H}" fill="rgba(0,0,0,0.18)"/>`) }, { input: overlay }])
    .png()
    .toFile(path.join(outDir, 'slide_05.png'));
}

async function slide06() {
  return splitSlide(
    'slide_06.png',
    6,
    'Erro comum',
    'Fora das big techs, o erro se [[repete]].',
    [
      'Ferramenta antes do caso de uso.',
      'Automação antes do workflow.',
      'Agente antes de permissão e dashboard depois que ninguém sabe o que medir.',
    ],
    'slide_06.jpg',
    {
      titleY: 420,
      dividerY: 544,
      bulletStartY: 660,
      bulletGap: 170,
      bulletSize: 27,
      bulletLineHeight: 40,
      bulletWrap: 28,
      titleWrap: 16,
      tagY: 266,
    }
  );
}

async function slide07() {
  const overlay = svg(`
    ${header(true)}
    ${text(['Eduardo Rolim'], 64, 392, 72, dark, { family: 'Georgia, Times New Roman, serif', weight: 400 })}
    <rect x="64" y="468" width="56" height="4" rx="2" fill="${green}"/>
    ${text(wrap('Caso de uso, dono, baseline, indicador, revisão humana e escala depois da evidência. Qual métrica de IA ainda falta medir?', 31), 64, 610, 48, dark, { weight: 800, lineHeight: 60 })}
    ${text(wrap('Feed Maker v4 | Eduardo Rolim', 60), 64, 1110, 20, 'rgba(0,0,0,0.55)', { lineHeight: 28 })}
    ${number(7, 7, true)}
    ${progress(7, 7, true)}
  `, white);
  await sharp({ create: { width: W, height: H, channels: 4, background: white } })
    .composite([{ input: overlay }])
    .png()
    .toFile(path.join(outDir, 'slide_07.png'));
}

async function contactSheet() {
  const thumbs = [];
  for (let i = 1; i <= 7; i++) {
    const input = path.join(outDir, `slide_${String(i).padStart(2, '0')}.png`);
    thumbs.push(await sharp(input).resize(270, 338).toBuffer());
  }
  await sharp({ create: { width: 1080, height: 1014, channels: 4, background: '#111111' } })
    .composite(thumbs.map((input, i) => ({
      input,
      left: (i % 4) * 270,
      top: Math.floor(i / 4) * 338,
    })))
    .png()
    .toFile(path.join(outDir, 'contact-sheet.png'));
}

async function main() {
  await slide01();
  await splitSlide(
    'slide_02.png',
    2,
    'Contraste',
    'O problema não é [[gastar]].',
    [
      'Em 29/07/2026, Meta e Microsoft publicaram resultados com bilhões em capex de IA.',
      'As duas gastam pesado. A diferença apareceu em como o retorno foi percebido.',
      'A comparação pública virou lição de gestão, não torcida por ação.',
    ],
    'slide_02.jpg',
    {
      tagY: 214,
      titleY: 364,
      titleSize: 56,
      titleLineHeight: 58,
      dividerY: 520,
      bulletStartY: 636,
      bulletGap: 178,
      bulletSize: 26,
      bulletLineHeight: 40,
      bulletWrap: 30,
      titleWrap: 16,
    }
  );
  await slide03();
  await slide04();
  await slide05();
  await slide06();
  await slide07();
  await contactSheet();
  fs.writeFileSync(
    path.join(outDir, 'README.md'),
    [
      '# PRI-120 PNG exports',
      '',
      '- Formato: 1080x1350',
      '- Slides: slide_01.png a slide_07.png',
      '- Contact sheet: contact-sheet.png',
    ].join('\n'),
    'utf8'
  );
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
