document.addEventListener('DOMContentLoaded', function () {
  const scrollToTopButton = document.querySelector('.button-scroll-to-top')

  if (scrollToTopButton) {
    scrollToTopButton.addEventListener('click', function (event) {
      event.preventDefault()

      // Thêm smooth scrolling cho tất cả trình duyệt
      if ('scrollBehavior' in document.documentElement.style) {
        window.scrollTo({
          top: 0,
          behavior: 'smooth',
        })
      } else {
        // Fallback cho trình duyệt cũ
        smoothScrollToTop()
      }
    })
  }

  // Hàm smooth scroll tự tạo cho trình duyệt cũ
  function smoothScrollToTop() {
    const currentScroll = document.documentElement.scrollTop || document.body.scrollTop
    if (currentScroll > 0) {
      window.requestAnimationFrame(smoothScrollToTop)
      window.scrollTo(0, currentScroll - currentScroll / 8)
    }
  }

  const triangle = scrollToTopButton.querySelector('svg circle')
  const length = triangle.getTotalLength()

  // Thiết lập strokeDasharray và strokeDashoffset ban đầu
  triangle.style.strokeDasharray = length
  triangle.style.strokeDashoffset = length

  // Hàm cập nhật khi scroll
  function updateTriangleDraw() {
    const scrollTop = document.body.scrollTop + document.documentElement.scrollTop
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
    const scrollPercent = scrollHeight === 0 ? 0 : scrollTop / scrollHeight
    const draw = length * scrollPercent
    triangle.style.strokeDashoffset = length - draw
  }

  window.addEventListener('scroll', updateTriangleDraw)
  // Gọi lần đầu để cập nhật trạng thái khi load trang
  updateTriangleDraw()
})
