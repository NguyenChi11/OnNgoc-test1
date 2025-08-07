<?php
$fallback_img_id = 985; // ID of the fallback image
$icon_arrow_down_id = 33; // Replace with the actual ID of the arrow down icon
$icon_filter_search_id = 994; // Replace with the actual ID of the filter search icon
$icon_arrow_next_id = 1144;
$icon_checkbox_unchecked_id = 1146;
$icon_checkbox_checked_id = 1145;
$icon_close_id = 1148;

$filter_text = 'Bài viết mới nhất';
if ($orderby === 'title') {
    $filter_text = 'Alphabet A - Z';
} elseif ($orderby === 'title-DESC') {
    $filter_text = 'Alphabet Z - A';
}
?>


<div class="taxonomy-tests"></div>
<section class="tests-items">
    <div class="tests-items__container">
        <div class="tests-items__header">
            <h2 class="tests-items__title">Tests List</h2>
            <div class="tests-items__searchbar">
                <!-- Thanh tìm kiếm -->
                <div class="tests-items__search-container">
                    <?= wp_get_attachment_image(982, 'full', false, array('class' => 'tests-items__search-icon')) ?>
                    <input type="text" value="<?= $params['search']; ?>" class="tests-items__search"
                        placeholder="Tìm kiếm trong Blog" />
                </div>
                <!-- Dropdown bộ lọc desktop và mobile -->
                <?php if (!isMobileDevice()): ?>
                    <div class="tests-event__filter-type">
                        <p class="tests-event__filter-type-label">
                            Lọc theo:
                            <span class="tests-event__filter-type-value">
                                <?= $filter_text; ?>
                            </span>
                        </p>
                        <?php echo wp_get_attachment_image($icon_arrow_down_id, 'full', false, array('class' => 'news-event__filter-type-icon')); ?>


                        <div id="tests-event__filter-type-select" class="tests-event__filter-type-select">
                            <label data-type="all" class="tests-event__filter-type-select-label">
                                <input type="radio" name="orderby" value="date-DESC"
                                    <?= $current_order_value === 'date-DESC' || $current_order_value === '' ? 'checked' : '' ?>
                                    hidden>
                                <span class="tests-event__filter-type-select-radio"></span>
                                <span class="tests-event__filter-type-select-value">Bài viết mới nhất</span>
                            </label>
                            <label data-type="alphabet-a-z" class="tests-event__filter-type-select-label">
                                <input type="radio" name="orderby" value="title-ASC"
                                    <?= $current_order_value === 'title-ASC' ? 'checked' : '' ?> hidden>
                                <span class="tests-event__filter-type-select-radio"></span>
                                <span class="tests-event__filter-type-select-value">Alphabet A - Z</span>
                            </label>
                            <label data-type="alphabet-z-a" class="tests-event__filter-type-select-label">
                                <input type="radio" name="orderby" value="title-DESC"
                                    <?= $current_order_value === 'title-DESC' ? 'checked' : '' ?> hidden>
                                <span class="tests-event__filter-type-select-radio"></span>
                                <span class="tests-event__filter-type-select-value">Alphabet Z - A</span>
                            </label>
                        </div>
                    </div>
                <?php else: ?>
                    <custom-drawer data-direction="bottom" class="tests-event__filter-type">
                        <custom-drawer-trigger>
                            <button class="custom-drawer-trigger-btn">
                                <?php echo wp_get_attachment_image($icon_filter_search_id, 'full', false, array('class' => 'tests-event__filter-type-icon')); ?>
                            </button>
                        </custom-drawer-trigger>
                        <custom-drawer-content>
                            <div class="tests-event__filter-type-select-header">
                                <p class="tests-event__filter-type-select-title">Sắp Xếp Theo</p>
                                <custom-drawer-close>
                                    <button class="tests-event__filter-type-select-close">
                                        <?php echo wp_get_attachment_image($icon_close_id, 'full', false, array('class' => '')) ?>
                                    </button>
                                </custom-drawer-close>
                            </div>
                            <div id="tests-event__filter-type-select" class="tests-event__filter-type-select-mb">
                                <label data-type="all" class="tests-event__filter-type-select-label">
                                    <input type="radio" name="orderby" value="date-DESC"
                                        <?= $current_order_value === 'date-DESC' || $current_order_value === '' ? 'checked' : '' ?>
                                        hidden>
                                    <span class="tests-event__filter-type-select-radio"></span>
                                    <span class="tests-event__filter-type-select-value">Bài viết mới nhất</span>
                                </label>
                                <label data-type="alphabet-a-z" class="tests-event__filter-type-select-label">
                                    <input type="radio" name="orderby" value="title-ASC"
                                        <?= $current_order_value === 'title-ASC' ? 'checked' : '' ?> hidden>
                                    <span class="tests-event__filter-type-select-radio"></span>
                                    <span class="tests-event__filter-type-select-value">Alphabet A - Z</span>
                                </label>
                                <label data-type="alphabet-z-a" class="tests-event__filter-type-select-label">
                                    <input type="radio" name="orderby" value="title-DESC"
                                        <?= $current_order_value === 'title-DESC' ? 'checked' : '' ?> hidden>
                                    <span class="tests-event__filter-type-select-radio"></span>
                                    <span class="tests-event__filter-type-select-value">Alphabet Z - A</span>
                                </label>
                            </div>
                            <div class="tests-event__filter-type-select-apply">
                                <custom-drawer-close>
                                    <button class="tests-event__filter-type-select-apply-btn">
                                        <span class="tests-event__filter-type-select-apply-text">Áp dụng</span>
                                    </button>
                                </custom-drawer-close>
                            </div>
                        </custom-drawer-content>
                    </custom-drawer>
                <?php endif; ?>
            </div>
            <!-- Tag filter (hiển thị các category con) -->
            <?php if (!IS_MOBILE) : ?>
                <div class="tests-items__tags">
                    <?php foreach ($child_terms as $child_term): ?>
                        <input hidden type="checkbox" id="<?= $child_term->taxonomy ?>-<?= $child_term->slug ?>"
                            name="<?= $child_term->taxonomy ?>" value="<?= $child_term->slug ?>"
                            <?= in_array($child_term->slug, $categories) ? 'checked' : '' ?>>
                        <label class="tests-items__tag" for="<?= $child_term->taxonomy ?>-<?= $child_term->slug ?>">
                            <?= $child_term->name ?>
                        </label>
                    <?php endforeach ?>
                </div>
            <?php endif; ?>
        </div>
        <!-- Placeholder loading trong lúc fetch dữ liệu (JS) -->
        <div class="tests-items__grid tests-items__grid--loading">
            <?php for ($i = 0; $i < 9; $i++): ?>
                <div class="skeleton loading">
                    <div class="skeleton-thumb">
                    </div>
                    <div class="skeleton-content">
                        <div></div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>
                </div>
            <?php endfor; ?>
        </div>
        <!-- Grid hiển thị danh sách video đã load -->
        <div class="tests-items__grid" id="videoGird">
            <?php
            if ($video->have_posts()) {
                while ($video->have_posts()) {
                    $videos->the_post();
                    get_template_part('template-parts/taxonomy-video-luyen-nghe/grid-items/item-loop');
                }
            } else {
                echo '
                <div class="search-no-results">
                  <img src="/wp-content/uploads/2025/07/ko-kq.webp" alt="">
                  <p>
                    Không tìm thấy kết quả
                  </p>
                </div>
                ';
            }
            wp_reset_postdata();
            ?>
        </div>
        <?php
        $show_pagination = $videos->max_num_pages > 1;
        ?>

        <nav <?= !$show_pagination ? 'style="display: none;"' : '' ?> class="pagination">
            <?php
            $pagination = paginate([
                "current" => max(1, get_query_var('page')),
                'max' => $videos->max_num_pages
            ]);
            $items = $pagination['items'];
            $prev = $pagination['prev'];
            $next = $pagination['next'];
            ?>
            <div class="pagination__list">
                <?php foreach ($items as $key => $item):
                    $active_page = $item == $page || ($page < 2 && $key === 0);
                ?>
                    <button data-page="<?= esc_attr($item) ?>" class="pagination__item <?= $active_page ? 'active' : '' ?>"
                        <?= !is_numeric($item) ? 'style="pointer-events: none;"' : '' ?>>
                        <?= esc_html($item) ?>
                    </button>
                <?php endforeach; ?>
            </div>
            <span page="<?= esc_attr($next) ?>" class="pagination__nav pagination__nav--next">
                <?php echo wp_get_attachment_image($icon_arrow_next_id, 'full', false, array('class' => '')); ?>
            </span>
        </nav>
    </div>
</section>