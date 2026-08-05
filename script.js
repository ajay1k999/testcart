const modal = document.getElementById("modal");
const openBtn = document.getElementById("openBtn");
const closeBtn = document.getElementById("close");

if (openBtn && modal) {
    openBtn.onclick = () => {
        modal.style.display = "block";
    };
}

if (closeBtn && modal) {
    closeBtn.onclick = () => {
        modal.style.display = "none";
    };
}

window.addEventListener("click", function (e) {
    if (modal && e.target === modal) {
        modal.style.display = "none";
    }
});

const form = document.getElementById("contactForm");
if (form) {
    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const responseMsg = document.getElementById("responseMsg");
        const submitButton = form.querySelector("button[type='submit']");
        const originalText = submitButton ? submitButton.textContent : "Send Request";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Sending...";
        }

        fetch(form.dataset.action || "sendmail.php", {
            method: "POST",
            body: new FormData(form)
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Request failed");
                }
                return response.text();
            })
            .then(() => {
                if (responseMsg) {
                    responseMsg.innerHTML = "<span style='color:green;'>Your request has been submitted successfully.</span>";
                }
                form.reset();
            })
            .catch(() => {
                if (responseMsg) {
                    responseMsg.innerHTML = "<span style='color:red;'>Something went wrong. Please try again.</span>";
                }
            })
            .finally(() => {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = originalText;
                }
            });
    });
}

const header = document.getElementById("header");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("nav");

if (header) {
    window.addEventListener("scroll", () => {
        if (window.scrollY > 30) {
            header.classList.add("sticky");
        } else {
            header.classList.remove("sticky");
        }
    });
}

if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
        nav.classList.toggle("active");
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => nav.classList.remove("active"));
    });
}

const slider = document.querySelector(".slider");
if (slider) {
    const slides = Array.from(slider.querySelectorAll(".slide"));
    let currentSlide = 0;

    setInterval(() => {
        slides[currentSlide].classList.remove("active");
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add("active");
    }, 3500);
}

const backToTop = document.getElementById("backToTop");
if (!backToTop) {
    const floatingBtn = document.createElement("button");
    floatingBtn.id = "backToTop";
    floatingBtn.setAttribute("aria-label", "Back to top");
    floatingBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(floatingBtn);
}

const backToTopBtn = document.getElementById("backToTop");
if (backToTopBtn) {
    window.addEventListener("scroll", () => {
        if (window.scrollY > 250) {
            backToTopBtn.classList.add("show");
        } else {
            backToTopBtn.classList.remove("show");
        }
    });

    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

const whatsappLink = document.querySelector(".whatsapp");
if (!whatsappLink) {
    const floatingWhatsApp = document.createElement("a");
    floatingWhatsApp.href = "https://wa.me/919876543210";
    floatingWhatsApp.className = "whatsapp";
    floatingWhatsApp.target = "_blank";
    floatingWhatsApp.rel = "noopener noreferrer";
    floatingWhatsApp.innerHTML = '<i class="fab fa-whatsapp"></i>';
    document.body.appendChild(floatingWhatsApp);
}

const faqItems = document.querySelectorAll(".faq-item");
faqItems.forEach(item => {
    const question = item.querySelector("h3");
    if (question) {
        question.addEventListener("click", () => {
            const isOpen = item.classList.contains("open");
            faqItems.forEach(faq => faq.classList.remove("open"));
            if (!isOpen) {
                item.classList.add("open");
            }
        });
    }
});