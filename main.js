// 모바일 메뉴
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();

// 문의창 (Web3Forms). 알림 메일 제목은 항상 "[홈페이지 문의]"로 시작한다.
(function () {
  var form = document.getElementById('inquiry');
  if (!form) return;
  var msg = form.querySelector('.form-msg');
  var FALLBACK = ' 메일(jtech00@gmail.com)이나 휴대폰(010-9548-5270)으로 연락 주세요.';

  function show(text, cls) { msg.textContent = text; msg.className = 'form-msg ' + (cls || ''); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim();
    var company = f.company.value.trim();
    var contact = f.contact.value.trim();
    var message = f.message.value.trim();

    if (!name || !contact || !message) { show('이름, 연락처, 문의 내용을 적어 주세요.', 'err'); return; }
    if (!f.agree.checked) { show('개인정보 수집·이용에 동의해 주셔야 보낼 수 있습니다.', 'err'); return; }
    if (f.botcheck.checked) { show('문의가 접수되었습니다. 확인 후 연락드리겠습니다.', 'ok'); form.reset(); return; }

    var key = form.getAttribute('data-access-key');
    if (!key) { show('문의창을 준비하고 있습니다.' + FALLBACK, 'err'); return; }

    var data = {
      access_key: key,
      subject: '[홈페이지 문의] ' + (company ? company + ' ' : '') + name,
      from_name: '제이텍 홈페이지',
      '이름': name,
      '회사/기관': company || '-',
      '연락처': contact,
      '문의 내용': message,
      botcheck: false
    };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) { data.email = contact; }

    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    show('보내는 중입니다…');

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.success) { show('문의가 접수되었습니다. 확인 후 연락드리겠습니다.', 'ok'); form.reset(); }
        else { show('보내지 못했습니다.' + FALLBACK, 'err'); }
      })
      .catch(function () { show('보내지 못했습니다.' + FALLBACK, 'err'); })
      .then(function () { button.disabled = false; });
  });
})();
