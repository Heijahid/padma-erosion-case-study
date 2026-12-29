/* Ground coordinates from two landmarks. A is the origin, and the B direction is the x axis.
   The same two landmarks marked in every image put all images in one frame, whatever their size or rotation. */
(function (root) {
  'use strict';
  function frame(A, B, metres) {
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy);
    if (!(L > 0)) throw new Error('The two landmarks are at the same place');
    if (!(metres > 0)) throw new Error('Enter the real distance between the landmarks');
    const s = metres / L, ux = dx / L, uy = dy / L;
    return { scale: s,
      toGround: p => ({ x: ((p.x - A.x) * ux + (p.y - A.y) * uy) * s, y: ((p.x - A.x) * -uy + (p.y - A.y) * ux) * s }),
      toImage: g => ({ x: A.x + (g.x * ux - g.y * uy) / s, y: A.y + (g.x * uy + g.y * ux) / s }) };
  }
  // Transect: from the asset towards the river. along = distance to the bank, off = how far the click is from the line.
  function measure(asset, river, bank) {
    const dx = river.x - asset.x, dy = river.y - asset.y, L = Math.hypot(dx, dy);
    if (!(L > 0)) throw new Error('Asset and river points are at the same place');
    const bx = bank.x - asset.x, by = bank.y - asset.y;
    return { along: (bx * dx + by * dy) / L, off: Math.abs(bx * dy - by * dx) / L };
  }
  const api = { frame, measure };
  if (typeof module !== 'undefined') module.exports = api; else root.GEO = api;
})(typeof window !== 'undefined' ? window : globalThis);
