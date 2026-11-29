type Rect = { x: number; y: number; width: number; height: number };

/** Generated sheets have uneven gutters. Keep each silhouette in its own frame. */
export function isolateAtlas(
  source: HTMLImageElement | HTMLCanvasElement,
  frames: Rect[],
) {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d")!;
  context.drawImage(source, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { width, height, data } = pixels;
  const colors = new Uint32Array(data.buffer);
  const seen = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const groups = frames.map(() => [] as number[]);
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || data[start * 4 + 3] < 32) continue;
    let count = 1;
    queue[0] = start;
    seen[start] = 1;
    const overlaps = frames.map(() => 0);
    const visit = (next: number) => {
      if (!seen[next] && data[next * 4 + 3] >= 32) {
        seen[next] = 1;
        queue[count++] = next;
      }
    };
    for (let head = 0; head < count; head++) {
      const pixel = queue[head];
      const x = pixel % width;
      const y = Math.floor(pixel / width);
      for (let i = 0; i < frames.length; i++) {
        const frame = frames[i];
        if (
          x >= frame.x &&
          x < frame.x + frame.width &&
          y >= frame.y &&
          y < frame.y + frame.height
        )
          overlaps[i]++;
      }
      // Avoid allocating a neighbor array for every opaque pixel.
      if (x) visit(pixel - 1);
      if (x + 1 < width) visit(pixel + 1);
      if (y) visit(pixel - width);
      if (y + 1 < height) visit(pixel + width);
    }
    // Tiny detached flecks belong to the cell containing them. Larger connected
    // silhouettes may cross a gutter, so assign the whole object by overlap.
    const overlap = Math.max(...overlaps);
    if (!overlap) continue;
    const owner = overlaps.indexOf(overlap);
    for (let i = 0; i < count; i++) groups[owner].push(queue[i]);
  }
  context.clearRect(0, 0, width, height);
  context.imageSmoothingEnabled = false;
  groups.forEach((group, index) => {
    if (!group.length) return;
    let left = width,
      top = height,
      right = 0,
      bottom = 0;
    for (const pixel of group) {
      const x = pixel % width,
        y = Math.floor(pixel / width);
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x + 1);
      bottom = Math.max(bottom, y + 1);
    }
    // Each draw gets its own source. WebKit can defer copying a canvas until
    // after the next frame has already overwritten that canvas.
    const isolated = document.createElement("canvas");
    isolated.width = right - left;
    isolated.height = bottom - top;
    const mask = isolated.getContext("2d")!;
    const image = mask.createImageData(isolated.width, isolated.height);
    const output = new Uint32Array(image.data.buffer);
    for (const pixel of group) {
      const x = (pixel % width) - left;
      const y = Math.floor(pixel / width) - top;
      output[y * isolated.width + x] = colors[pixel];
    }
    mask.putImageData(image, 0, 0);
    const frame = frames[index];
    const scale = Math.min(
      1,
      (frame.width - 4) / (right - left),
      (frame.height - 4) / (bottom - top),
    );
    const w = (right - left) * scale,
      h = (bottom - top) * scale;
    const x = Math.max(
      frame.x + 2,
      Math.min(left, frame.x + frame.width - w - 2),
    );
    const y = Math.max(
      frame.y + 2,
      Math.min(top, frame.y + frame.height - h - 2),
    );
    context.drawImage(isolated, x, y, w, h);
  });
  return canvas;
}

export function gridFrames(
  width: number,
  height: number,
  columns: number,
  rows: number,
): Rect[] {
  return Array.from({ length: columns * rows }, (_, i) => {
    const x = Math.round(((i % columns) * width) / columns);
    const y = Math.round((Math.floor(i / columns) * height) / rows);
    return {
      x,
      y,
      width: Math.round((((i % columns) + 1) * width) / columns) - x,
      height: Math.round(((Math.floor(i / columns) + 1) * height) / rows) - y,
    };
  });
}
