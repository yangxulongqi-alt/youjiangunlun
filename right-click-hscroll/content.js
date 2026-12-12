let isRightDown = false;
let hasScrolled = false;

// 查找常规网页中的原生横向滚动容器
function findHorizontalScrollContainer(target) {
  let el = target instanceof Element ? target : target.parentElement;

  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const canScrollX =
      (style.overflowX === "auto" || style.overflowX === "scroll") &&
      el.scrollWidth > el.clientWidth;

    if (canScrollX) {
      return el;
    }
    el = el.parentElement;
  }

  const root = document.scrollingElement || document.documentElement;
  if (root.scrollWidth > root.clientWidth) {
    return root;
  }

  return null;
}

// 监听右键按下
window.addEventListener(
  "mousedown",
  (e) => {
    if (e.button === 2) {
      isRightDown = true;
      hasScrolled = false;
    }
  },
  true
);

// 监听滚轮事件
window.addEventListener(
  "wheel",
  (e) => {
    // 放行脚本自己派发的模拟横向滚轮事件，避免死循环
    if (!e.isTrusted || !isRightDown) return;

    e.preventDefault();
    e.stopImmediatePropagation();
    hasScrolled = true;

    // 模式 1：优先尝试常规网页的原生横向滚动
    const container = findHorizontalScrollContainer(e.target);
    if (container) {
      container.scrollLeft += e.deltaY;
      return;
    }

    // 模式 2：针对飞书表格、多维表格等 Canvas 渲染的页面，派发模拟横向滚轮事件
    const syntheticWheel = new WheelEvent("wheel", {
      deltaX: e.deltaY,
      deltaY: 0,
      deltaZ: 0,
      deltaMode: e.deltaMode,
      clientX: e.clientX,
      clientY: e.clientY,
      screenX: e.screenX,
      screenY: e.screenY,
      bubbles: true,
      cancelable: true,
      composed: true,
    });

    e.target.dispatchEvent(syntheticWheel);
  },
  { passive: false, capture: true }
);

// 监听右键松开
window.addEventListener(
  "mouseup",
  (e) => {
    if (e.button === 2) {
      isRightDown = false;
    }
  },
  true
);

// 拦截飞书自定义右键菜单与浏览器默认菜单
window.addEventListener(
  "contextmenu",
  (e) => {
    if (hasScrolled) {
      e.preventDefault();
      e.stopImmediatePropagation();
      hasScrolled = false;
    }
  },
  true
);

// 防止窗口失焦导致状态卡死
window.addEventListener("blur", () => {
  isRightDown = false;
  hasScrolled = false;
});
