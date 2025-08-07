const fontSize = getComputedStyle(document.documentElement).fontSize;
// Initialize TinyMCE for comment form
tinymce.init({
    selector: "#comment-content",
    plugins: ["link", "lists", "emoticons", "wordcount"],
    toolbar: "bold italic | link",
    menubar: false,
    statusbar: false,
    height: remToPixels(15.8125),
    width: "100%",
    placeholder: "Nội dung đánh giá",
    branding: false,
    elementpath: false,
    resize: false,
    auto_focus: false,
    verify_html: false,
    cleanup: false,
    content_css: [
        "/wp-content/themes/okhub-theme/assets/font2/stylesheet.css",
        "/wp-content/themes/okhub-theme/template-parts/blog-detail/comment/assets/tinymce.css",
    ],
    content_style: `
      html {
        font-size: ${fontSize};
      }
      `,
    setup: function (editor) {
        // Custom styling for toolbar
        editor.on("init", function () {
            const toolbar = editor.getContainer().querySelector(".tox-toolbar");
            if (toolbar) {
                toolbar.style.border = "1px solid #e1e5e9";
                toolbar.style.borderRadius = "8px 8px 0 0";
                toolbar.style.backgroundColor = "#f8f9fa";
            }

            const editorBody = editor.getBody();
            if (editorBody) {
                editorBody.style.border = "1px solid #e1e5e9";
                editorBody.style.borderTop = "none";
                editorBody.style.borderRadius = "0 0 8px 8px";
                editorBody.style.backgroundColor = "#fff";
            }

            // Set aria-label for accessibility
            const textarea = document.getElementById("comment-content");
            if (textarea) {
                textarea.setAttribute("aria-label", "Nội dung đánh giá");
            }
        });

        // Handle form validation
        editor.on("change keyup", function () {
            const content = editor.getContent();
            const textarea = document.getElementById("comment-content");
            if (textarea) {
                textarea.value = content;
                // Trigger validation
                textarea.dispatchEvent(
                    new Event("input", {
                        bubbles: true,
                    })
                );
            }
        });

        // Handle form submission
        editor.on("submit", function () {
            const content = editor.getContent();
            const textarea = document.getElementById("comment-content");
            if (textarea) {
                textarea.value = content;
            }
        });
    },
});
