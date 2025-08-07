(function () {
    "use strict";

    // Get post ID from hidden input
    const getPostId = () => {
        const postInput = document.querySelector('input[name="post"]');
        return postInput ? parseInt(postInput.value) : 0;
    };

    const postId = getPostId();
    const commentAPI = "/wp-json/wp/v2/comments";

    document.addEventListener("DOMContentLoaded", () => {
        initializeCommentSystem();

        // Handle window resize to redraw avatar lines
        window.addEventListener("resize", () => {
            setTimeout(() => {
                drawAvatarLines();
            }, 300);
        });

        // Handle scroll in comment list to redraw avatar lines
        const commentList = document.getElementById("comment-list");
        if (commentList) {
            let isScrolling = false;
            let scrollTimeout;

            commentList.addEventListener("scroll", () => {
                if (!isScrolling) {
                    isScrolling = true;
                    // Hide SVG during scroll to prevent flickering
                    if (window.avatarSvgContainer) {
                        window.avatarSvgContainer.style.opacity = "0";
                    }
                }

                // Clear existing timeout
                clearTimeout(scrollTimeout);

                // Only redraw after scroll stops for 150ms
                scrollTimeout = setTimeout(() => {
                    isScrolling = false;
                    if (window.avatarSvgContainer) {
                        window.avatarSvgContainer.style.opacity = "1";
                    }
                    // No need to redraw on scroll, SVG is positioned absolutely
                }, 150);
            });
        }
    });

    function initializeCommentSystem() {
        // Load real comments from WordPress
        fetchComments();

        // Initialize form only
        initializeForm();
    }

    async function fetchComments() {
        try {
            // Get nonce for authentication
            const commentApp = document.getElementById("comment-app");
            const nonce = commentApp
                ? commentApp.getAttribute("data-delete-nonce")
                : "";

            const response = await fetch(
                `${commentAPI}?post=${postId}&per_page=100&order=desc`,
                {
                    headers: {
                        "X-WP-Nonce": nonce,
                    },
                    credentials: "same-origin",
                }
            );
            const comments = await response.json();

            if (response.ok) {
                const tree = buildCommentTree(comments);
                renderComments(tree);
            } else {
                renderComments([]);
            }
        } catch (error) {
            renderComments([]);
        }
    }

    function buildCommentTree(comments) {
        const commentMap = {};
        const roots = [];

        // Create map of all comments
        comments.forEach((comment) => {
            commentMap[comment.id] = {
                ...comment,
                children: [],
            };
        });

        // Build tree structure
        comments.forEach((comment) => {
            if (comment.parent && commentMap[comment.parent]) {
                commentMap[comment.parent].children.push(
                    commentMap[comment.id]
                );
            } else {
                roots.push(commentMap[comment.id]);
            }
        });

        return roots;
    }

    function initializeForm() {
        const form = document.getElementById("comment-form");

        if (!form) {
            return;
        }

        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // Get content from TinyMCE if available
            let content = data.content;
            if (window.tinymce && window.tinymce.get("comment-content")) {
                content = window.tinymce.get("comment-content").getContent();
            }

            // Validate author name
            if (!data.author_name || data.author_name.trim() === "") {
                showNotification("Vui lòng nhập tên người dùng", "error");
                return;
            }

            // Validate content
            if (
                !content ||
                content.trim() === "" ||
                content === "<p></p>" ||
                content === "<p><br></p>"
            ) {
                showNotification("Vui lòng nhập nội dung đánh giá", "error");
                return;
            }

            // Prepare comment data for WordPress API
            const commentData = {
                post: parseInt(data.post),
                author_name: data.author_name,
                author_email: data.author_email,
                content: content,
                parent: parseInt(data.parent) || 0,
            };

            try {
                // Get nonce for authentication
                const commentApp = document.getElementById("comment-app");
                const nonce = commentApp
                    ? commentApp.getAttribute("data-delete-nonce")
                    : "";

                const response = await fetch(commentAPI, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-WP-Nonce": nonce,
                    },
                    credentials: "same-origin",
                    body: JSON.stringify(commentData),
                });

                const result = await response.json();

                if (response.ok) {
                    // Reset form
                    form.reset();

                    // Clear TinyMCE content
                    if (
                        window.tinymce &&
                        window.tinymce.get("comment-content")
                    ) {
                        window.tinymce.get("comment-content").setContent("");
                    }

                    // Restore user info for logged in users
                    restoreUserInfo(form);

                    form.querySelector('[name="parent"]').value = 0;
                    form.classList.remove("replying");

                    // Refresh comments (this will automatically redraw avatar lines)
                    fetchComments();

                    // Show success message
                    showNotification(
                        "Đánh giá đã được gửi thành công!",
                        "success"
                    );
                } else {
                    // Show error message
                    const errorMessage =
                        result.message || "Có lỗi xảy ra khi gửi đánh giá";
                    showNotification(errorMessage, "error");
                }
            } catch (error) {
                showNotification("Có lỗi xảy ra khi gửi đánh giá", "error");
            }
        });

        // Store original values for form reset
        storeOriginalValues(form);
    }

    function storeOriginalValues(form) {
        const userInput = form.querySelector('input[name="author_name"]');
        const userEmailInput = form.querySelector('input[name="author_email"]');

        if (userInput) userInput.dataset.originalValue = userInput.value;
        if (userEmailInput)
            userEmailInput.dataset.originalValue = userEmailInput.value;
    }

    function restoreUserInfo(form) {
        const userInput = form.querySelector('input[name="author_name"]');
        const userEmailInput = form.querySelector('input[name="author_email"]');

        // Only restore if user is logged in (has original values)
        if (
            userInput &&
            userInput.dataset.originalValue &&
            userInput.hasAttribute("readonly")
        ) {
            userInput.value = userInput.dataset.originalValue;
        }
        if (userEmailInput && userEmailInput.dataset.originalValue) {
            userEmailInput.value = userEmailInput.dataset.originalValue;
        }
    }

    function renderComments(comments) {
        const container = document.getElementById("comment-list");
        if (!container) {
            return;
        }

        container.innerHTML = "";

        if (comments.length === 0) {
            container.innerHTML =
                '<p style="text-align: center; color: #666; padding: 20px;">Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!</p>';
            return;
        }

        comments.forEach((comment) => {
            const commentElement = createCommentElement(comment);
            container.appendChild(commentElement);
        });

        // Add reply event listeners
        addReplyListeners();

        // Draw avatar connection lines after rendering with proper delay
        setTimeout(() => {
            // Only draw if there are comments to draw lines for
            const hasReplies =
                container.querySelectorAll(".reply-section").length > 0;
            if (hasReplies) {
                drawAvatarLines();
            }
        }, 300);
    }

    function createCommentElement(comment) {
        const isAdmin = isAdminComment(comment);
        const timeAgo = getTimeAgo(comment.date);
        const currentUserIsAdmin = checkCurrentUserIsAdmin();

        const commentDiv = document.createElement("div");
        commentDiv.className = "comment-item";

        const deleteButton = currentUserIsAdmin
            ? `<span class="comment-delete-link" data-comment-id="${comment.id}" style="cursor: pointer;">
                Xóa
            </span>`
            : "";

        commentDiv.innerHTML = `
    <div class="comment-header">
      <div class="comment-avatar ${isAdmin ? "admin" : "user"}">
        ${getCommentAvatar(comment)}
      </div>
      <div class="comment-info">
      <div class="comment-author">
      ${comment.author_name || "Ẩn danh"}
      ${isAdmin ? '<span class="comment-badge">Quản trị viên</span>' : ""}
      </div>
      <div class="comment-content">
        ${formatCommentContent(comment.content.rendered)}
      </div>
        <div class="comment-time">
          ${timeAgo}
          <span class="comment-reply-link" data-comment-id="${
              comment.id
          }">Trả lời</span>
          ${deleteButton}
          </div>
      </div>
    </div>
    
  `;

        // Add replies if any
        if (comment.children && comment.children.length > 0) {
            const repliesContainer = document.createElement("div");
            repliesContainer.className = "reply-section";

            comment.children.forEach((reply) => {
                const replyElement = createCommentElement(reply);
                repliesContainer.appendChild(replyElement);
            });

            commentDiv.appendChild(repliesContainer);
        }

        return commentDiv;
    }

    function getCommentAvatar(comment) {
        // Use avatar URL from API if available
        if (comment.author_avatar_urls && comment.author_avatar_urls["96"]) {
            return `
            <img class="fallback-avatar" src="/wp-content/uploads/2025/08/ac2cc26c2e125c53f541b0d74b65d46ff1f5a978.webp" alt="${comment.author_name}" />
            <img class="avatar" src="${comment.author_avatar_urls["96"]}" alt="${comment.author_name}" />`;
        }

        // Fallback to SVG avatar
        const isAdmin = isAdminComment(comment);
        return isAdmin ? getAdminAvatar() : getUserAvatar();
    }

    function formatCommentContent(content) {
        // Convert markdown-like formatting to HTML
        return content
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(/\*(.*?)\*/g, "<em>$1</em>")
            .replace(
                /\[(.*?)\]\((.*?)\)/g,
                '<a href="$2" target="_blank" rel="noopener">$1</a>'
            );
    }

    function isAdminComment(comment) {
        // Check if comment is from admin using author_role from API
        if (comment.author_role) {
            return (
                comment.author_role === "administrator" ||
                comment.author_role === "editor"
            );
        }

        // If no author_role available, return false
        // This ensures we only rely on WordPress role system
        return false;
    }

    function getUserAvatar() {
        return `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 6C13.1 6 14 6.9 14 8C14 9.1 13.1 10 12 10C10.9 10 10 9.1 10 8C10 6.9 10.9 6 12 6ZM12 15C14.7 15 17 16.3 17 18V20H7V18C7 16.3 9.3 15 12 15Z" fill="white"/>
    </svg>
  `;
    }

    function getAdminAvatar() {
        return `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" fill="white"/>
    </svg>
  `;
    }

    function addReplyListeners() {
        const replyLinks = document.querySelectorAll(".comment-reply-link");

        replyLinks.forEach((link) => {
            link.addEventListener("click", (e) => {
                e.preventDefault();

                const commentId = link.getAttribute("data-comment-id");
                const form = document.getElementById("comment-form");

                if (form) {
                    form.querySelector('[name="parent"]').value = commentId;
                    form.classList.add("replying");

                    // Scroll to form
                    form.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                    });

                    // Focus on TinyMCE editor
                    if (
                        window.tinymce &&
                        window.tinymce.get("comment-content")
                    ) {
                        window.tinymce.get("comment-content").focus();
                    } else {
                        // Fallback to textarea if TinyMCE not available
                        const textarea = form.querySelector("textarea");
                        if (textarea) {
                            textarea.focus();
                        }
                    }
                }
            });
        });

        // Add delete listeners
        addDeleteListeners();
    }

    function addDeleteListeners() {
        const deleteLinks = document.querySelectorAll(".comment-delete-link");

        // Handle delete link clicks (show popup confirm)
        deleteLinks.forEach((link) => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();

                const commentId = link.getAttribute("data-comment-id");
                const commentElement = link.closest(".comment-item");
                const hasChildren =
                    commentElement.querySelector(".reply-section") &&
                    commentElement.querySelector(".reply-section").children
                        .length > 0;

                showDeleteConfirmPopup(commentId, hasChildren);
            });
        });
    }

    function showDeleteConfirmPopup(commentId, hasChildren) {
        // Prevent body scrolling
        document.body.style.overflow = "hidden";

        // Create popup overlay
        const overlay = document.createElement("div");
        overlay.className = "popup-overlay";

        const message = hasChildren
            ? "Bạn có chắc muốn xóa bình luận này và tất cả phản hồi?"
            : "Bạn có chắc muốn xóa bình luận này?";

        overlay.innerHTML = `
            <div class="popup-confirm">
                <div class="popup-title">Xác nhận xóa</div>
                <div class="popup-message">${message}</div>
                <div class="popup-buttons">
                    <button class="popup-btn popup-btn-cancel">Hủy</button>
                    <button class="popup-btn popup-btn-confirm" data-comment-id="${commentId}">Xóa</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        // Show popup with animation
        setTimeout(() => {
            overlay.classList.add("show");
        }, 10);

        // Handle button clicks
        const cancelBtn = overlay.querySelector(".popup-btn-cancel");
        const confirmBtn = overlay.querySelector(".popup-btn-confirm");

        cancelBtn.addEventListener("click", () => {
            hideDeleteConfirmPopup(overlay);
        });

        confirmBtn.addEventListener("click", () => {
            deleteComment(commentId);
            hideDeleteConfirmPopup(overlay);
        });

        // Close on overlay click
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) {
                hideDeleteConfirmPopup(overlay);
            }
        });

        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === "Escape") {
                hideDeleteConfirmPopup(overlay);
                document.removeEventListener("keydown", handleEscape);
            }
        };
        document.addEventListener("keydown", handleEscape);
    }

    function hideDeleteConfirmPopup(overlay) {
        overlay.classList.remove("show");
        setTimeout(() => {
            if (document.body.contains(overlay)) {
                document.body.removeChild(overlay);
            }
            // Restore body scrolling
            document.body.style.overflow = "";
        }, 300);
    }

    async function deleteComment(commentId) {
        try {
            // Get nonce from data attribute
            const commentApp = document.getElementById("comment-app");
            const nonce = commentApp
                ? commentApp.getAttribute("data-delete-nonce")
                : "";

            // First, find and delete all child comments recursively
            await deleteChildComments(commentId, nonce);

            // Then delete the parent comment
            const response = await fetch(`${commentAPI}/${commentId}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "X-WP-Nonce": nonce,
                },
                credentials: "same-origin",
            });

            if (response.ok) {
                // Refresh comments (this will automatically redraw avatar lines)
                fetchComments();

                showNotification(
                    "Đã xóa bình luận và tất cả phản hồi thành công!",
                    "success"
                );
            } else {
                const result = await response.json();
                const errorMessage =
                    result.message || "Có lỗi xảy ra khi xóa bình luận";
                showNotification(errorMessage, "error");
            }
        } catch (error) {
            showNotification("Có lỗi xảy ra khi xóa bình luận", "error");
        }
    }

    async function deleteChildComments(parentId, nonce) {
        try {
            // Fetch all comments to find children
            const response = await fetch(
                `${commentAPI}?post=${postId}&per_page=100&order=desc`,
                {
                    headers: {
                        "X-WP-Nonce": nonce,
                    },
                    credentials: "same-origin",
                }
            );

            if (response.ok) {
                const comments = await response.json();
                const childrenToDelete = findChildComments(comments, parentId);

                // Delete all child comments
                for (const childId of childrenToDelete) {
                    await fetch(`${commentAPI}/${childId}`, {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json",
                            "X-WP-Nonce": nonce,
                        },
                        credentials: "same-origin",
                    });
                }
            }
        } catch (error) {
            // Silent fail for child deletion
        }
    }

    function findChildComments(comments, parentId) {
        const childrenToDelete = [];

        function findChildren(commentList, parent) {
            commentList.forEach((comment) => {
                if (comment.parent == parent) {
                    childrenToDelete.push(comment.id);
                    // Recursively find children of this child
                    findChildren(commentList, comment.id);
                }
            });
        }

        findChildren(comments, parentId);
        return childrenToDelete;
    }

    function getTimeAgo(dateStr) {
        const now = new Date();
        const date = new Date(dateStr);
        const diff = Math.floor((now - date) / 1000);

        if (diff < 60) return "vừa xong";
        if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
        if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;

        return date.toLocaleDateString("vi-VN", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    function showNotification(message, type = "info") {
        // Create notification element
        const notification = document.createElement("div");
        notification.className = `notification ${type}`;

        // Create toast content
        const toastContent = document.createElement("div");
        toastContent.className = "toast-content";

        // Create icon
        const icon = document.createElement("div");
        icon.className = "toast-icon";

        // Set icon based on type
        switch (type) {
            case "success":
                icon.innerHTML = "✓";
                break;
            case "error":
                icon.innerHTML = "✗";
                break;
            case "warning":
                icon.innerHTML = "⚠";
                break;
            default:
                icon.innerHTML = "ℹ";
        }

        // Create message
        const messageSpan = document.createElement("p");
        messageSpan.className = "toast-message";
        messageSpan.textContent = message;

        // Add close button
        const closeButton = document.createElement("button");
        closeButton.className = "toast-close";
        closeButton.innerHTML = "×";
        closeButton.addEventListener("click", () => {
            hideNotification(notification);
        });

        // Assemble toast
        toastContent.appendChild(icon);
        toastContent.appendChild(messageSpan);
        notification.appendChild(toastContent);
        notification.appendChild(closeButton);
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.add("show");
        }, 100);

        // Auto hide after 5 seconds
        setTimeout(() => {
            hideNotification(notification);
        }, 5000);
    }

    function hideNotification(notification) {
        notification.classList.remove("show");
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }

    function checkCurrentUserIsAdmin() {
        // Get admin status from PHP data attribute
        const commentApp = document.getElementById("comment-app");
        if (commentApp) {
            return commentApp.getAttribute("data-is-admin") === "true";
        }
        return false;
    }

    function drawAvatarLines() {
        if (typeof SVG === "undefined" || window.isDrawingAvatarLines) return;

        window.isDrawingAvatarLines = true;
        cleanupExistingSVG();

        const commentList = document.getElementById("comment-list");
        if (!commentList) {
            window.isDrawingAvatarLines = false;
            return;
        }

        waitForDOMStability(commentList)
            .then(drawAvatarLinesInternal)
            .catch(() => (window.isDrawingAvatarLines = false));
    }

    function cleanupExistingSVG() {
        if (window.avatarSvgContainer) {
            try {
                window.avatarSvgContainer.remove();
            } catch (e) {
                window.avatarSvgContainer.node?.parentNode?.removeChild(
                    window.avatarSvgContainer.node
                );
            }
            window.avatarSvgContainer = null;
        }

        document
            .querySelectorAll("#comment-list svg")
            .forEach((svg) => svg.parentNode?.removeChild(svg));
    }

    async function waitForDOMStability(commentList) {
        // Force layout calculation
        commentList.offsetHeight;
        commentList.scrollHeight;

        // Wait for resources to load
        await Promise.all([waitForImages(commentList), waitForFonts()]);

        // Force multiple DOM updates to ensure stability
        for (let i = 0; i < 3; i++) {
            commentList.offsetHeight;
            await new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve))
            );
        }

        // Wait for DOM stability with longer timeout for long comments
        await new Promise((resolve) => {
            let attempts = 0;
            const maxAttempts = 50; // 5 seconds max

            const checkStability = () => {
                attempts++;
                if (isDOMStable(commentList)) {
                    resolve();
                } else if (attempts < maxAttempts) {
                    setTimeout(checkStability, 100);
                } else {
                    // Force resolve after timeout to prevent hanging
                    resolve();
                }
            };
            setTimeout(checkStability, 300);
        });
    }

    function waitForImages(commentList) {
        const images = commentList.querySelectorAll("img");
        return Promise.all(
            Array.from(images).map((img) =>
                img.complete
                    ? Promise.resolve()
                    : new Promise((resolve) => {
                          img.onload = img.onerror = resolve;
                      })
            )
        );
    }

    function waitForFonts() {
        return document.fonts?.ready || Promise.resolve();
    }

    function drawAvatarLinesInternal() {
        const commentList = document.getElementById("comment-list");
        if (!commentList) {
            window.isDrawingAvatarLines = false;
            return;
        }

        const parentComments = commentList.querySelectorAll(
            "#comment-list > .comment-item"
        );
        if (parentComments.length === 0) {
            window.isDrawingAvatarLines = false;
            return;
        }

        // Create SVG container
        const minHeight = calculateTotalCommentHeight(commentList);
        console.log(minHeight);
        window.avatarSvgContainer = SVG()
            .addTo(commentList)
            .size("100%", "100%")
            .attr({
                style: `position:absolute;top:0;left:0;z-index:1;pointer-events:none;height:${minHeight}px;width:100%;overflow:visible;`,
                id: "avatar-connection-lines",
            });

        // Draw connection lines
        parentComments.forEach((parent) => {
            const parentAvatar = parent.querySelector(".comment-avatar");
            if (parentAvatar) {
                drawLinesRecursive(parent, parentAvatar, commentList);
            }
        });

        window.isDrawingAvatarLines = false;
    }

    function drawLinesRecursive(parentElement, parentAvatar, commentList) {
        const replySection = parentElement.querySelector(".reply-section");
        if (!replySection) return;

        const directReplies = Array.from(replySection.children).filter(
            (child) => child.classList.contains("comment-item")
        );

        directReplies.forEach((reply) => {
            const replyAvatar = reply.querySelector(".comment-avatar");
            if (!replyAvatar) return;

            try {
                const pathData = calculateConnectionPath(
                    parentAvatar,
                    replyAvatar,
                    commentList
                );
                if (pathData) {
                    drawConnectionLine(pathData);
                    drawLinesRecursive(reply, replyAvatar, commentList);
                }
            } catch (error) {
                // Silent fail for avatar line drawing
            }
        });
    }

    function calculateConnectionPath(parentAvatar, replyAvatar, commentList) {
        const parentRect = parentAvatar.getBoundingClientRect();
        const replyRect = replyAvatar.getBoundingClientRect();
        const commentListRect = commentList.getBoundingClientRect();
        const scrollTop = commentList.scrollTop;

        // Validate elements
        if (parentRect.width === 0 || replyRect.width === 0) return null;

        // Calculate coordinates with scroll compensation
        const startX =
            parentRect.left - commentListRect.left + parentRect.width / 2;
        const startY = parentRect.bottom - commentListRect.top + scrollTop;
        const endX = replyRect.left - commentListRect.left;
        const endY =
            replyRect.top -
            commentListRect.top +
            replyRect.height / 2 +
            scrollTop;

        // Validate coordinates
        if (
            startY >= endY ||
            startX < 0 ||
            endX < 0 ||
            startY < 0 ||
            endY < 0
        ) {
            return null;
        }

        // Return curved path data
        return `
            M${startX} ${startY}
            L${startX} ${endY - 11.314}
            C${startX} ${endY - 6.376}, ${startX + 3.97894} ${endY - 2.36}, ${
            startX + 8.91685
        } ${endY - 2.315}
            L${endX} ${endY - 1.926}
        `;
    }

    function drawConnectionLine(pathData) {
        window.avatarSvgContainer
            .path(pathData)
            .fill("none")
            .stroke({ color: "#D9D9D9", width: 2 })
            .attr({ "stroke-linecap": "round", "stroke-linejoin": "round" });
    }

    function calculateTotalCommentHeight(commentList) {
        // Get only direct comment-item children of #comment-list
        const directComments = commentList.querySelectorAll(
            "#comment-list > .comment-item"
        );

        if (directComments.length === 0) {
            return 0;
        }

        // Calculate actual content height by summing up all direct comment heights including margins
        let totalHeight = 0;
        directComments.forEach((comment) => {
            const height = comment.getBoundingClientRect().height;

            // Lấy margin trên và dưới
            const style = window.getComputedStyle(comment);
            const marginTop = parseFloat(style.marginTop);
            const marginBottom = parseFloat(style.marginBottom);

            // Tổng chiều cao gồm cả margin
            const commentTotalHeight = height + marginTop + marginBottom;

            totalHeight += commentTotalHeight;
        });
        console.log(totalHeight);
        // Add container padding
        const style = window.getComputedStyle(commentList);
        const paddingTop = parseFloat(style.paddingTop) || 0;
        const paddingBottom = parseFloat(style.paddingBottom) || 0;

        return totalHeight + paddingTop + paddingBottom;
    }

    function isDOMStable(commentList) {
        // Check if all comment items have proper dimensions
        const allComments = commentList.querySelectorAll(".comment-item");
        let isStable = true;

        if (allComments.length === 0) {
            return true;
        }

        allComments.forEach((comment) => {
            const rect = comment.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                isStable = false;
            }

            // Check if all images in this comment are loaded
            const images = comment.querySelectorAll("img");
            images.forEach((img) => {
                if (!img.complete || img.naturalWidth === 0) {
                    isStable = false;
                }
            });

            // Check if comment content has proper dimensions
            const content = comment.querySelector(".comment-content");
            if (content) {
                const contentRect = content.getBoundingClientRect();
                if (contentRect.width === 0 || contentRect.height === 0) {
                    isStable = false;
                }
            }
        });

        // Check if container itself is stable
        const containerRect = commentList.getBoundingClientRect();
        if (containerRect.width === 0 || containerRect.height === 0) {
            isStable = false;
        }

        // Additional check: ensure all comments have been rendered
        const expectedComments =
            commentList.querySelectorAll(".comment-item").length;
        const actualComments = Array.from(commentList.children).filter(
            (child) =>
                child.classList.contains("comment-item") ||
                child.classList.contains("reply-section")
        ).length;

        if (expectedComments === 0 && actualComments > 0) {
            isStable = false;
        }

        return isStable;
    }
})();
