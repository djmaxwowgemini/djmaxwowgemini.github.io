import { translations } from './translations.js'

const root = document.documentElement
const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const system = matchMedia('(prefers-color-scheme: dark)')
const supported = { en: 'en', zh: 'zh-CN', ja: 'ja' }
const sizes = { comparison: '382 × 644', viewer: '382 × 644', portrait: '669 × 835', landscape: '867 × 635' }
const english = {
  title: document.title,
  description: $('meta[name="description"]').content,
  shotPopup: $('#panel').alt,
  comparisonAlt: $('#shot').alt,
  viewerAlt: 'Cover screen with safe-area guides on the right and bottom',
  portraitAlt: 'Inner portrait screen with safe-area guides above and below the page',
  landscapeAlt: 'Inner landscape screen with the sample photo and details side by side',
  comparisonCaption: $('#caption').textContent,
  viewerCaption: 'Cover screen, 466 × 678. Check the 84 px right inset and the 34 px bottom inset around the booking button.',
  portraitCaption: 'Inner portrait, 669 × 951. Check the top navigation against the 82 px inset and the footer against the 34 px inset.',
  landscapeCaption: 'Inner landscape, 951 × 669. Check the two-column layout with 84 px on the right and 34 px at the bottom.',
  area: 'Safe content',
  copied: 'CSS copied',
  beforeHint: 'The camera covers the save icon, and the booking button crosses the right and bottom guides.',
  afterHint: 'The save icon and booking button are inside the safe area.'
}
for (const el of all('[data-i]')) english[el.dataset.i] = el.textContent
for (const el of all('[data-label]')) english[el.dataset.label] = el.getAttribute('aria-label')

let language, strings, undoCopy
let view = 'comparison'

function showScreens() {
  const asset = name => 'assets/0.2.6/' + language + '-' + name + '-' + root.dataset.theme + '.png'
  $('#shot').src = asset(view)
  $('#shot').alt = strings[view + 'Alt']
  $('#panel').src = asset('popup')
  $('#panel').alt = strings.shotPopup
  $('#dimensions').textContent = strings.area + ' · ' + sizes[view] + ' CSS px'
  $('#caption').textContent = strings[view + 'Caption']
  if ($('#lightbox').open) showFullImage()
}

function render() {
  const browserLanguage = navigator.language.toLowerCase().split('-')[0]
  const preferred = root.dataset.locale === 'auto' ? browserLanguage : root.dataset.locale
  language = Object.hasOwn(supported, preferred) ? preferred : 'en'
  strings = translations[language] || english
  root.lang = supported[language]
  document.title = strings.title
  $('meta[name="description"]').content = strings.description
  for (const el of all('[data-i]')) el.textContent = strings[el.dataset.i]
  for (const el of all('[data-label]')) el.setAttribute('aria-label', strings[el.dataset.label])
  $('#locale').textContent = language.toUpperCase()
  $('#language').value = root.dataset.locale
  $('#theme').value = root.dataset.preference
  const theme = root.dataset.preference
  root.dataset.theme = theme === 'system' ? (system.matches ? 'dark' : 'light') : theme
  $('#theme-picker use').setAttribute('href', '#i-' + theme)
  $('#theme-picker').title = strings.theme + ' · ' + strings[theme]
  $('#change').textContent = strings[$('#example').dataset.state + 'Hint']
  showScreens()
}

function remember(key, value) {
  try { localStorage.setItem('duo-site-' + key, value) } catch { /* Keep the selection for this page. */ }
}
$('#language').addEventListener('change', event => {
  root.dataset.locale = event.target.value
  remember('language', root.dataset.locale)
  render()
})
$('#theme').addEventListener('change', event => {
  root.dataset.preference = event.target.value
  remember('theme', root.dataset.preference)
  render()
})
system.addEventListener('change', () => { if (root.dataset.preference === 'system') render() })
window.addEventListener('languagechange', () => { if (root.dataset.locale === 'auto') render() })

function setMenu(open) {
  $('#navigation').classList.toggle('open', open)
  $('#menu').setAttribute('aria-expanded', String(open))
  $('#menu use').setAttribute('href', open ? '#i-close' : '#i-menu')
}
$('#menu').addEventListener('click', () => setMenu(!$('#navigation').classList.contains('open')))
document.addEventListener('click', event => { if (!event.target.closest('#menu')) setMenu(false) })
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#navigation').classList.contains('open')) {
    setMenu(false)
    $('#menu').focus()
  }
})

for (const choice of all('.switcher button')) {
  choice.addEventListener('click', () => {
    $('#example').dataset.state = choice.dataset.state
    for (const el of all('.switcher button')) el.setAttribute('aria-pressed', String(choice === el))
    $('#change').textContent = strings[choice.dataset.state + 'Hint']
  })
}
$('#guides').addEventListener('click', () => {
  const hidden = $('#example').classList.toggle('hide-guides')
  $('#guides').setAttribute('aria-pressed', String(!hidden))
})

// Match the padding declaration copied by the 0.2.6 viewer.
const insetCSS = 'padding: ' + ['top','right','bottom','left'].map(side => 'env(safe-area-inset-' + side + ', 0px)').join(' ') + ';'
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(insetCSS)
    clearTimeout(undoCopy)
    $('#copy span').textContent = strings.copied
    $('#feedback').textContent = strings.copied
    $('#copy use').setAttribute('href', '#i-check')
    undoCopy = setTimeout(() => {
      $('#copy span').textContent = strings.copy
      $('#feedback').textContent = ''
      $('#copy use').setAttribute('href', '#i-copy')
    }, 1900)
  } catch {
    $('#snippet textarea').value = insetCSS
    $('#snippet').showModal()
    $('#snippet textarea').select()
  }
})

for (const button of all('[data-view]')) {
  button.addEventListener('click', () => {
    view = button.dataset.view
    for (const el of all('[data-view]')) el.setAttribute('aria-pressed', String(el === button))
    showScreens()
  })
}
function showFullImage() {
  $('#view-title').textContent = strings[view]
  $('#full').src = $('#shot').src
  $('#full').alt = $('#shot').alt
  $('.wide-shot').scrollTo(0,0)
}
$('.gallery').addEventListener('click', () => {
  showFullImage()
  $('#lightbox').showModal()
})
for (const dialog of all('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
}
render()
