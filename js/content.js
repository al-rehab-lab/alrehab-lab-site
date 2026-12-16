/* ==========================================================================
   AL Rehab Medical Lab — Content loader
   يقرأ content.json (المعدّل من لوحة التحكم) ويدمجه فوق البيانات الافتراضية
   لو الملف مش موجود (فتح محلي بدون سيرفر) يشتغل بالبيانات الافتراضية عادي.
   ========================================================================== */
(function () {
  'use strict';
  const LAB = window.LAB = window.LAB || {};

  const ARRAY_KEYS = ['tests', 'testCategories', 'tips', 'tipCategories', 'designs', 'contracts', 'contractGroups', 'faq', 'stats', 'packages'];

  LAB.applyContent = function (c) {
    if (!c || typeof c !== 'object') return;
    if (c.config && typeof c.config === 'object') {
      Object.keys(c.config).forEach(k => {
        if (c.config[k] !== null && c.config[k] !== undefined) LAB.config[k] = c.config[k];
      });
      if (Array.isArray(c.config.stats)) LAB.config.stats = c.config.stats;
    }
    ARRAY_KEYS.forEach(k => {
      if (Array.isArray(c[k])) {
        /* العنصر اللي عليه hidden بيتشال من الموقع (إخفاء مؤقت من صفحة الإدارة) */
        LAB[k] = c[k].filter(item => !(item && item.hidden));
      }
    });
    if (c.i18n && typeof c.i18n === 'object') {
      Object.keys(c.i18n).forEach(k => {
        const v = c.i18n[k];
        if (!v || typeof v !== 'object') return;
        const base = LAB.i18n[k] || {};
        LAB.i18n[k] = {
          ar: v.ar !== undefined && v.ar !== null ? v.ar : base.ar,
          en: v.en !== undefined && v.en !== null ? v.en : base.en
        };
      });
    }
    LAB._content = c;
  };

  /* لينك من جذر الموقع — عشان المحتوى يتحمّل من أي صفحة (كان نسبي وبيبوظ
     في الصفحات الداخلية زي /tests/ فالتعديلات ماتبانش). */
  LAB.contentUrl = 'content.json';

  /* ---- شريط المعاينة: بيظهر لصاحب صفحة الإدارة بس ---- */
  function previewBar(hasChanges) {
    if (document.getElementById('lab-preview-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'lab-preview-bar';
    bar.dir = 'rtl';
    bar.style.cssText = [
      'position:fixed', 'inset-inline:0', 'bottom:0', 'z-index:2147483000',
      'background:linear-gradient(120deg,#0B2545,#123156)', 'color:#fff',
      'font:600 14px/1.5 "Segoe UI",Tahoma,Arial,sans-serif',
      'padding:10px 16px', 'display:flex', 'gap:12px', 'align-items:center',
      'justify-content:center', 'flex-wrap:wrap',
      'box-shadow:0 -6px 24px rgba(5,20,40,.35)'
    ].join(';');
    bar.innerHTML =
      '<span>👁️ وضع المعاينة — اللي بتشوفه ده <b>مسودة مش منشورة</b></span>' +
      (hasChanges ? '<b style="color:#ffd166">· فيه تعديلات لسه ماتنشرتش</b>' : '') +
      '<a href="https://alrehablab.com/adminsite/panel/publish/" style="background:#C8102E;color:#fff;text-decoration:none;' +
      'padding:6px 14px;border-radius:8px">راجع وانشر</a>' +
      '<a href="https://alrehablab.com/adminsite/panel/preview/?next=/" style="background:rgba(255,255,255,.15);color:#fff;' +
      'text-decoration:none;padding:6px 14px;border-radius:8px">اقفل المعاينة</a>';
    document.body.appendChild(bar);
    document.body.style.paddingBottom = '64px';
  }

  LAB.loadContent = async function (url) {
    try {
      const res = await fetch(url || LAB.contentUrl, { cache: 'no-store' });
      if (!res.ok) return false;
      const data = await res.json();
      LAB.applyContent(data);
      if (data && data._preview) previewBar(!!data._hasChanges);
      return true;
    } catch (err) {
      return false;
    }
  };

  /* بناء كائن المحتوى من الحالة الحالية (مستخدم في اللوحة للتصدير) */
  LAB.snapshotContent = function () {
    const out = {
      config: JSON.parse(JSON.stringify(LAB.config)),
      i18n: JSON.parse(JSON.stringify(LAB.i18n))
    };
    ARRAY_KEYS.forEach(k => {
      if (Array.isArray(LAB[k]) && LAB[k].length) out[k] = JSON.parse(JSON.stringify(LAB[k]));
    });
    return out;
  };
})();
