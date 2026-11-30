import type { CardModel } from './cardModel';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const INK = '#302922';
const PAPER = '#F6F3EC';
const CARD = '#EBE7DA';
const STONE = '#CDC8BA';
const MUTED = '#584F45';

const SERIF = '"Instrument Serif"';
const SANS = 'Figtree';
const MONO = '"Fragment Mono"';

/** Load every face the card uses, including the latin-ext subset for ő and ű. */
async function loadFonts(): Promise<void> {
  const sample = 'őűŐŰáéíóöúü0123456789';
  await Promise.all(
    [`400 40px ${SERIF}`, `300 40px ${SANS}`, `500 40px ${SANS}`, `400 40px ${MONO}`].map((f) =>
      document.fonts.load(f, sample),
    ),
  );
  await document.fonts.ready;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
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

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.textBaseline = 'alphabetic';

  // Header: wordmark and the "becslés" pill.
  ctx.fillStyle = INK;
  ctx.font = `400 46px ${SERIF}`;
  ctx.fillText(m.siteName, X, 130);
  ctx.font = `500 26px ${SANS}`;
  const pillW = ctx.measureText(m.estimate).width + 48;
  roundRect(ctx, right - pillW, 92, pillW, 52, 26);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(m.estimate, right - pillW / 2, 127);
  ctx.textAlign = 'left';

  // Title and input.
  ctx.fillStyle = INK;
  ctx.font = `400 104px ${SERIF}`;
  ctx.fillText(m.title, X, 270);
  ctx.font = `300 34px ${SANS}`;
  ctx.fillText(m.basedOn, X, 325);

  // Score tile.
  ctx.fillStyle = INK;
  roundRect(ctx, X, 365, W, 220, 28);
  ctx.fillStyle = PAPER;
  ctx.font = `500 28px ${SANS}`;
  ctx.fillText(m.scoreLabel, X + 44, 425);
  ctx.font = `400 150px ${SERIF}`;
  ctx.textAlign = 'right';
  ctx.fillText(m.score, right - 44, 545);
  ctx.textAlign = 'left';

  // Five zones, thin-line rows.
  let y = 625;
  const rowH = 76;
  ctx.fillStyle = STONE;
  ctx.fillRect(X, y, W, 2);
  for (const z of m.zones) {
    ctx.font = `400 48px ${SERIF}`;
    ctx.fillStyle = MUTED;
    ctx.fillText(z.index, X, y + 54);
    const indexW = ctx.measureText(z.index).width + 16;
    ctx.fillStyle = INK;
    ctx.fillText(z.name, X + indexW, y + 54);
    ctx.textAlign = 'right';
    ctx.font = `300 24px ${SANS}`;
    ctx.fillStyle = MUTED;
    ctx.fillText('/km', right, y + 52);
    const unitW = ctx.measureText('/km').width + 10;
    ctx.fillStyle = INK;
    ctx.font = `400 54px ${SERIF}`;
    ctx.fillText(z.pace, right - unitW, y + 55);
    ctx.textAlign = 'left';
    y += rowH;
    ctx.fillStyle = STONE;
    ctx.fillRect(X, y, W, 2);
  }

  // Predictions tiles.
  y += 36;
  ctx.fillStyle = MUTED;
  ctx.font = `500 26px ${SANS}`;
  ctx.fillText(m.predictionsLabel, X, y + 10);
  y += 32;
  const gap = 16;
  const tileW = (W - gap * (m.predictions.length - 1)) / m.predictions.length;
  m.predictions.forEach((p, i) => {
    const tx = X + i * (tileW + gap);
    ctx.fillStyle = CARD;
    roundRect(ctx, tx, y, tileW, 130, 22);
    ctx.fillStyle = INK;
    ctx.font = `500 24px ${SANS}`;
    ctx.fillText(p.label, tx + 24, y + 46);
    ctx.font = `400 46px ${SERIF}`;
    ctx.fillText(p.time, tx + 24, y + 104);
  });

  // Footer.
  ctx.fillStyle = INK;
  ctx.font = `500 24px ${SANS}`;
  ctx.fillText(m.disclaimer, X, CARD_HEIGHT - 92);
  ctx.fillStyle = MUTED;
  ctx.font = `300 24px ${SANS}`;
  ctx.fillText(m.site, X, CARD_HEIGHT - 56);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
  );
}
