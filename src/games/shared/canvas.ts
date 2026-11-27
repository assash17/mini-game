export function fitCanvasToDisplay(
  canvas: HTMLCanvasElement,
  logicW: number,
  logicH: number,
  maxCssWidth: number
): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }
  const cssW = Math.min(maxCssWidth, window.innerWidth * 0.92);
  const cssH = (cssW * logicH) / logicW;
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  ctx.setTransform((canvas.width / logicW), 0, 0, (canvas.height / logicH), 0, 0);
  return ctx;
}

export function clientToLogic(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  logicW: number,
  logicH: number
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * logicW;
  const y = ((clientY - rect.top) / rect.height) * logicH;
  return { x, y };
}