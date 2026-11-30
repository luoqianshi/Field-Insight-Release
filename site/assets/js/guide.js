/* ==========================================================
   指南页面（guide.html）
   左侧按使用阶段导航章节，右侧用 FiMarkdown 渲染 site/docs/ 下的
   Markdown。文档源就在站点目录内（site/docs/），因此取文件与取图片
   都是同源请求，不依赖 GitHub、CDN 或任何构建步骤。
   ========================================================== */

(function () {
    'use strict';

    var REPO_BLOB = 'https://github.com/luoqianshi/Field-Insight-Release/blob/master/';

    var STAGES = [
        {
            no: '01', title: '入门', hint: '装好软件，跑通第一条链路',
            docs: [
                { id: 'getting-started', title: '安装与首次启动', src: 'docs/getting-started.md' },
                { id: 'overview', title: '使用指南总索引', src: 'docs/README.md' }
            ]
        },
        {
            no: '02', title: '模块操作', hint: '数据管理到算法广场的完整闭环',
            docs: [
                { id: 'data-management', title: '数据管理', src: 'docs/user-guide/01-data-management.md' },
                { id: 'data-processing', title: '数据处理', src: 'docs/user-guide/02-data-processing.md' },
                { id: 'dataset-management', title: '数据集管理', src: 'docs/user-guide/03-dataset-management.md' },
                { id: 'algo-detection', title: '算法广场', src: 'docs/user-guide/04-algo-detection.md' },
                { id: 'counting-runs', title: '计数与运行记录', src: 'docs/user-guide/05-counting-and-runs.md' },
                { id: 'settings-storage', title: '设置与存储', src: 'docs/user-guide/06-settings-and-storage.md' }
            ]
        },
        {
            no: '03', title: '遇到问题', hint: '先看这里，再提交反馈',
            docs: [
                { id: 'faq', title: '常见问题', src: 'docs/faq.md' },
                { id: 'troubleshooting', title: '排障手册', src: 'docs/troubleshooting.md' }
            ]
        },
        {
            no: '04', title: '版本与发布', hint: '每个版本改了什么',
            docs: [
                { id: 'release-index', title: '版本说明索引', src: 'docs/releases/README.md' },
                { id: 'release-v0-6-5', title: 'v0.6.5 计数工作台收敛', src: 'docs/releases/v0.6.5.md' },
                { id: 'release-v0-6-0', title: 'v0.6.0 数据集管理收敛', src: 'docs/releases/v0.6.0.md' }
            ]
        }
    ];

    var FLAT = [];
    var BY_ID = {};
    var BY_SRC = {};
    STAGES.forEach(function (stage) {
        stage.docs.forEach(function (doc) {
            doc.stage = stage;
            FLAT.push(doc);
            BY_ID[doc.id] = doc;
            BY_SRC[doc.src] = doc;
        });
    });

    var SITE_BASE = new URL('.', location.href).pathname;
    var tocEl = document.getElementById('guide-toc');
    var stageEl = document.getElementById('doc-stage');
    var titleEl = document.getElementById('doc-title');
    var noteEl = document.getElementById('doc-note');
    var bodyEl = document.getElementById('doc-body');
    var pagerEl = document.getElementById('doc-pager');
    var toggleEl = document.querySelector('.guide-toc-toggle');
    var current = null;
    var token = 0;

    /* ---------------- 左侧章节导航 ---------------- */

    function buildToc() {
        var html = '<h2 class="rail-title">章节导航</h2>';
        STAGES.forEach(function (stage) {
            html += '<div class="gs-stage">' +
                '<p class="gs-stage-head"><span class="gs-stage-no">' + stage.no + '</span>' + stage.title + '</p>' +
                '<p class="gs-stage-hint">' + stage.hint + '</p>' +
                '<ul class="gs-list">';
            stage.docs.forEach(function (doc) {
                html += '<li><a class="gs-link" data-doc="' + doc.id + '" href="#' + doc.id + '">' +
                    doc.title + '</a></li>';
            });
            html += '</ul></div>';
        });
        html += '<p class="rail-note">章节按「入门 → 模块操作 → 遇到问题 → 版本与发布」的使用顺序排列，' +
            '内容与 <code>site/docs/</code> 中的 Markdown 保持一致。</p>';
        tocEl.innerHTML = html;
    }

    function markToc(id) {
        tocEl.querySelectorAll('.gs-link').forEach(function (link) {
            var on = link.getAttribute('data-doc') === id;
            link.classList.toggle('is-active', on);
            if (on) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    /* ---------------- 站点内路径解析 ---------------- */

    /* 把文档里的相对链接换算成「相对站点根」的路径。site/docs/ 内的资源留在站内，
       跳出站内的（例如仓库根的 README、CHANGELOG）改写成 GitHub 原文链接。 */
    function siteRelative(href, docSrc) {
        var target;
        try {
            target = new URL(href, new URL(docSrc, location.href));
        } catch (err) {
            return null;
        }
        if (target.protocol !== location.protocol || target.host !== location.host) return null;
        var path = decodeURIComponent(target.pathname);
        if (path.indexOf(SITE_BASE) !== 0) return null;
        return { rel: path.slice(SITE_BASE.length), url: target };
    }

    function repoLink(relPath) {
        return REPO_BLOB + relPath.split('/').map(encodeURIComponent).join('/');
    }

    function makeLink(href, label, docSrc) {
        if (/^(https?:|mailto:)/i.test(href)) {
            return '<a href="' + href + '" target="_blank" rel="noopener">' + label + '</a>';
        }
        var resolved = siteRelative(href, docSrc);
        if (!resolved) {
            return '<a href="' + href + '" target="_blank" rel="noopener">' + label + '</a>';
        }
        var rel = resolved.rel.replace(/\.md$/i, '');
        if (BY_SRC[resolved.rel]) {
            var frag = resolved.url.hash ? resolved.url.hash.slice(1) : '';
            return '<a href="#' + BY_SRC[resolved.rel].id + (frag ? '/' + frag : '') + '">' + label + '</a>';
        }
        if (rel.indexOf('docs/') === 0) {
            // 站内存在但不属于指南目录（发版流程、PRD 等）：指向仓库原文
            return '<a href="' + repoLink('site/' + resolved.rel) + '" target="_blank" rel="noopener">' +
                label + '</a>';
        }
        return '<a href="' + repoLink(resolved.rel) + '" target="_blank" rel="noopener">' + label + '</a>';
    }

    function makeImage(href, alt, docSrc) {
        var resolved = siteRelative(href, docSrc);
        var src = resolved ? resolved.url.href : href;
        return '<img src="' + src + '" alt="' + alt + '" loading="lazy" width="1424" height="861">';
    }

    /* ---------------- 正文渲染 ---------------- */

    function renderBody(source, doc) {
        var result = window.FiMarkdown.render(source, {
            link: function (href, label) { return makeLink(href, label, doc.src); },
            image: function (href, alt) { return makeImage(href, alt, doc.src); }
        });

        // 文档自身的 H1 由页面标题区呈现，正文里不再重复一次
        var stripped = false;
        result.html = result.html.replace(/<h1 id="[^"]*">([\s\S]*?)<\/h1>\n?/, function (_, inner) {
            stripped = true;
            titleEl.textContent = inner.replace(/<[^>]+>/g, '');
            return '';
        });
        if (!stripped) titleEl.textContent = doc.title;
        return result.html;
    }

    function renderPager(doc) {
        var index = FLAT.indexOf(doc);
        var prev = index > 0 ? FLAT[index - 1] : null;
        var next = index >= 0 && index < FLAT.length - 1 ? FLAT[index + 1] : null;
        var html = '';
        html += prev
            ? '<a class="pager pager-prev" href="#' + prev.id + '"><span>上一章</span><strong>' +
              prev.title + '</strong></a>'
            : '<span class="pager pager-gap" aria-hidden="true"></span>';
        html += next
            ? '<a class="pager pager-next" href="#' + next.id + '"><span>下一章</span><strong>' +
              next.title + '</strong></a>'
            : '<span class="pager pager-gap" aria-hidden="true"></span>';
        pagerEl.innerHTML = html;
    }

    function showState(kind, message, doc) {
        bodyEl.innerHTML = '<div class="doc-state doc-state-' + kind + '">' +
            '<p>' + message + '</p>' +
            (doc ? '<a class="text-link" href="' + repoLink('site/' + doc.src) +
                '" target="_blank" rel="noopener">在 GitHub 查看原文 →</a>' : '') +
            '</div>';
    }

    function loadDoc(doc, headingId) {
        current = doc;
        token += 1;
        var mine = token;

        markToc(doc.id);
        document.title = doc.title + ' · 使用指南 · 田间智瞰 Field-Insight';
        stageEl.textContent = doc.stage.no + ' · ' + doc.stage.title;
        titleEl.textContent = doc.title;
        noteEl.textContent = '正在读取 ' + doc.src + ' …';
        showState('loading', '正在加载这一章的内容。', null);

        fetch(doc.src, { cache: 'no-cache' })
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.text();
            })
            .then(function (source) {
                if (mine !== token) return;
                bodyEl.innerHTML = renderBody(source, doc);
                noteEl.innerHTML = '<a href="' + repoLink('site/' + doc.src) +
                    '" target="_blank" rel="noopener">在 GitHub 查看本章原文 →</a>';
                renderPager(doc);
                revealHeading(headingId);
            })
            .catch(function (error) {
                if (mine !== token) return;
                showState('error',
                    '无法读取 <code>' + doc.src + '</code>（' + (error.message || error) + '）。' +
                    '本地预览时请先执行 <code>python -m http.server 4173 --directory site</code>，' +
                    '再打开 <code>http://localhost:4173/guide.html</code>。', doc);
                noteEl.textContent = '内容加载失败';
            });
    }

    function revealHeading(headingId) {
        if (!headingId) {
            window.scrollTo({ top: 0, behavior: 'auto' });
            return;
        }
        var target = document.getElementById(headingId);
        if (target) target.scrollIntoView({ block: 'start' });
    }

    /* ---------------- 路由 ---------------- */

    function parseHash() {
        var raw = location.hash.replace(/^#/, '');
        if (!raw) return null;
        var parts = raw.split('/');
        var id = parts[0];
        try { id = decodeURIComponent(id); } catch (err) { /* 保留原值 */ }
        var heading = parts.length > 1 ? parts.slice(1).join('/') : '';
        try { heading = decodeURIComponent(heading); } catch (err) { /* 保留原值 */ }
        return { id: id, heading: heading };
    }

    function route() {
        var parsed = parseHash();
        var doc = parsed && BY_ID[parsed.id] ? BY_ID[parsed.id] : FLAT[0];
        loadDoc(doc, parsed ? parsed.heading : '');
        closeToc();
    }

    /* ---------------- 窄屏目录开关 ---------------- */

    function closeToc() {
        if (!toggleEl) return;
        document.body.classList.remove('toc-open');
        toggleEl.setAttribute('aria-expanded', 'false');
    }

    if (toggleEl) {
        toggleEl.addEventListener('click', function () {
            var open = toggleEl.getAttribute('aria-expanded') !== 'true';
            toggleEl.setAttribute('aria-expanded', open ? 'true' : 'false');
            document.body.classList.toggle('toc-open', open);
        });
    }

    buildToc();
    window.addEventListener('hashchange', route);
    route();
})();
