<?php
// Get current post ID
$post_id = get_the_ID();

// Get current user info
$current_user = wp_get_current_user();
$is_logged_in = is_user_logged_in();

// Check if current user is admin - only based on WordPress roles
$is_admin = false;
if ($is_logged_in) {
  // Check user roles from WordPress
  $user_roles = $current_user->roles;
  if (is_array($user_roles)) {
    foreach ($user_roles as $role) {
      if (in_array($role, ['administrator', 'editor'])) {
        $is_admin = true;
        break;
      }
    }
  }
}

// Get REST API nonce
$rest_nonce = wp_create_nonce('wp_rest');
?>

<section class="comment-section">
    <h2 class="comment-section-title">CHIA SẺ TỪ KHÁCH HÀNG</h2>
    <div id="comment-app" data-is-admin="<?php echo $is_admin ? 'true' : 'false'; ?>"
        data-delete-nonce="<?php echo $rest_nonce; ?>">
        <h3>Đánh giá bài viết <span>(<?php echo get_comments_number($post_id); ?> đánh giá)</span></h3>

        <!-- Comment Form -->
        <div class="comment-form-section">
            <div class="comment-form-wrapper">
                <div class="avatar-section">
                    <div class="user-avatar">
                        <?php if ($is_logged_in && $current_user->user_email): ?>
                        <?= wp_get_attachment_image(2459, 'large', false, ['class' => 'fallback-avatar-img']) ?>
                        <img src="<?php echo get_avatar_url($current_user->user_email, ['size' => 40]); ?>"
                            alt="<?php echo esc_attr($current_user->display_name); ?>" width="40" height="40"
                            style="border-radius: 50%;" />
                        <?php else: ?>
                        <?= wp_get_attachment_image(2459, 'large', false, ['class' => 'user-avatar-img']) ?>
                        <?php endif; ?>
                    </div>
                </div>

                <div class="form-content">
                    <form id="comment-form">
                        <div class="input-group">
                            <?php if ($is_logged_in): ?>
                            <input type="text" name="author_name"
                                value="<?php echo esc_attr($current_user->display_name); ?>"
                                placeholder="Tên người dùng" readonly />
                            <?php else: ?>
                            <input type="text" name="author_name" placeholder="Tên người dùng" />
                            <?php endif; ?>
                        </div>

                        <div class="input-group">
                            <textarea name="content" id="comment-content" placeholder="Nội dung đánh giá"
                                aria-label="Nội dung đánh giá"></textarea>
                        </div>

                        <input type="hidden" name="post" value="<?php echo $post_id; ?>" />
                        <input type="hidden" name="parent" value="0" />
                        <?php if ($is_logged_in): ?>
                        <input type="hidden" name="author_email"
                            value="<?php echo esc_attr($current_user->user_email); ?>" />
                        <?php else: ?>
                        <input type="hidden" name="author_email" value="guest@example.com" />
                        <?php endif; ?>
                    </form>

                    <div class="submit-section">
                        <button type="submit" form="comment-form" class="submit-btn">
                            <span class="submit-btn-text">Gửi đánh giá</span>
                            <span class="submit-btn-icon"><?= wp_get_attachment_image(87) ?></span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <!-- Comments List -->
        <div id="comment-list"></div>
    </div>
</section>