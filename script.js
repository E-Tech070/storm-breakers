// Storm Breakers — Interactive behaviour

(function () {
  "use strict";

  const loader = document.getElementById("loader");
  const nav = document.getElementById("nav");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const reveals = document.querySelectorAll(".reveal");
  const statNumbers = document.querySelectorAll(".stat-number");
  const videoCards = document.querySelectorAll(".video-card");
  const modal = document.getElementById("videoModal");
  const modalIframe = document.getElementById("modalIframe");
  const modalClose = document.querySelector(".modal-close");
  const modalBackdrop = document.querySelector(".modal-backdrop");
  const bookingForm = document.getElementById("bookingForm");
  const formStatus = document.getElementById("formStatus");

  // Loader
  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.classList.add("hidden");
    }, 600);
  });

  // Nav scroll effect
  function handleNav() {
    if (window.scrollY > 60) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", handleNav, { passive: true });
  handleNav();

  // Mobile menu
  function toggleMenu(forceClose = false) {
    const isActive = navLinks.classList.contains("active");
    if (forceClose || isActive) {
      navLinks.classList.remove("active");
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    } else {
      navLinks.classList.add("active");
      menuToggle.classList.add("active");
      menuToggle.setAttribute("aria-expanded", "true");
    }
  }

  menuToggle.addEventListener("click", () => toggleMenu());

  // Close mobile menu on link click
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => toggleMenu(true));
  });

  // Reveal on scroll using IntersectionObserver
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
  );

  reveals.forEach((el) => revealObserver.observe(el));

  // Animated counters
  let counted = false;
  const statsSection = document.querySelector(".stats");

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !counted) {
          counted = true;
          statNumbers.forEach((num) => {
            const target = parseInt(num.dataset.target, 10);
            animateNumber(num, target, 2000);
          });
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  if (statsSection) {
    statsObserver.observe(statsSection);
  }

  function animateNumber(element, target, duration) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);
      const current = Math.floor(start + (target - start) * eased);
      element.textContent = current.toLocaleString() + (target > 100 ? "+" : "");

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target.toLocaleString() + (target > 100 ? "+" : "");
      }
    }

    requestAnimationFrame(update);
  }

  function easeOutQuart(x) {
    return 1 - Math.pow(1 - x, 4);
  }

  // Video modal
  function openModal(videoUrl) {
    modalIframe.src = videoUrl + "?autoplay=1";
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modalIframe.src = "";
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

    videoCards.forEach((card) => {
    const video = card.querySelector("video");
    const playBtn = card.querySelector(".play-btn");
        const tiktokBtn = card.querySelector(".tiktok-btn");
    if (tiktokBtn) {
      tiktokBtn.addEventListener("click", (e) => e.stopPropagation());
    }

    if (!video) return;

    card.addEventListener("click", () => {
      videoCards.forEach((other) => {
        if (other !== card) {
          const v = other.querySelector("video");
          if (v) {
            v.pause();
            v.muted = true;
            v.controls = false;
            v.loop = true;
            v.currentTime = 0;
            v.play().catch(() => {});
            other.classList.remove("playing");
          }
        }
      });

      if (card.classList.contains("playing")) {
        if (video.paused) video.play().catch(() => {});
        return;
      }

      card.classList.add("playing");
      video.muted = false;
      video.volume = 1;
      video.loop = false;
      video.controls = true;
      video.currentTime = 0;
      video.play().catch(() => {});
      if (playBtn) playBtn.style.display = "none";
    });
  });


  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });

  // Booking form
  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(bookingForm);
    const data = Object.fromEntries(formData.entries());

    // Simulate form processing
    formStatus.textContent = "Sending your request...";
    formStatus.className = "form-status";

    setTimeout(() => {
      formStatus.textContent =
        "Thanks, " +
        data.name +
        "! We'll be in touch within 24 hours to discuss your " +
        (data.eventType || "event") +
        ".";
      formStatus.className = "form-status success";
      bookingForm.reset();
    }, 1500);

    // NOTE: Replace the setTimeout block above with a real email service such as:
    // fetch("https://formspree.io/f/YOUR_FORM_ID", {
    //   method: "POST",
    //   headers: { "Accept": "application/json" },
    //   body: formData,
    // })
    //   .then((response) => { ... })
    //   .catch((error) => { ... });
  });
})();