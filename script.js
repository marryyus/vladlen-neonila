const FORM_ID = '1FAIpQLSdIX1G3M_52Ul4_VX5XexpuH1aZIOLUdReGS-RqEsAg0GEy4A';
const FIELDS = { name: 'entry.2124321651', adults: 'entry.50748571', children: 'entry.1430956334' };

const $ = id => document.getElementById(id);

$('cal').insertAdjacentHTML('beforeend', '<span></span>'.repeat(6) +
    Array.from({ length: 31 }, (_, i) => `<span class="${i === 8 ? 'day' : ''}">${i + 1}</span>`).join(''));

const wedding = new Date('2027-08-09T17:00:00+03:00');
function tick() {
    const t = Math.max(0, Math.floor((wedding - Date.now()) / 1000));
    $('d').textContent = Math.floor(t / 86400);
    $('h').textContent = Math.floor(t / 3600) % 24;
    $('m').textContent = Math.floor(t / 60) % 60;
    $('s').textContent = t % 60;
}
tick();
setInterval(tick, 1000);

const form = $('form');
form.addEventListener('change', () => {
    const a = form.elements.adults.value;
    if (!a) return;
    $('kids').hidden = a === '0';
    const c = a === '0' ? 0 : Number(form.elements.children.value);
    const total = Number(a) + c;
    $('send').textContent = a === '0' ? 'Trimit răspunsul: nu pot veni'
        : total === 1 ? 'Confirm: vin singur(ă)'
            : `Confirm: venim ${total} persoane`;
});

form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!FORM_ID) {
        $('error').textContent = 'Formularul nu este încă activ. Răspunsul nu a fost trimis.';
        return;
    }
    const name = form.elements.name.value.trim();
    const adults = form.elements.adults.value;
    const data = new FormData();
    data.append(FIELDS.name, name);
    data.append(FIELDS.adults, adults);
    data.append(FIELDS.children, adults === '0' ? 0 : form.elements.children.value);
    $('send').disabled = true;
    try {
        await fetch(`https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`, { method: 'POST', mode: 'no-cors', body: data });
        form.hidden = true;
        const box = $('thanks');
        box.querySelector('h3').textContent = `Mulțumim, ${name}!`;
        box.querySelector('p').textContent = adults === '0'
            ? 'Ne pare rău că nu poți participa, dar îți mulțumim din suflet că ne-ai anunțat!'
            : 'Ne bucurăm enorm că veți fi alături de noi în această zi specială!';
        box.hidden = false;
    } catch {
        $('error').textContent = 'Nu s-a trimis. Verifică internetul și încearcă din nou.';
        $('send').disabled = false;
    }
});

if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(list => list.forEach(x => {
        if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
    }), { threshold: 0.2 });
    document.querySelectorAll('section h2, section p.big, li, .closing, .two p, .calendar, #timer, figure:not(.arch)')
        .forEach(el => {
            if (!el.matches('li, figure')) el.classList.add('reveal');
            io.observe(el);
        });
}

if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const list = document.querySelector('.program ol');
    const band = document.querySelector('.band');
    let waiting = false;
    const move = () => {
        const l = list.getBoundingClientRect();
        list.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * 0.7 - l.top) / l.height)));
        const b = band.getBoundingClientRect();
        const pos = (b.top + b.height / 2 - innerHeight / 2) / (innerHeight + b.height);
        band.style.setProperty('--y', `${(pos * -8).toFixed(2)}%`);
        waiting = false;
    };
    addEventListener('scroll', () => {
        if (!waiting) { waiting = true; requestAnimationFrame(move); }
    }, { passive: true });
    move();

    document.querySelectorAll('#timer b').forEach(el => {
        let last = el.textContent;
        new MutationObserver(() => {
            if (el.textContent === last) return;
            last = el.textContent;
            el.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }],
                { duration: 450, easing: 'ease-out' });
        }).observe(el, { childList: true });
    });
}