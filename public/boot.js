// Local file previews cannot load ES modules in all browsers.
{
  const offline = location.protocol === 'file:'
  const script = document.createElement('script')
  if (!offline) script.type = 'module'
  script.src = new URL(offline ? 'offline.js' : 'site.js', document.currentScript.src)
  document.head.appendChild(script)
}
