export function teacherAbout() {
  const remInPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
  new Swiper(".teacher-swiper", {
    loop: true,
    // slidesPerView: 3,
    centeredSlides: true,
    pagination: {
      el: ".pagination__course",
      clickable: true,
    },
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    breakpoints: {
      0: {
         slidesPerView: 1.25, // Mặc định mobile <640px
      },
      640: {
        slidesPerView: 2.7, // Từ 640px trở lên hiển thị 3 slide
        spaceBetween: 5 * remInPx
      },
    },
    on: {
      init: function () {
        // Khi khởi tạo: chỉ item đầu (active) hiển thị
        toggleInfo(this);
      },
      slideChangeTransitionEnd: function () {
        // Khi chuyển slide: chỉ hiện info ở item mới
        toggleInfo(this);
      },
    },
  });

  function toggleInfo(swiperInstance) {
    document.querySelectorAll(".teacher__item").forEach((slide) => {
      const name = slide.querySelector(".teacher__item--name");
      const position = slide.querySelector(".teacher__item--position");
      if (name && position) {
        name.classList.remove("visible");
        position.classList.remove("visible");
      }
    });

    const activeSlide = swiperInstance.slides[swiperInstance.activeIndex];
    if (activeSlide) {
      const name = activeSlide.querySelector(".teacher__item--name");
      const position = activeSlide.querySelector(".teacher__item--position");
      if (name && position) {
        name.classList.add("visible");
        position.classList.add("visible");
      }
    }
  }
}

export function initializeTeacherPopup() {
    const CERT_ICON_URL = "https://onngocbeuvinvi.edu.vn/wp-content/uploads/2025/07/Award-Ribbon-Star-1-Streamline-Ultimate.png";
    const items = document.querySelectorAll(".teacher__item");
    const popup = document.getElementById("teacher-popup");
    const popupClose = document.querySelector(".popup-close");

    const popupImageWrapper = document.getElementById("popup-image");
    const popupName = document.getElementById("popup-name");
    const popupHSK = document.getElementById("popup-hsk");
    const popupListen = document.getElementById("popup-listen");
    const popupRead = document.getElementById("popup-read");
    const popupWrite = document.getElementById("popup-write");
    const popupCerts = document.getElementById("popup-certificates");
	console.log("items", items)
    items.forEach(item => {
        item.addEventListener("click", function () {
			console.log("item", item)
            const name = this.dataset.name || "";
            const imageHTML = this.dataset.imageHtml || "";
            const hsk = this.dataset.hsk || "";
            const listen = this.dataset.listen || "";
            const read = this.dataset.read || "";
            const write = this.dataset.write || "";

            popupName.textContent = name;
            popupImageWrapper.innerHTML = imageHTML;
            popupHSK.textContent = hsk;
            popupListen.textContent = listen;
            popupRead.textContent = read;
            popupWrite.textContent = write;

            const certs = JSON.parse(this.dataset.certificates || "[]");
            popupCerts.innerHTML = "";
            certs.forEach(cert => {
                const certWrapper = document.createElement("div");
                certWrapper.classList.add("popup-cert-item");
                certWrapper.innerHTML = `
                    <div class="popup-cert-item-text">
                        <img src="${CERT_ICON_URL}" alt="icon" class="cert-icon" />
                        <span class="popup-cert-text">${cert}</span>
                    </div>
                    <hr class="popup-hr">
                `;
                popupCerts.appendChild(certWrapper);
            });

            popup.classList.remove("hidden");
            document.body.style.overflow = "hidden";
        });
    });

    popupClose.addEventListener("click", function () {
        popup.classList.add("hidden");
        document.body.style.overflow = "";
    });

    popup.addEventListener("click", function (e) {
        if (e.target === popup) {
            popup.classList.add("hidden");
        }
    });
const enableCursorFollow = window.innerWidth >= 640;

if (enableCursorFollow) {
  const cursorFollow = document.createElement('div');
cursorFollow.className = 'cursor-follow';
cursorFollow.innerHTML = '<span>Chi tiết</span>';
cursorFollow.style.cssText = `
  position: fixed;
  width: 5rem;
  height: 5rem;
  background: rgba(255, 255, 255, 0.75);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  color: #333;
  pointer-events: none;
  z-index: 9999;
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.5);
  transition: opacity 0.3s ease-in-out, transform 0.5s ease-in-out;
  backdrop-filter: blur(6px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

document.body.appendChild(cursorFollow);

// Di chuyển theo chuột
document.addEventListener('mousemove', (e) => {
    cursorFollow.style.left = `${e.clientX}px`;
    cursorFollow.style.top = `${e.clientY}px`;
});

// Gắn hiệu ứng vào ảnh bên trong item
const teacherImages = document.querySelectorAll('.teacher--img');

teacherImages.forEach(img => {
    img.addEventListener('mouseenter', () => {
        cursorFollow.style.opacity = '1';
        cursorFollow.style.transform = 'translate(-50%, -50%) scale(1)';
    });

    img.addEventListener('mouseleave', () => {
        cursorFollow.style.opacity = '0';
        cursorFollow.style.transform = 'translate(-50%, -50%) scale(0.5)';
    });
});
}
}

console.log(initializeTeacherPopup())

