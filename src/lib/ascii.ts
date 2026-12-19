const foreground = '@%#MW8B&$0QX';
const background = '....,,::;!?*/\\<>[]{}^~|';
const stepMs = 50;

/** Draw an ASCII grid with per-character emphasis from 0 (background) to 1 (foreground). */
export function createAsciiGrid(columns: number, rows: number) {
  const choices = new Float64Array(columns * rows);
  let lastStep = -1;

  return function drawGrid(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    seconds: number,
    emphasisAt: (column: number, row: number) => number,
  ) {
    const step = Math.floor(seconds * 1000 / stepMs);
    if (step !== lastStep) {
      for (let i = 0; i < choices.length; i++) choices[i] = Math.random();
      lastStep = step;
    }

    const cellWidth = width / columns, cellHeight = height / rows;
    context.save();
    context.font = `bold ${cellHeight}px Menlo, Consolas, monospace`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#fff';
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const emphasis = emphasisAt(column, row);
        const glyphs = emphasis > 0 ? foreground : background;
        const choice = choices[row * columns + column];
        const glyph = glyphs[Math.floor(choice * glyphs.length)];
        context.globalAlpha = .16 + .42 * emphasis;
        context.fillText(glyph, (column + .5) * cellWidth, (row + .5) * cellHeight);
      }
    }
    context.restore();
  };
}
