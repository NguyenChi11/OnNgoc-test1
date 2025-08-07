<?php
$fallback_img_id = 985;

$paged = get_query_var('paged') ? get_query_var('paged') : 1;
$posts_per_page = 9;

$args = [
    'post_type'      => 'extends',
    'posts_per_page' => -1,
    'paged'          => $paged,
    'post_status'    => 'publish',
];

$query = new WP_Query($args);

$post_data = [];

$categories = get_the_category();
if (!empty($categories)) {
    foreach ($categories as $cat) {
        echo $cat->name . '<br>';
    }
}

if ($query->have_posts()) :
    while ($query->have_posts()) :
        $query->the_post();
        $categories = get_the_category();
        $category_names = implode(', ', wp_list_pluck($categories, 'name'));

        $post_data[] = [
            'title'      => get_the_title(),
            'permalink'  => get_permalink(),
            'excerpt'    => get_the_excerpt(),
            'date'       => get_the_date('d/m/Y'),
            'categories' => $category_names,
            'thumbnail'  => get_the_post_thumbnail_url(null, 'full') ?: wp_get_attachment_image_url($fallback_img_id, 'full'),
        ];
    endwhile;
endif;
wp_reset_postdata();

$total_pages = $query->max_num_pages;
?>

<script>
    const postList = <?= json_encode($post_data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;
    const currentPage = <?= $paged ?>;
    const totalPages = <?= $total_pages ?>;
</script>

<section class="test-items ">
    <div class="taxonomy-test"></div>

    <div class="test-header-wrap">
        <h2 class="test-items__title">Test</h2>
        <div class=" test-items-right">
            <div class="test-search-box">
                <?= wp_get_attachment_image(982, 'full', false, array('class' => 'test-items__search-icon')) ?>
                <input class="test-search-input" type="text" id="searchInput" placeholder="Nhập từ khóa để tìm bài viết...">
            </div>
            <div class="sort-box">
                <label for="sortSelect">Sắp xếp:</label>
                <select id="sortSelect">
                    <option value="default">-- Mặc định --</option>
                    <option value="az">A → Z</option>
                    <option value="za">Z → A</option>
                </select>
            </div>
        </div>
    </div>

    <div class="test-wrap" id="test-card-list">
        <template id="test-card-template" class="test-card-template">
            <a href="" class="test-card">
                <div class="test-card__thumb">
                    <img src="" alt="" class="test-card__thumb-img">
                    <span class="test-card__badge"></span>
                </div>
                <div class="test-card__content">
                    <span class="test-card__label"></span>
                    <h3 class="test-card__title"></h3>
                    <p class="test-card__desc"></p>
                    <div class="test-card__meta">
                        <span class="test-card__date">
                            <?= wp_get_attachment_image(2276, 'full', false, array('class' => 'test-card__date-icon')) ?>
                            <span class="test-card__date-text"></span>
                        </span>
                        <div class="test-card__cta">
                            <span class="test-card__cta-text">Chi tiết video</span>
                            <span class="test-card__cta-icon">
                                <?= wp_get_attachment_image(1147, 'full', false) ?>
                            </span>
                        </div>
                    </div>
                </div>
            </a>
        </template>
    </div>

    <div class="pagination" id="pagination"></div>
</section>

<script>
    document.addEventListener("DOMContentLoaded", function() {
        const container = document.getElementById("test-card-list");
        const template = document.getElementById("test-card-template");
        const pagination = document.getElementById("pagination");
        const searchInput = document.getElementById("searchInput");

        const postsPerPage = 9;
        let currentPage = 1;
        let filteredPosts = [...postList]; // mảng bài viết đang hiển thị (ban đầu là tất cả)

        function renderPosts(posts, page = 1) {
            container.innerHTML = '';

            const start = (page - 1) * postsPerPage;
            const end = start + postsPerPage;
            const pagePosts = posts.slice(start, end);

            if (pagePosts.length === 0) {
                container.innerHTML = '<p>Không tìm thấy bài viết phù hợp.</p>';
                return;
            }

            pagePosts.forEach(post => {
                const clone = template.content.cloneNode(true);
                clone.querySelector(".test-card").href = post.permalink;
                clone.querySelector(".test-card__thumb-img").src = post.thumbnail;
                clone.querySelector(".test-card__thumb-img").alt = post.title;
                clone.querySelector(".test-card__badge").textContent = post.categories;
                clone.querySelector(".test-card__label").textContent = post.categories;
                clone.querySelector(".test-card__title").textContent = post.title;
                clone.querySelector(".test-card__desc").textContent = post.excerpt;
                clone.querySelector(".test-card__date-text").textContent = post.date;
                container.appendChild(clone);
            });
        }

        function renderPagination(posts, page = 1) {
            pagination.innerHTML = '';

            const totalPages = Math.ceil(posts.length / postsPerPage);

            // Prev
            const prev = document.createElement("button");
            prev.textContent = "←";
            prev.className = "pagination__btn arrow";
            prev.disabled = page === 1;
            prev.onclick = () => {
                if (page > 1) {
                    currentPage--;
                    renderPosts(filteredPosts, currentPage);
                    renderPagination(filteredPosts, currentPage);
                }
            };
            pagination.appendChild(prev);

            // Page numbers
            for (let i = 1; i <= totalPages; i++) {
                const btn = document.createElement("button");
                btn.textContent = i;
                btn.className = "pagination__btn" + (i === page ? " active" : "");
                btn.onclick = () => {
                    currentPage = i;
                    renderPosts(filteredPosts, currentPage);
                    renderPagination(filteredPosts, currentPage);
                };
                pagination.appendChild(btn);
            }

            // Next
            const next = document.createElement("button");
            next.textContent = "→";
            next.className = "pagination__btn arrow";
            next.disabled = page === totalPages;
            next.onclick = () => {
                if (page < totalPages) {
                    currentPage++;
                    renderPosts(filteredPosts, currentPage);
                    renderPagination(filteredPosts, currentPage);
                }
            };
            pagination.appendChild(next);
        }

        // Tìm kiếm
        searchInput.addEventListener("input", () => {
            const keyword = searchInput.value.toLowerCase().trim();
            filteredPosts = postList.filter(post =>
                post.title.toLowerCase().includes(keyword) ||
                post.excerpt.toLowerCase().includes(keyword)
            );
            currentPage = 1;
            renderPosts(filteredPosts, currentPage);
            renderPagination(filteredPosts, currentPage);
        });

        // Lần đầu load
        renderPosts(filteredPosts, currentPage);
        renderPagination(filteredPosts, currentPage);

        const sortSelect = document.getElementById("sortSelect");

        sortSelect.addEventListener("change", () => {
            const sortType = sortSelect.value;

            if (sortType === "az") {
                filteredPosts.sort((a, b) => a.title.localeCompare(b.title));
            } else if (sortType === "za") {
                filteredPosts.sort((a, b) => b.title.localeCompare(a.title));
            } else {
                // Trường hợp chọn lại "Mặc định" → reset theo postList gốc
                const keyword = searchInput.value.toLowerCase().trim();
                filteredPosts = postList.filter(post =>
                    post.title.toLowerCase().includes(keyword) ||
                    post.excerpt.toLowerCase().includes(keyword)
                );
            }

            currentPage = 1;
            renderPosts(filteredPosts, currentPage);
            renderPagination(filteredPosts, currentPage);
        });



    });
</script>