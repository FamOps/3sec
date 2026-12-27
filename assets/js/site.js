const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('.menu-button');
const siteNav = document.querySelector('.site-nav');

const updateHeader = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 16);
};

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  siteNav?.classList.toggle('is-open', !isOpen);
});

siteNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    siteNav?.classList.remove('is-open');
  });
});

const revealElements = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

// PC 브라우저에서 토스 미니앱 딥링크(intoss://) 클릭 시 모바일 실행·링크 복사 안내 모달 표시
const isMobileUA = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
};

const ensureTossGuideDialog = () => {
  let dialog = document.getElementById('toss-pc-guide-dialog');
  if (dialog) return dialog;

  dialog = document.createElement('dialog');
  dialog.id = 'toss-pc-guide-dialog';
  dialog.className = 'toss-guide-dialog';
  dialog.setAttribute('aria-labelledby', 'toss-guide-title');
  dialog.innerHTML = `
    <div class="toss-guide-card">
      <div class="toss-guide-head">
        <span class="toss-guide-badge">모바일 전용 · 토스 미니앱</span>
        <button type="button" class="toss-guide-close" data-close aria-label="닫기">✕</button>
      </div>
      <h2 id="toss-guide-title">모바일 토스 앱에서 바로 열 수 있어요</h2>
      <p class="toss-guide-lead">
        <strong>3초 메뉴</strong>는 토스 앱 안에서 실행되는 미니앱입니다. PC에서는 아래 두 가지 방법 중 편한 방식으로 스마트폰에서 열어 주세요.
      </p>

      <div class="toss-guide-steps">
        <div class="toss-guide-step">
          <span class="step-badge">방법 1</span>
          <div>
            <strong>스마트폰 토스 앱에서 직접 검색</strong>
            <p>스마트폰에서 <b>토스 앱</b>을 열고 전체 탭 또는 검색창에 <b>“3초 메뉴”</b>를 검색해 바로 실행해 주세요.</p>
          </div>
        </div>
        <div class="toss-guide-step">
          <span class="step-badge">방법 2</span>
          <div>
            <strong>내 스마트폰으로 링크 보내기</strong>
            <p>아래 링크를 복사해 카카오톡 ‘나와의 채팅’이나 메모장으로 보내 스마트폰에서 누르면 바로 열립니다.</p>
            <div class="toss-guide-copy-row">
              <code class="toss-guide-url" data-deeplink>intoss://3sec-menu</code>
              <button type="button" class="toss-guide-btn-primary" data-copy-deeplink>링크 복사</button>
            </div>
          </div>
        </div>
      </div>

      <p class="toss-guide-feedback" data-feedback aria-live="polite"></p>

      <div class="toss-guide-actions">
        <button type="button" class="toss-guide-btn-secondary" data-copy-page>현재 페이지 주소 복사</button>
        <button type="button" class="toss-guide-btn-close" data-close>확인</button>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);

  const feedbackEl = dialog.querySelector('[data-feedback]');
  const showFeedback = (msg) => {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
  };

  dialog.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => dialog.close());
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.querySelector('[data-copy-deeplink]')?.addEventListener('click', async () => {
    const url = dialog.dataset.targetHref || 'intoss://3sec-menu';
    const ok = await copyToClipboard(url);
    showFeedback(
      ok
        ? '복사되었습니다! 카카오톡 나와의 채팅 등으로 스마트폰에 보내 눌러보세요.'
        : '자동 복사에 실패했습니다. 위 주소(intoss://3sec-menu)를 직접 선택해 복사해 주세요.'
    );
  });

  dialog.querySelector('[data-copy-page]')?.addEventListener('click', async () => {
    const pageUrl = window.location.href;
    const ok = await copyToClipboard(pageUrl);
    showFeedback(
      ok
        ? '현재 페이지 주소를 복사했습니다. 스마트폰 브라우저에서 열어 시작해 보세요.'
        : '자동 복사에 실패했습니다. 브라우저 주소창에서 URL을 복사해 주세요.'
    );
  });

  return dialog;
};

document.querySelectorAll('a[href^="intoss://"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (isMobileUA()) return;
    event.preventDefault();
    const href = link.getAttribute('href') || 'intoss://3sec-menu';
    const dialog = ensureTossGuideDialog();
    dialog.dataset.targetHref = href;
    const codeEl = dialog.querySelector('[data-deeplink]');
    if (codeEl) codeEl.textContent = href;
    const feedbackEl = dialog.querySelector('[data-feedback]');
    if (feedbackEl) feedbackEl.textContent = '';
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      alert(`3초 메뉴는 모바일 토스 앱에서 열 수 있습니다.\n\n1) 스마트폰 토스 앱에서 "3초 메뉴" 검색\n2) 링크 복사 후 모바일에서 열기: ${href}`);
    }
  });
});
