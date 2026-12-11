const phoneInput = document.getElementById('phoneInput');
const lookupBtn = document.getElementById('lookupBtn');
const lookupResult = document.getElementById('lookupResult');
const startShare = document.getElementById('startShare');
const stopShare = document.getElementById('stopShare');
const locationStatus = document.getElementById('locationStatus');
const coordinates = document.getElementById('coordinates');
const copyLocation = document.getElementById('copyLocation');
const menuBtn = document.getElementById('menuBtn');
let watchId = null;
let latestCoordinates = '';

menuBtn?.addEventListener('click', () => document.querySelector('nav').classList.toggle('open'));
document.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => document.querySelector('nav').classList.remove('open')));

function getCountryHint(number) {
  const n = number.replace(/\D/g, '');
  if (number.trim().startsWith('+91') || (n.length === 10 && !number.trim().startsWith('+'))) return 'India (+91) — likely format';
  if (number.trim().startsWith('+1')) return 'North American Numbering Plan (+1)';
  if (number.trim().startsWith('+44')) return 'United Kingdom (+44)';
  if (number.trim().startsWith('+61')) return 'Australia (+61)';
  if (number.trim().startsWith('+971')) return 'United Arab Emirates (+971)';
  return 'Country code entered — country identification requires a complete international number';
}
lookupBtn.addEventListener('click', () => {
  const raw = phoneInput.value.trim();
  const digits = raw.replace(/\D/g, '');
  if (!raw || digits.length < 7 || digits.length > 15) {
    lookupResult.innerHTML = '<span class="result-icon">!</span><span>Please enter a number containing 7 to 15 digits.</span>';
    return;
  }
  const hint = getCountryHint(raw);
  lookupResult.innerHTML = `<span class="result-icon">✓</span><span><b>Number format looks plausible.</b><br>${hint}<br><small>Basic validation only. This does not verify ownership, exact location, identity, or current carrier.</small></span>`;
});

function showPosition(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  latestCoordinates = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  coordinates.textContent = `Latitude: ${lat.toFixed(6)} · Longitude: ${lon.toFixed(6)} · Accuracy: about ${Math.round(position.coords.accuracy)} m`;
  locationStatus.textContent = 'Your device is sharing location in this browser session.';
  copyLocation.disabled = false;
}
function locationError(error) {
  const messages = {
    1: 'Permission denied. Allow location access in your browser settings if you want to share.',
    2: 'Your device could not determine a location. Check GPS and try again.',
    3: 'Location request timed out. Please try again.'
  };
  locationStatus.textContent = messages[error.code] || 'Unable to access location.';
  stopSharing();
}
function stopSharing() {
  if (watchId !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
  watchId = null;
  startShare.disabled = false;
  stopShare.disabled = true;
  if (latestCoordinates) locationStatus.textContent = 'Location updates stopped. Your last coordinates remain visible in this tab.';
}
startShare.addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    locationStatus.textContent = 'Geolocation is not supported by this browser.';
    return;
  }
  if (!window.isSecureContext) {
    locationStatus.textContent = 'GPS requires a secure HTTPS website. Open the deployed GitHub Pages website.';
    return;
  }
  startShare.disabled = true;
  stopShare.disabled = false;
  locationStatus.textContent = 'Waiting for your browser location permission…';
  watchId = navigator.geolocation.watchPosition(showPosition, locationError, {enableHighAccuracy:true, maximumAge:5000, timeout:20000});
});
stopShare.addEventListener('click', stopSharing);
copyLocation.addEventListener('click', async () => {
  if (!latestCoordinates) return;
  try { await navigator.clipboard.writeText(`My voluntarily shared coordinates: ${latestCoordinates}`); copyLocation.textContent = 'Copied!'; }
  catch { copyLocation.textContent = latestCoordinates; }
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
}