(() => {
    const form = document.getElementById('lecture-form');
    const topic = form.elements.topic;
    const recipient = document.querySelector('.email-link').textContent.trim();
    const feedback = document.getElementById('feedback');
    const fallback = document.getElementById('copy-fallback');
    const draft = document.getElementById('draft');
    form.hidden = false;

    document.querySelectorAll('[data-topic]').forEach(link => {
        link.addEventListener('click', () => {
            topic.value = link.dataset.topic;
            clearFeedback();
            form.elements.org.focus({ preventScroll: true });
        });
    });

    function clearFeedback() {
        feedback.textContent = '';
        fallback.hidden = true;
        draft.value = '';
    }
    form.addEventListener('input', clearFeedback);

    function getDraft() {
        const value = key => form.elements[key].value.trim();
        const org = value('org');
        const subject = '[강연 섭외] ' + org + ' · ' + value('topic');
        const body = [
            '메타세종에 강연을 문의드립니다.', '',
            '기관·단체명: ' + org,
            '관심 강연: ' + value('topic'),
            '청중·예상 인원: ' + (value('audience') || '협의 희망'),
            '희망 일정·시간: ' + (value('schedule') || '협의 희망'),
            '', value('note')
        ].join('\r\n').trimEnd();
        return { subject, body };
    }

    function validate() {
        const org = form.elements.org;
        org.setCustomValidity(org.value.trim() ? '' : '기관 또는 단체 이름을 입력해 주세요.');
        return form.reportValidity();
    }
    form.elements.org.addEventListener('input', () => form.elements.org.setCustomValidity(''));

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!validate()) return;
        const { subject, body } = getDraft();
        feedback.textContent = '메일 앱이 열리지 않으면 문의 내용을 복사해 위 이메일로 보내 주세요.';
        window.location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });

    document.getElementById('copy-inquiry').addEventListener('click', async () => {
        if (!validate()) return;
        const { subject, body } = getDraft();
        const text = '받는 사람: ' + recipient + '\n제목: ' + subject + '\n\n' + body;
        try {
            await navigator.clipboard.writeText(text);
            fallback.hidden = true;
            feedback.textContent = '받는 주소와 문의 내용을 복사했습니다.';
        } catch {
            fallback.hidden = false;
            draft.value = text;
            draft.focus();
            draft.select();
            feedback.textContent = '자동 복사를 사용할 수 없어 문의 문안을 아래에 표시했습니다.';
        }
    });
})();
