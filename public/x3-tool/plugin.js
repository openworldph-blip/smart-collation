/* Runs on the reader's own HTTP origin. No internet, Shortcut or cloud service. */
(function () {
  'use strict';
  function inspectBMP(buffer) {
    const b = new DataView(buffer);
    if (buffer.byteLength < 54 || b.getUint16(0, true) !== 0x4d42 ||
        b.getUint32(14, true) !== 40 || b.getInt32(18, true) !== 528 ||
        b.getInt32(22, true) !== 792 || b.getUint16(26, true) !== 1 ||
        b.getUint16(28, true) !== 24 || b.getUint32(30, true) !== 0 ||
        b.getUint32(10, true) !== 54 || b.getUint32(2, true) !== buffer.byteLength ||
        buffer.byteLength !== 54 + 528 * 792 * 3) {
      throw new Error('Choose an original 528 x 792 BMP saved by Request Form.');
    }
    return new Uint8Array(buffer);
  }
  async function replaceSleep(buffer, request = fetch, progress = function () {}) {
    const original = inspectBMP(buffer);
    const form = new FormData();
    form.append('file', new Blob([original], {type: 'image/bmp'}), 'sleep.bmp');
    progress('Uploading sleep.bmp...');
    const uploaded = await request('/upload?path=%2F&overwrite=1', {method: 'POST', body: form});
    if (!uploaded.ok) throw new Error('Upload rejected (HTTP ' + uploaded.status + '). No deletion was attempted.');
    progress('Reading sleep.bmp back from your X3...');
    const response = await request('/download?path=%2Fsleep.bmp&verify=' + Date.now() + '-' + Math.random(),
      {cache: 'no-store', headers: {'Cache-Control': 'no-cache'}});
    if (!response.ok) throw new Error('Could not read back sleep.bmp (HTTP ' + response.status + ').');
    const actual = new Uint8Array(await response.arrayBuffer());
    if (actual.length !== original.length || actual.some((v, i) => v !== original[i])) {
      throw new Error('The file on the reader did not match the selected BMP.');
    }
    return {verified: true};
  }
  async function timedFetch(url, options) {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetch(url, Object.assign({}, options, {signal: controller.signal}));
      // Consume inside the timeout, including the download body.
      const body = await response.arrayBuffer();
      return {ok: response.ok, status: response.status, arrayBuffer: async () => body};
    } finally { clearTimeout(timer); }
  }
  function render(container) {
    container.innerHTML = '<section style="font:16px/1.5 system-ui;max-width:640px;margin:auto">' +
      '<h2>Replace sleep image</h2><p>Choose the BMP you saved from Request Form. Check its date below, then replace the active sleep image on your reader.</p>' +
      '<label style="display:block;font-weight:bold">Choose BMP<input data-bmp type="file" accept=".bmp,image/bmp" style="display:block;margin:12px 0;max-width:100%"></label>' +
      '<p data-name style="overflow-wrap:anywhere"></p><canvas data-preview width="528" height="792" hidden style="width:264px;max-width:100%;height:auto;border:1px solid #777"></canvas>' +
      '<label data-confirm-row hidden style="margin:16px 0"><input data-confirm type="checkbox"> I checked the date in this preview.</label>' +
      '<button data-replace disabled style="padding:14px 20px;font:inherit;background:#246047;color:white;border:0;border-radius:10px;min-height:48px">Replace sleep image</button>' +
      '<p data-status role="status" aria-live="polite"></p><small>Uses only <strong>/sleep.bmp in Home</strong>. CrossPoint gives it priority over sleep-folder images, so those files can stay. No books or sleep-folder files are deleted. One selected page becomes the active image.</small></section>';
    const find = key => container.querySelector('[data-' + key + ']');
    const input = find('bmp'), canvas = find('preview'), confirm = find('confirm'), button = find('replace'), status = find('status');
    let selected = null, busy = false;
    const updateButton = () => { button.disabled = busy || !selected || !confirm.checked; };
    confirm.onchange = updateButton;
    input.onchange = async () => {
      selected = null; confirm.checked = false; canvas.hidden = true; find('confirm-row').hidden = true;
      status.textContent = ''; find('name').textContent = ''; updateButton();
      const file = input.files && input.files[0]; if (!file) return;
      try {
        if (file.size !== 54 + 528 * 792 * 3) throw new Error('Choose an original 528 x 792 BMP saved by Request Form.');
        const buffer = await file.arrayBuffer(), bytes = inspectBMP(buffer), ctx = canvas.getContext('2d'), pixels = ctx.createImageData(528, 792);
        for (let y = 0; y < 792; y++) for (let x = 0; x < 528; x++) {
          const source = 54 + ((791 - y) * 528 + x) * 3, dest = (y * 528 + x) * 4;
          pixels.data[dest] = bytes[source + 2]; pixels.data[dest + 1] = bytes[source + 1];
          pixels.data[dest + 2] = bytes[source]; pixels.data[dest + 3] = 255;
        }
        ctx.putImageData(pixels, 0, 0); selected = buffer;
        find('name').textContent = file.name + ' - check the printed delivery date in this image.';
        canvas.hidden = false; find('confirm-row').hidden = false;
      } catch (error) { status.textContent = error.message; }
      updateButton();
    };
    button.onclick = async () => {
      if (busy || !selected || !confirm.checked) return;
      busy = true; input.disabled = true; confirm.disabled = true; updateButton();
      try {
        await replaceSleep(selected, timedFetch, message => { status.textContent = message; });
        status.textContent = 'X3 updated successfully. The file on your reader matches this preview. Exit File Transfer, then put your X3 to sleep.';
        confirm.checked = false;
      } catch (error) {
        status.textContent = 'Update not verified. ' + (error.name === 'AbortError' ? 'Connection timed out.' : error.message) +
          ' Keep File Transfer open and check the connection before retrying. The reader may have received the upload; no cleanup or deletion was attempted.';
      } finally { busy = false; input.disabled = false; confirm.disabled = false; updateButton(); }
    };
  }
  if (typeof module !== 'undefined') module.exports = {inspectBMP, replaceSleep, render};
  if (typeof CrossPoint !== 'undefined') CrossPoint.registerPlugin(render);
}());
