document.addEventListener('DOMContentLoaded', function () {
  gsap.set('.introduction-image', { opacity: 0, scale: 0.3 })

  gsap.to('.introduction-image', {
    scrollTrigger: {
      trigger: '.images-grid',
      start: 'top center',
      once: true,
      toggleActions: 'play none none none',
    },
    opacity: 1,
    scale: 1,
    stagger: 0.3,
    y: 0,
    duration: 1,
    ease: 'power2.out',
  })
})
