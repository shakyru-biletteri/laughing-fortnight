document.addEventListener("DOMContentLoaded", function() {
    const config = INVITATION_CONFIG;
    
    // Элементтерге файлдарды байлау
    document.getElementById("envelopeImg").src = config.envelopeImage;
    document.querySelector("#promoVideo source").src = config.mainVideo;
    document.getElementById("imgSection1").src = config.image1;
    document.getElementById("imgSection2").src = config.image2;
    document.getElementById("interactiveZone").style.backgroundImage = `url('${config.blankBg}')`;

    // URL-ДЕН ТЕК ҚОНАҚТЫҢ АТЫН ОҚУ ЖӘНЕ ШЫҒАРУ
    const urlParams = new URLSearchParams(window.location.search);
    const guestParam = urlParams.get('guest');
    const guestContainer = document.querySelector(".guest-overlay-box");

    if (guestParam) {
        const cleanName = guestParam.replace(/\+/g, ' ');
        guestContainer.innerHTML = `<div class="guest-name-line">${cleanName}</div>`;
    } else {
        guestContainer.innerHTML = `<div class="guest-name-line">қонақтар!</div>`;
    }

    // Екі формаға да есімдерді автоматты түрде қою (Қауіпсіз және дұрыс нұсқасы)
    const rsvpNameInput = document.getElementById('rsvpName');
    const wishNameInput = document.getElementById('wishName');

    const safeUrlParams = new URLSearchParams(window.location.search);
    const safeGuestParam = safeUrlParams.get('guest');

    if (safeGuestParam) {
        const safeCleanName = safeGuestParam.replace(/\+/g, ' ');
        if (rsvpNameInput) rsvpNameInput.value = safeCleanName;
        if (wishNameInput) wishNameInput.value = safeCleanName;
    } else {
        if (rsvpNameInput) rsvpNameInput.value = "Қонақтар";
        if (wishNameInput) wishNameInput.value = "Қонақтар";
    }

    // КОНВЕРТТІ АШУ АНИМАЦИЯСЫ
    document.getElementById("envelopeOverlay").onclick = function() {
        this.style.transition = "opacity 0.8s ease, transform 0.8s ease";
        this.style.opacity = "0";
        this.style.transform = "scale(0.95)";
        
        setTimeout(() => {
            this.classList.add("hidden");
            document.getElementById("mainContent").classList.remove("hidden");
            document.getElementById("musicBtn").classList.remove("hidden");
            
            const video = document.getElementById("promoVideo");
            video.load();
            video.play();
            
            const audio = document.getElementById("bgMusic");
            audio.src = config.musicUrl;
            audio.play().then(() => {
                document.getElementById("musicBtn").classList.add("playing");
            }).catch(e => console.log("Музыка блокталды"));
        }, 800);
    };

    // МУЗЫКА БАТЫРМАСЫНЫҢ ЖҰМЫСЫ
    document.getElementById("musicBtn").onclick = function() {
        const audio = document.getElementById("bgMusic");
        if (audio.paused) {
            audio.play();
            this.classList.add("playing");
        } else {
            audio.pause();
            this.classList.remove("playing");
        }
    };

    // ТАЙМЕР
    const targetTime = new Date(config.weddingDate).getTime();
    setInterval(function() {
        const now = new Date().getTime();
        const diff = targetTime - now;
        if (diff < 0) return;

        document.getElementById("days").innerText = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
        document.getElementById("hours").innerText = String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        document.getElementById("minutes").innerText = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        document.getElementById("seconds").innerText = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    }, 1000);

    // RSVP ЖІБЕРУ
    document.getElementById("rsvpForm").onsubmit = function(e) {
        e.preventDefault();
        const data = {
            type: 'rsvp',
            name: document.getElementById("rsvpName").value,
            phone: document.getElementById("rsvpPhone").value,
            attendance: document.querySelector('input[name="attendance"]:checked').value
        };
        fetch(config.googleScriptUrl, { method: 'POST', mode: 'no-cors', body: JSON.stringify(data) });
        this.classList.add("hidden");
        document.getElementById("rsvpSuccess").classList.remove("hidden");
    };

    // ТІЛЕКТЕРДІ ЖІБЕРУ
    document.getElementById("wishForm").onsubmit = function(e) {
        e.preventDefault();
        const data = {
            type: 'wish',
            name: document.getElementById("wishName").value,
            text: document.getElementById("wishText").value
        };
        fetch(config.googleScriptUrl, { method: 'POST', mode: 'no-cors', body: JSON.stringify(data) }).then(() => {
            alert("Ақ тілегіңіз қабылданды! Рақмет! ✨");
            document.getElementById("wishForm").reset();
            loadWishes(); 
        });
    };

    // ТІЛЕКТЕРДІ ЖҮКТЕУ (ҚОЛМЕН СВАЙП ПЕН НҮКТЕЛЕРГЕ ОПТИМИЗАЦИЯЛАНҒАН)
    function loadWishes() {
        fetch(config.googleScriptUrl)
        .then(res => res.json())
        .then(wishes => {
            const track = document.getElementById("carouselTrack");
            if (!track) return;
            track.innerHTML = "";
            
            if (!wishes || wishes.length === 0) {
                track.innerHTML = '<div class="wish-item"><p>"Алғашқы ақ тілек қалдырушы сіз болыңыз!"</p></div>';
                return;
            }
            
            wishes.reverse().forEach(wish => {
                const div = document.createElement("div");
                div.className = "wish-item";
                div.innerHTML = `<p>"${wish.text}"</p><span>— ${wish.name}</span>`;
                track.appendChild(div);
            });
            
            // Тілектер жүктелген соң нүктелерді қосамыз
            initCarouselDots();
        }).catch(err => console.log("Қате"));
    }

    // ИНСТАГРАМ СТИЛІНДЕГІ НҮКТЕЛЕР ЖҮЙЕСІ
    function initCarouselDots() {
        const track = document.getElementById("carouselTrack");
        const dotsContainer = document.getElementById("carouselDots");
        const wrapper = document.querySelector(".carousel-scroll-wrapper");
        
        if (!track || !dotsContainer || !wrapper) return;
        
        const items = track.querySelectorAll(".wish-item");
        dotsContainer.innerHTML = ""; // Ескі нүктелерді тазалау
        
        if (items.length <= 1) return;

        items.forEach((_, index) => {
            const dot = document.createElement("div");
            dot.classList.add("dot");
            if (index === 0) dot.classList.add("active");
            
            // Нүктені басқанда сол тілекке жылжу
            dot.addEventListener("click", () => {
                const width = wrapper.clientWidth;
                wrapper.scrollTo({
                    left: index * width,
                    behavior: 'smooth'
                });
            });
            dotsContainer.appendChild(dot);
        });

        // Қолмен парақтағанда (свайпта) нүктелердің түсін автоматты өзгерту
        wrapper.addEventListener("scroll", () => {
            const width = wrapper.clientWidth;
            const scrollLeft = wrapper.scrollLeft;
            const currentIndex = Math.round(scrollLeft / width);
            
            const dots = dotsContainer.querySelectorAll(".dot");
            dots.forEach((dot, index) => {
                if (index === currentIndex) {
                    dot.classList.add("active");
                } else {
                    dot.classList.remove("active");
                }
            });
        });
    }

    loadWishes();
});