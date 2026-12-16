const video = document.getElementById('camera');
const emptyState = document.getElementById('emptyState');
const cameraSelect = document.getElementById('cameraSelect');
const statusLabel = document.getElementById('status');
const pauseButton = document.getElementById('pauseButton');
const refreshButton = document.getElementById('refreshButton');
let activeStream = null;
let paused = false;
let devices = [];
let savedSettings = {};

function setStatus(message) { statusLabel.textContent = message; }

async function stopCamera() {
  if (activeStream) {
    activeStream.getTracks().forEach(track => track.stop());
    activeStream = null;
  }
  video.srcObject = null;
  video.style.display = 'none';
  emptyState.style.display = 'flex';
}

async function loadCameras() {
  if (!navigator.mediaDevices?.enumerateDevices) {
    setStatus('دسترسی به دوربین پشتیبانی نمی‌شود');
    emptyState.textContent = 'این سیستم امکان شناسایی دوربین را فراهم نکرد.';
    return;
  }
  try {
    devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
    const previous = cameraSelect.value;
    cameraSelect.innerHTML = '';
    if (!devices.length) {
      const option = document.createElement('option');
      option.value = ''; option.textContent = 'دوربینی پیدا نشد';
      cameraSelect.append(option);
      setStatus('دوربینی پیدا نشد');
      return;
    }
    devices.forEach((device, index) => {
      const option = document.createElement('option');
      option.value = device.deviceId;
      option.textContent = device.label || `دوربین ${index + 1}`;
      cameraSelect.append(option);
    });
    if (devices.some(d => d.deviceId === previous)) cameraSelect.value = previous;
  } catch (error) {
    setStatus('خطا در شناسایی دوربین');
  }
}

async function startCamera(deviceId) {
  await stopCamera();
  paused = false;
  pauseButton.textContent = 'Ⅱ';
  try {
    const videoConstraint = deviceId ? { deviceId: { exact: deviceId } } : true;
    activeStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { ...((typeof videoConstraint === 'object') ? videoConstraint : {}), width: { ideal: 1280 }, height: { ideal: 1280 } }
    });
    video.srcObject = activeStream;
    video.style.display = 'block';
    emptyState.style.display = 'none';
    await video.play();
    const track = activeStream.getVideoTracks()[0];
    setStatus(track?.label || 'دوربین فعال است');
    await loadCameras();
    if (track) {
      const current = devices.find(d => d.label === track.label);
      if (current) cameraSelect.value = current.deviceId;
    }
  } catch (error) {
    await stopCamera();
    const messages = {
      NotAllowedError: 'اجازه دسترسی به دوربین داده نشد',
      NotFoundError: 'دوربین سازگار پیدا نشد',
      NotReadableError: 'دوربین در برنامه دیگری مشغول است'
    };
    const message = messages[error.name] || `خطا: ${error.message}`;
    emptyState.textContent = `${message}؛ دوربین را در ویندوز و OBS بررسی کنید.`;
    setStatus(message);
  }
}

cameraSelect.addEventListener('change', () => {
  if (cameraSelect.value) {
    window.circleCam.saveCamera(cameraSelect.value);
    startCamera(cameraSelect.value);
  }
});
refreshButton.addEventListener('click', async () => {
  await loadCameras();
  if (!activeStream && devices.length) startCamera(cameraSelect.value || undefined);
});
pauseButton.addEventListener('click', () => {
  if (!activeStream) return;
  paused = !paused;
  activeStream.getVideoTracks().forEach(track => { track.enabled = !paused; });
  pauseButton.textContent = paused ? '▶' : 'Ⅱ';
  setStatus(paused ? 'تصویر متوقف شد' : 'دوربین فعال است');
});
document.getElementById('hideButton').addEventListener('click', () => window.circleCam.minimize());
document.getElementById('quitButton').addEventListener('click', () => window.circleCam.quit());

const resizeGrips = document.querySelectorAll('.resize-grip');
let resizeState = null;
const MIN_SIZE = 40;
const MAX_SIZE = 1200;

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

function onResizeMove(event) {
  if (!resizeState) return;
  const s = resizeState;
  const dx = event.screenX - s.startX;
  const dy = event.screenY - s.startY;
  const edge = s.edge;
  let left = s.x;
  let top = s.y;
  let width = s.width;
  let height = s.height;

  const horizontal = edge.includes('e') || edge.includes('w');
  const vertical = edge.includes('n') || edge.includes('s');
  if (horizontal) {
    if (edge.includes('e')) width = s.width + dx;
    if (edge.includes('w')) { width = s.width - dx; left = s.x + dx; }
  }
  if (vertical) {
    if (edge.includes('s')) height = s.height + dy;
    if (edge.includes('n')) { height = s.height - dy; top = s.y + dy; }
  }

  // Ctrl locks the frame to a true square. On corner drags, use the larger movement.
  if (event.ctrlKey) {
    let delta;
    if (horizontal && vertical) delta = Math.abs(dx) >= Math.abs(dy) ? (edge.includes('e') ? dx : -dx) : (edge.includes('s') ? dy : -dy);
    else if (horizontal) delta = edge.includes('e') ? dx : -dx;
    else delta = edge.includes('s') ? dy : -dy;
    const base = horizontal && vertical ? Math.max(s.width, s.height) : (horizontal ? s.width : s.height);
    const size = clamp(base + delta, MIN_SIZE, MAX_SIZE);
    width = size;
    height = size;
    if (edge.includes('w')) left = s.x + s.width - size;
    else if (!horizontal && edge.includes('n')) left = s.x + (s.width - size) / 2;
    if (edge.includes('n')) top = s.y + s.height - size;
    else if (!vertical && edge.includes('w')) top = s.y + (s.height - size) / 2;
    else if (!horizontal && !vertical) top = s.y;
  } else {
    width = clamp(width, MIN_SIZE, MAX_SIZE);
    height = clamp(height, MIN_SIZE, MAX_SIZE);
    if (edge.includes('w')) left = s.x + s.width - width;
    if (edge.includes('n')) top = s.y + s.height - height;
  }

  window.circleCam.setBounds({ x: Math.round(left), y: Math.round(top), width: Math.round(width), height: Math.round(height) });
}

function stopResize() {
  if (!resizeState) return;
  resizeState = null;
  window.removeEventListener('pointermove', onResizeMove);
  window.removeEventListener('pointerup', stopResize);
  window.removeEventListener('pointercancel', stopResize);
}

resizeGrips.forEach(grip => {
  grip.addEventListener('pointerdown', event => {
    event.preventDefault();
    event.stopPropagation();
    resizeState = {
      edge: grip.dataset.edge,
      startX: event.screenX,
      startY: event.screenY,
      x: window.screenX,
      y: window.screenY,
      width: window.innerWidth,
      height: window.innerHeight
    };
    window.addEventListener('pointermove', onResizeMove);
    window.addEventListener('pointerup', stopResize);
    window.addEventListener('pointercancel', stopResize);
  });
});

(async () => {
  try { savedSettings = await window.circleCam.getSettings(); } catch {}
  await loadCameras();
  if (devices.length) {
    const preferred = devices.find(d => d.deviceId === savedSettings.cameraDeviceId);
    if (preferred) cameraSelect.value = preferred.deviceId;
    await startCamera(cameraSelect.value || undefined);
  }
  else setStatus('دوربین پیدا نشد؛ OBS Virtual Camera را روشن کنید');
})();
