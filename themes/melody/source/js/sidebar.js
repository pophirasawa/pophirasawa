(function () {
  var sidebar = document.getElementById('sidebar')
  var toggle = document.getElementById('toggle-sidebar')
  var backdrop = document.getElementById('sidebar-backdrop')
  if (!sidebar || !toggle || !backdrop) return

  // Match the layout breakpoint, including tablets and narrow desktop windows.
  var mobile = window.matchMedia('(max-width: 1024px)')
  var root = document.documentElement
  var isOpen = false
  var modal = false
  var previousFocus = null
  var background = []

  function setOpen (open, restoreFocus) {
    var wasModal = modal
    modal = open && mobile.matches
    isOpen = open

    if (modal && !wasModal) {
      previousFocus = document.activeElement
      background = Array.from(document.querySelectorAll('body > #nav, #content-outer, body > footer, #toggle-sidebar, #go-up')).map(function (node) {
        return { node: node, inert: node.inert }
      })
    }
    if (!modal && wasModal) {
      background.forEach(function (item) { item.node.inert = item.inert })
      background = []
    }

    root.classList.toggle('blog-sidebar-open', open)
    root.classList.toggle('blog-sidebar-mobile-open', modal)
    sidebar.inert = !open
    sidebar.setAttribute('aria-hidden', String(!open))
    toggle.classList.toggle('on', open)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? '关闭侧栏' : '打开侧栏')
    backdrop.hidden = !modal
    document.querySelectorAll('#page-header').forEach(function (header) {
      header.classList.toggle('open-sidebar', open && !mobile.matches)
    })

    if (modal) {
      sidebar.setAttribute('role', 'dialog')
      sidebar.setAttribute('aria-modal', 'true')
      if (!wasModal) sidebar.querySelector('.sidebar-close').focus({ preventScroll: true })
      background.forEach(function (item) { item.node.inert = true })
    } else {
      sidebar.removeAttribute('role')
      sidebar.removeAttribute('aria-modal')
      if (wasModal && restoreFocus !== false) {
        var target = previousFocus && previousFocus.isConnected ? previousFocus : toggle
        target.focus({ preventScroll: true })
      }
    }
  }

  toggle.hidden = false
  toggle.addEventListener('click', function () { setOpen(!isOpen) })
  sidebar.querySelector('.sidebar-close').addEventListener('click', function () { setOpen(false) })
  backdrop.addEventListener('click', function () { setOpen(false) })
  sidebar.addEventListener('click', function (event) {
    if (modal && event.target.closest('a[href]')) setOpen(false, false)
  })
  document.addEventListener('keydown', function (event) {
    if (!modal) return
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
    } else if (event.key === 'Tab') {
      var focusable = Array.from(sidebar.querySelectorAll('a[href], button, [tabindex="0"]')).filter(function (node) {
        return !node.disabled && node.getClientRects().length > 0
      })
      var first = focusable[0]
      var last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  })
  mobile.addEventListener('change', function () {
    setOpen(!mobile.matches && sidebar.dataset.display === 'true')
  })
  setOpen(!mobile.matches && sidebar.dataset.display === 'true')
})()

$(function () {
  $('.toggle-sidebar-info > button').on('click', function () {
    var toggleText = $(this).attr('data-toggle')
    $(this).attr('data-toggle', $(this).text())
    $(this).text(toggleText)
    changeSideBarInfo()
  })
  function changeSideBarInfo () {
    if ($('.author-info').is(':visible')) {
      $('.author-info').velocity('stop')
        .velocity('transition.slideLeftOut', {
          duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
          complete: function () {
            $('.sidebar-toc').velocity('stop')
              .velocity('transition.slideRightIn', { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500 })
          }
        })
    } else {
      $('.sidebar-toc').velocity('stop')
        .velocity('transition.slideRightOut', {
          duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
          complete: function () {
            $('.author-info').velocity('stop')
              .velocity('transition.slideLeftIn', { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500 })
          }
        })
    }
  }
})
