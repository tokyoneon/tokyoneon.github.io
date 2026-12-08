
(function () {
  var KEY_B64 = 'H17M+mcLR3d7wirB0wwTKJWfSpHnCqEr5t1HDMQCljc='
  var FB = [116, 111, 107, 121, 111, 110, 101, 111, 110, 64, 111, 119, 97, 115, 112, 46, 111, 114, 103]

  function b64ToBytes(b64) {
    var bin = atob(b64)
    var bytes = new Uint8Array(bin.length)
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return bytes
  }

  function fallback() {
    return String.fromCharCode.apply(null, FB)
  }

  async function resolveEmail(ctB64, ivB64) {
    if (!(window.crypto && window.crypto.subtle) || !ctB64 || !ivB64) return fallback()
    try {
      var key = await window.crypto.subtle.importKey('raw', b64ToBytes(KEY_B64), { name: 'AES-GCM' }, false, ['decrypt'])
      var pt = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(ivB64) }, key, b64ToBytes(ctB64))
      return new TextDecoder().decode(pt)
    } catch (e) {
      return fallback()
    }
  }

  async function reveal() {
    var els = document.querySelectorAll('.js-email')
    for (var i = 0; i < els.length; i++) {
      var el = els[i]
      var email = await resolveEmail(el.getAttribute('data-c'), el.getAttribute('data-i'))
      if (!email) continue
      el.setAttribute('href', 'mailto:' + email)
      el.setAttribute('title', email)
      if (el.getAttribute('data-reveal') === 'text') el.textContent = email
      el.removeAttribute('data-c')
      el.removeAttribute('data-i')
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', reveal)
  } else {
    reveal()
  }

  document.addEventListener('astro:page-load', reveal)
})()
