/*!
 * UTMax — script de rastreamento de UTMs.
 *
 * Uso na página de vendas e no checkout:
 *   <script src="https://SEU-DOMINIO/utmax.js" data-pixel-id="px_xxx" async></script>
 *
 * Atributos opcionais no <script>:
 *   data-endpoint="https://SEU-DOMINIO/api/utmax/track"  endpoint alternativo
 *   data-prevent-sck="true"    não sobrescreve src/sck já presentes na URL
 *   data-checkout-hosts="pay.exemplo.com,seguro.exemplo.com"  domínios do checkout
 *   data-no-auto-append="true" não injeta os parâmetros nos links de saída
 */
(function () {
  'use strict'

  var script =
    document.currentScript ||
    (function () {
      var all = document.getElementsByTagName('script')
      for (var i = all.length - 1; i >= 0; i--) {
        if (all[i].src && all[i].src.indexOf('utmax.js') !== -1) return all[i]
      }
      return null
    })()

  if (!script) return

  var origin = (function () {
    try {
      return new URL(script.src).origin
    } catch {
      return ''
    }
  })()

  var config = {
    pixelId: script.getAttribute('data-pixel-id') || '',
    endpoint: script.getAttribute('data-endpoint') || origin + '/api/utmax/track',
    preventSck: script.getAttribute('data-prevent-sck') === 'true',
    autoAppend: script.getAttribute('data-no-auto-append') !== 'true',
    checkoutHosts: (script.getAttribute('data-checkout-hosts') || '')
      .split(',')
      .map(function (host) {
        return host.trim().toLowerCase()
      })
      .filter(Boolean),
  }

  var STORAGE_KEY = 'utmax:tracking'
  var VISITOR_KEY = 'utmax:vid'
  var SESSION_KEY = 'utmax:sid'
  var SESSION_TTL = 30 * 60 * 1000
  var PARAMS = ['utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term', 'src', 'sck']
  var CLICK_IDS = ['fbclid', 'gclid', 'ttclid', 'kwai_click_id']

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return readCookie(key)
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      /* modo privado */
    }
    writeCookie(key, value)
  }

  function readCookie(name) {
    var match = document.cookie.match('(^|;)\\s*' + name.replace(/:/g, '%3A') + '\\s*=\\s*([^;]+)')
    return match ? decodeURIComponent(match[2]) : null
  }

  function writeCookie(name, value) {
    var expires = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString()
    document.cookie =
      encodeURIComponent(name) + '=' + encodeURIComponent(value) + ';expires=' + expires + ';path=/;SameSite=Lax'
  }

  function uid(prefix) {
    var random =
      window.crypto && window.crypto.randomUUID
        ? window.crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2) + Date.now().toString(36)
    return prefix + '_' + random
  }

  function visitorId() {
    var id = safeGet(VISITOR_KEY)
    if (!id) {
      id = uid('vis')
      safeSet(VISITOR_KEY, id)
    }
    return id
  }

  function sessionId() {
    var raw = safeGet(SESSION_KEY)
    var now = Date.now()
    if (raw) {
      try {
        var parsed = JSON.parse(raw)
        if (parsed.id && now - parsed.at < SESSION_TTL) {
          safeSet(SESSION_KEY, JSON.stringify({ id: parsed.id, at: now }))
          return parsed.id
        }
      } catch {
        /* valor corrompido */
      }
    }
    var id = uid('ses')
    safeSet(SESSION_KEY, JSON.stringify({ id: id, at: now }))
    return id
  }

  function currentQuery() {
    return new URLSearchParams(window.location.search)
  }

  /** Última atribuição válida: a URL atual manda; se não houver UTM, mantém o armazenado. */
  function resolveTracking() {
    var query = currentQuery()
    var stored = {}
    try {
      stored = JSON.parse(safeGet(STORAGE_KEY) || '{}')
    } catch {
      stored = {}
    }

    var incoming = {}
    var hasIncoming = false

    PARAMS.concat(CLICK_IDS).forEach(function (key) {
      var value = query.get(key)
      if (value) {
        incoming[key] = value
        if (key.indexOf('utm_') === 0) hasIncoming = true
      }
    })

    if (config.preventSck) {
      delete incoming.src
      delete incoming.sck
    }

    var result = hasIncoming ? incoming : stored
    // Click ids da URL atual sempre valem, mesmo sem UTM nova.
    CLICK_IDS.forEach(function (key) {
      if (incoming[key]) result[key] = incoming[key]
    })

    if (!result.utm_source && document.referrer && !hasIncoming && !stored.utm_source) {
      try {
        var referrerHost = new URL(document.referrer).hostname
        if (referrerHost && referrerHost.indexOf(window.location.hostname) === -1) {
          result.utm_source = referrerHost
          result.utm_medium = 'referral'
        }
      } catch {
        /* referrer inválido */
      }
    }

    safeSet(STORAGE_KEY, JSON.stringify(result))
    return result
  }

  var tracking = resolveTracking()

  function trackingPayload() {
    return {
      utm_source: tracking.utm_source || null,
      utm_campaign: tracking.utm_campaign || null,
      utm_medium: tracking.utm_medium || null,
      utm_content: tracking.utm_content || null,
      utm_term: tracking.utm_term || null,
      src: tracking.src || null,
      sck: tracking.sck || null,
    }
  }

  function send(type) {
    if (!config.pixelId) return
    var payload = {
      pixelId: config.pixelId,
      type: type,
      visitorId: visitorId(),
      sessionId: sessionId(),
      url: window.location.href,
      referrer: document.referrer || null,
      tracking: trackingPayload(),
      fbclid: tracking.fbclid || null,
      gclid: tracking.gclid || null,
      ttclid: tracking.ttclid || null,
    }

    var body = JSON.stringify(payload)
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(config.endpoint, new Blob([body], { type: 'text/plain;charset=UTF-8' }))
        return
      }
    } catch {
      /* cai no fetch */
    }

    try {
      fetch(config.endpoint, { method: 'POST', body: body, keepalive: true, mode: 'cors' })
    } catch {
      /* falha silenciosa: rastreamento nunca quebra a página */
    }
  }

  /** Propaga os parâmetros para o checkout, que os devolve no webhook. */
  function decorate(url) {
    try {
      var target = new URL(url, window.location.href)
      if (target.protocol !== 'http:' && target.protocol !== 'https:') return url

      var sameHost = target.hostname === window.location.hostname
      var isCheckout = config.checkoutHosts.some(function (host) {
        return target.hostname.indexOf(host) !== -1
      })
      if (!sameHost && !isCheckout && config.checkoutHosts.length) return url

      PARAMS.concat(CLICK_IDS).forEach(function (key) {
        if (tracking[key] && !target.searchParams.get(key)) {
          target.searchParams.set(key, tracking[key])
        }
      })
      return target.toString()
    } catch {
      return url
    }
  }

  function decorateAll() {
    if (!config.autoAppend) return
    var links = document.getElementsByTagName('a')
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href')
      if (!href || href.indexOf('#') === 0 || href.indexOf('javascript:') === 0) continue
      links[i].setAttribute('href', decorate(href))
    }
  }

  function isCheckoutPage() {
    var host = window.location.hostname.toLowerCase()
    var path = window.location.pathname.toLowerCase()
    var known = ['pay.', 'checkout', 'seguro', 'pagamento', 'kiwify', 'hotmart', 'monetizze', 'perfectpay', 'ticto']
    return known.some(function (token) {
      return host.indexOf(token) !== -1 || path.indexOf(token) !== -1
    })
  }

  send('pageview')
  if (isCheckoutPage()) send('initiate_checkout')

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', decorateAll)
  } else {
    decorateAll()
  }

  // Links criados depois do carregamento (páginas de VSL costumam revelar o botão).
  if (window.MutationObserver && config.autoAppend) {
    new MutationObserver(decorateAll).observe(document.documentElement, { childList: true, subtree: true })
  }

  window.utmax = {
    config: config,
    tracking: trackingPayload(),
    visitorId: visitorId(),
    sessionId: sessionId(),
    track: send,
    decorate: decorate,
  }
})()
