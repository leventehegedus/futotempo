import type { CardModel } from './cardModel';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const INK = '#200603';
const PAPER = '#F4F2EA';
const CARD = '#E9E3D4';
const PINK = '#FEABDA';
const ORANGE = '#FE6B41';
const MUTED = '#634640';

const DISPLAY = 'Syncopate';
const SANS = '"Inter Tight"';

/** Load every face the card uses, including the latin-ext subset for ő and ű. */
async function loadFonts(): Promise<void> {
  const sample = 'őűŐŰáéíóöúüÁÉÍÓÖÚÜ0123456789';
  await Promise.all(
    [`700 40px ${DISPLAY}`, `400 40px ${SANS}`, `500 40px ${SANS}`].map((f) =>
      document.fonts.load(f, sample),
    ),
  );
  await document.fonts.ready;
}

/** Display type: uppercase Syncopate, shrunk from `size` until it fits `maxWidth`. */
function display(ctx: CanvasRenderingContext2D, text: string, size: number, maxWidth: number) {
  const upper = text.toLocaleUpperCase('hu');
  let px = size;
  ctx.font = `700 ${px}px ${DISPLAY}`;
  while (px > 12 && ctx.measureText(upper).width > maxWidth) {
    px -= 2;
    ctx.font = `700 ${px}px ${DISPLAY}`;
  }
  return upper;
}

/** Draw the 1080x1350 result card fully client-side and return it as PNG. */
export async function renderCard(m: CardModel): Promise<Blob> {
  await loadFonts();
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  const X = 90;
  const W = CARD_WIDTH - 2 * X;
  const right = X + W;
  ctx.textBaseline = 'alphabetic';

  // Dark top band: wordmark, "becslés" pill, title and input.
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, CARD_WIDTH, 360);
  ctx.fillStyle = PINK;
  ctx.fillText(display(ctx, m.siteName, 34, W / 2), X, 118);
  ctx.font = `500 24px ${SANS}`;
  const estimate = m.estimate.toLocaleUpperCase('hu');
  const pillW = ctx.measureText(estimate).width + 48;
  ctx.beginPath();
  ctx.roundRect(right - pillW, 84, pillW, 48, 24);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(estimate, right - pillW / 2, 116);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.fillText(display(ctx, m.title, 76, W), X, 248);
  ctx.font = `400 32px ${SANS}`;
  ctx.fillStyle = PINK;
  ctx.fillText(m.basedOn, X, 306);

  // Paper body.
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 360, CARD_WIDTH, CARD_HEIGHT - 360);

  // Score row.
  ctx.fillStyle = INK;
  ctx.font = `500 28px ${SANS}`;
  ctx.fillText(m.scoreLabel, X, 440);
  ctx.textAlign = 'right';
  ctx.fillText(display(ctx, m.score, 96, W / 2), right, 470);
  ctx.textAlign = 'left';

  // Five zones, thin-line rows.
  let y = 510;
  const rowH = 76;
  ctx.fillStyle = INK;
  ctx.fillRect(X, y, W, 2);
  for (const z of m.zones) {
    ctx.fillStyle = INK;
    ctx.fillText(display(ctx, z.name, 30, W * 0.45), X, y + 50);
    ctx.textAlign = 'right';
    ctx.font = `400 24px ${SANS}`;
    ctx.fillStyle = MUTED;
    ctx.fillText('/km', right, y + 50);
    const unitW = ctx.measureText('/km').width + 12;
    ctx.fillStyle = INK;
    ctx.fillText(display(ctx, z.pace, 34, W * 0.5), right - unitW, y + 52);
    ctx.textAlign = 'left';
    y += rowH;
    ctx.fillStyle = 'rgba(32, 6, 3, 0.25)';
    ctx.fillRect(X, y, W, 2);
  }

  // Predictions tiles.
  y += 50;
  ctx.fillStyle = MUTED;
  ctx.font = `500 26px ${SANS}`;
  ctx.fillText(m.predictionsLabel, X, y);
  y += 24;
  const gap = 12;
  const tileW = (W - gap * (m.predictions.length - 1)) / m.predictions.length;
  m.predictions.forEach((p, i) => {
    const tx = X + i * (tileW + gap);
    ctx.fillStyle = CARD;
    ctx.fillRect(tx, y, tileW, 124);
    ctx.fillStyle = INK;
    ctx.font = `500 22px ${SANS}`;
    ctx.fillText(p.label, tx + 22, y + 44);
    ctx.fillText(display(ctx, p.time, 32, tileW - 44), tx + 22, y + 98);
  });

  // Orange bottom band with the disclaimer and the site.
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, CARD_HEIGHT - 140, CARD_WIDTH, 140);
  ctx.fillStyle = INK;
  ctx.font = `500 24px ${SANS}`;
  ctx.fillText(m.disclaimer, X, CARD_HEIGHT - 80);
  ctx.font = `400 24px ${SANS}`;
  ctx.fillText(m.site, X, CARD_HEIGHT - 44);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
  );
}
