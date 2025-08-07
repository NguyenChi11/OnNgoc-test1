<?php
$data = get_field('button_gim', 'option');

?>
<div class="button-gim-container">
    <div class="button-scroll-to-top">
        <svg xmlns="http://www.w3.org/2000/svg" width="54" height="55" viewBox="0 0 54 55" fill="none">
            <path d="M26.1735 20.7548C26.5972 20.0031 27.6797 20.0031 28.1034 20.7548L35.3459 33.603C35.7621 34.3414 35.2286 35.2546 34.381 35.2546H19.896C19.0483 35.2546 18.5148 34.3414 18.931 33.603L26.1735 20.7548Z" fill="#2CBDBE" />
            <circle cx="27" cy="27.1484" r="26" stroke="#2CBDBE" stroke-width="2" />
        </svg>
    </div>

    <?php foreach ($data as $item): ?>
        <a href="<?= esc_url($item['link']['url'] ?? ''); ?>" target="<?= esc_attr($item['link']['target'] ?? '_self'); ?>">
            <?= wp_get_attachment_image($item['icon'], 'full', false); ?>
            <?php if (!empty($item['notification'])): ?>
                <div class="button-gim-notification"></div>
            <?php endif; ?>
        </a>
    <?php endforeach; ?>
</div>