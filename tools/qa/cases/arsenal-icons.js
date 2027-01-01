await testPlace('road', 623); G.foes = [];
const ids = Object.keys(NORTH_TOOLS); BAG.arms.push(...ids);
const sheet = document.createElement('canvas'), z = 2;
sheet.width = 237 * 3 * z; sheet.height = 68 * 4 * z;
const ctx = sheet.getContext('2d'); ctx.scale(z, z); ctx.imageSmoothingEnabled = false;
if (!MEDALS.heavy) buildKeys();
const seen = new Set();
for (const [j, id] of ids.entries()) {
  BAG.arm = id; refit(); P.might = 0; syncKeys();
  const a = arm(), slot = icon(id), sigil = artSign(id);
  const x = j % 3 * 237, y = Math.floor(j / 3) * 68;
  ctx.fillStyle = j % 2 ? '#30251d' : '#1f1712'; ctx.fillRect(x, y, 237, 68);
  ctx.drawImage(slot, x + 5, y + 22); ctx.drawImage(sigil.canvas(), x + 34, y + 20);
  ctx.drawImage(MEDALS.light.base, x + 66, y + 2); ctx.drawImage(MEDALS.heavy.base, x + 130, y + 8);
  ctx.drawImage(MEDALS.block.base, x + 183, y + 8);
  const img = slot.toDataURL(); check('значок ' + id, !seen.has(img) && img.length > 230); seen.add(img);
  check('приём ' + id, !!ASMASK[id] && !!ARTS[id] && artKey(id).w === 50);
  check('обе кнопки ' + id, MEDALS.light.was === (a.key || a.look) && MEDALS.heavy.was === a.look);
}
__save(sheet, 'arsenal-insignia');
