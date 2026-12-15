// Applies the saved theme before first paint (external file keeps the CSP free of inline scripts).
try {
  var s = JSON.parse(localStorage.getItem('btc-preferences') || '{}')
  var t = s && s.state && s.state.theme
  if (t === 'celestial' || t === 'midnight') document.documentElement.setAttribute('data-theme', t)
} catch (e) {}
// Hide the prerendered SEO markup while the app boots; show it again if the app never mounts.
document.documentElement.classList.add('js')
setTimeout(function () {
  if (!document.documentElement.hasAttribute('data-app-ready')) document.documentElement.classList.remove('js')
}, 5000)
