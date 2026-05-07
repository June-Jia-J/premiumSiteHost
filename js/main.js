/**
 * 精品网站托管 - 全局交互：Mock 链接、Mock 弹窗（Toast）、锚点平滑滚动
 */
(function () {
  var MOCK_HREF = 'https://www.baidu.com';
  var MOCK_TOAST_MSG = '感谢您的咨询！我们已记录您的意向，客服将尽快与您联系。';
  /** Toast 自动关闭时间（毫秒），可改为 0 不自动关闭 */
  var TOAST_DURATION = 3000;

  var TOAST_CONTAINER_STYLE = 'position:fixed;top:24px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
    'display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;';

  function getToastContainer() {
    var container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      document.body.appendChild(container);
    }
    container.style.cssText = TOAST_CONTAINER_STYLE;
    return container;
  }

  function escapeHtml(str) {
    if (str == null) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /** 线条感 SVG 图标（描边、无填充），颜色由 CSS .toast-icon 的 color 控制 */
  function getToastIconSvg(type) {
    var attrs = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="22" height="22"';
    var icons = {
      info: '<svg ' + attrs + '><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><circle cx="12" cy="8" r="1"/></svg>',
      success: '<svg ' + attrs + '><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg>',
      warning: '<svg ' + attrs + '><path d="M12 3l10 18H2L12 3z"/><path d="M12 9v4"/><circle cx="12" cy="17" r="1"/></svg>',
      error: '<svg ' + attrs + '><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>'
    };
    return icons[type] || icons.info;
  }

  /**
   * Toast 提示（参考 Ant Design Message 效果）
   * @param {string} content - 提示文案
   * @param {string} [type='info'] - 'info' | 'success' | 'warning' | 'error'，图标与颜色由 CSS 控制
   * @param {number} [duration] - 自动关闭时间（毫秒），默认 TOAST_DURATION，传 0 不自动关闭
   */
  function toast(content, type, duration) {
    type = type || 'info';
    duration = duration !== undefined ? duration : TOAST_DURATION;

    var container = getToastContainer();
    var iconSvg = getToastIconSvg(type);

    var el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.setAttribute('role', 'alert');
    el.style.cssText = 'display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:12px 20px;' +
      'background:#fff;color:#1e293b;font-size:14px;font-weight:500;line-height:1.5;letter-spacing:0.01em;' +
      'border:1px solid #e2e8f0;border-radius:12px;' +
      'box-shadow:0 4px 12px rgba(0,0,0,.06),0 0 1px rgba(0,0,0,.04);' +
      'pointer-events:auto;opacity:1;';
    el.innerHTML =
      '<span class="toast-icon toast-icon-svg" aria-hidden="true" style="flex-shrink:0;width:22px;height:22px;">' + iconSvg + '</span>' +
      '<span class="toast-content">' + escapeHtml(content) + '</span>';
    container.appendChild(el);

    function remove() {
      el.classList.add('toast-leave');
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 250);
    }
    if (duration > 0) setTimeout(remove, duration);
    return { close: remove };
  }

  /** 根据当前锚点或滚动位置更新导航选中态 */
  function updateNavActive(sectionId) {
    var id = (sectionId || '').replace(/^#/, '') || 'hero';
    var activeHref = '#' + id;
    var links = document.querySelectorAll('.site-header .nav-link[href^="#"]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === activeHref) {
        links[i].classList.add('active');
      } else {
        links[i].classList.remove('active');
      }
    }
  }

  /** 根据滚动位置计算当前所在 section，更新导航选中态 */
  function updateNavActiveByScroll() {
    var sections = [
      { id: 'hero', el: document.getElementById('hero') },
      { id: 'services', el: document.getElementById('services') },
      { id: 'plans', el: document.getElementById('plans') }
    ];
    var scrollY = window.pageYOffset || document.documentElement.scrollTop;
    var threshold = 120;
    var current = 'hero';
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].el && sections[i].el.offsetTop <= scrollY + threshold) {
        current = sections[i].id;
      }
    }
    updateNavActive(current);
  }

  function handleLinkClick(e) {
    var target = e.target.closest('a');
    if (!target) return;
    if (target.classList.contains('mock-link')) {
      e.preventDefault();
      window.open(target.getAttribute('data-href') || target.getAttribute('href') || MOCK_HREF, '_blank');
      closeNavbarCollapse();
      return;
    }
    var href = target.getAttribute('href');
    if (href && href.charAt(0) === '#') {
      var dest = document.querySelector(href);
      if (dest) {
        e.preventDefault();
        dest.scrollIntoView({ behavior: 'smooth' });
        updateNavActive(href);
        closeNavbarCollapse();
      }
    }
  }

  /** 移动端：收起导航折叠菜单（点击链接后自动关闭） */
  function closeNavbarCollapse() {
    var collapseEl = document.getElementById('navbarNav');
    if (collapseEl && typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
      var bsCollapse = bootstrap.Collapse.getInstance(collapseEl);
      if (bsCollapse) bsCollapse.hide();
    }
  }

  function bindMockCta() {
    var container = getToastContainer();
    var buttons = document.querySelectorAll('.mock-cta');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toast(MOCK_TOAST_MSG);
      });
    }
    document.addEventListener('click', handleLinkClick, true);

    updateNavActive(window.location.hash || 'hero');
    window.addEventListener('scroll', function () {
      window._navScrollTimer && clearTimeout(window._navScrollTimer);
      window._navScrollTimer = setTimeout(updateNavActiveByScroll, 80);
    }, { passive: true });
  }

  window.toast = toast;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindMockCta);
  } else {
    bindMockCta();
  }
})();
