/* ==========================================================
   FiMarkdown — 站点自带的零依赖 Markdown 渲染器
   只覆盖 site/docs/ 实际用到的语法：ATX 标题、段落、有序 / 无序
   嵌套列表、GFM 管道表格、围栏代码、引用、分隔线，以及行内的
   代码、粗斜体、删除线、链接与图片。不解析原始 HTML，所有文本
   一律转义，避免文档内容注入脚本。
   ========================================================== */

(function (global) {
    'use strict';

    var RE_FENCE = /^(\s*)(`{3,}|~{3,})[ \t]*([A-Za-z0-9_+.#-]*)[ \t]*$/;
    var RE_HEADING = /^(#{1,6})[ \t]+(.*?)[ \t]*#*[ \t]*$/;
    var RE_HR = /^[ \t]*([-*_])[ \t]*(\1[ \t]*){2,}$/;
    var RE_QUOTE = /^[ \t]*>[ \t]?/;
    var RE_ITEM = /^(\s*)(?:([-*+])|(\d{1,9})[.)])[ \t]+(.*)$/;
    var RE_DIVIDER = /^[ \t]*\|?[ \t]*:?-{2,}[ \t]*(?:\|[ \t]*:?-{2,}[ \t]*)+\|?[ \t]*$/;
    var RE_INLINE_CODE = /`([^`\n]+)`/g;
    var RE_IMAGE = /!\[([^\]]*)\]\(\s*([^)\s]+)[^)]*\)/g;
    var RE_LINK = /\[([^\]]+)\]\(\s*([^)\s]+)[^)]*\)/g;

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    /* 行内链接与图片的地址已经过 escapeHtml，这里只需再挡住引号与尖括号，
       不能重复转义 &，否则 `&amp;` 会变成 `&amp;amp;`。 */
    function escapeAttr(str) {
        return str.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    /* 行内解析：先按反引号切出代码段，其余片段再走转义与替换。
       代码段内部不做任何替换，`<title>` 与 `a && b` 才会原样显示。 */
    function inline(text, ctx) {
        var out = '';
        var last = 0;
        var match;
        RE_INLINE_CODE.lastIndex = 0;
        while ((match = RE_INLINE_CODE.exec(text)) !== null) {
            out += rich(text.slice(last, match.index), ctx);
            out += '<code>' + escapeHtml(match[1]) + '</code>';
            last = match.index + match[0].length;
        }
        out += rich(text.slice(last), ctx);
        return out;
    }

    function rich(source, ctx) {
        var text = escapeHtml(source);
        text = text.replace(RE_IMAGE, function (_, alt, href) {
            return ctx.image(href, alt);
        });
        text = text.replace(RE_LINK, function (_, label, href) {
            return ctx.link(href, inline(label, ctx));
        });
        text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        text = text.replace(/(^|[^*])\*(?!\s)([^*]+?)\*/g, '$1<em>$2</em>');
        text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
        return text;
    }

    function slugify(text, used) {
        var base = text
            .replace(/`/g, '')
            .replace(/[^\u4e00-\u9fa5A-Za-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .toLowerCase() || 'sec';
        var id = 'sec-' + base;
        var n = 1;
        while (used[id]) {
            n += 1;
            id = 'sec-' + base + '-' + n;
        }
        used[id] = true;
        return id;
    }

    function splitRow(line) {
        var row = line.trim().replace(/^\|/, '').replace(/\|$/, '');
        var cells = [];
        var buf = '';
        for (var i = 0; i < row.length; i++) {
            var ch = row.charAt(i);
            if (ch === '\\' && row.charAt(i + 1) === '|') {
                buf += '|';
                i += 1;
            } else if (ch === '|') {
                cells.push(buf);
                buf = '';
            } else {
                buf += ch;
            }
        }
        cells.push(buf);
        return cells;
    }

    function isTableStart(lines, index) {
        return lines[index].indexOf('|') !== -1 &&
            index + 1 < lines.length && RE_DIVIDER.test(lines[index + 1]);
    }

    /* 列表：先把出现过的缩进值归一成层级，再按层级重建成树，
       支持「1. 说明：」下再挂「- 子项」这种两空格 / 三空格缩进。 */
    function buildList(items) {
        var indents = [];
        items.forEach(function (item) {
            if (indents.indexOf(item.indent) === -1) indents.push(item.indent);
        });
        indents.sort(function (a, b) { return a - b; });
        items.forEach(function (item) {
            item.depth = indents.indexOf(item.indent);
        });

        var pos = 0;

        function level(depth) {
            var nodes = [];
            while (pos < items.length && items[pos].depth >= depth) {
                if (items[pos].depth > depth) {
                    nodes.push({ text: '', ordered: items[pos].ordered, children: level(items[pos].depth) });
                    continue;
                }
                var item = items[pos];
                pos += 1;
                var children = [];
                if (pos < items.length && items[pos].depth > item.depth) {
                    children = level(items[pos].depth);
                }
                nodes.push({ text: item.text, ordered: item.ordered, children: children });
            }
            return nodes;
        }

        return level(0);
    }

    function emitList(nodes, ctx) {
        var html = '';
        var i = 0;
        while (i < nodes.length) {
            var ordered = nodes[i].ordered;
            html += ordered ? '<ol>' : '<ul>';
            while (i < nodes.length && nodes[i].ordered === ordered) {
                html += '<li>' + inline(nodes[i].text, ctx);
                if (nodes[i].children.length) html += emitList(nodes[i].children, ctx);
                html += '</li>';
                i += 1;
            }
            html += ordered ? '</ol>' : '</ul>';
        }
        return html;
    }

    function render(source, options) {
        var ctx = options || {};
        ctx.image = ctx.image || function (href, alt) {
            return '<img src="' + escapeAttr(href) + '" alt="' + escapeAttr(alt) + '" loading="lazy">';
        };
        ctx.link = ctx.link || function (href, label) {
            return '<a href="' + escapeAttr(href) + '">' + label + '</a>';
        };

        var lines = String(source).replace(/\r\n?/g, '\n').split('\n');
        var used = {};
        var headings = [];
        var out = [];
        var i = 0;

        while (i < lines.length) {
            var line = lines[i];

            if (!line.trim()) {
                i += 1;
                continue;
            }

            var fence = RE_FENCE.exec(line);
            if (fence) {
                var marker = fence[2].charAt(0);
                var close = new RegExp('^\\s*' + (marker === '`' ? '`{3,}' : '~{3,}') + '[ \\t]*$');
                var body = [];
                i += 1;
                while (i < lines.length && !close.test(lines[i])) {
                    body.push(lines[i]);
                    i += 1;
                }
                i += 1;
                out.push('<pre class="code-block"><code>' + escapeHtml(body.join('\n')) + '</code></pre>');
                continue;
            }

            var heading = RE_HEADING.exec(line);
            if (heading) {
                var depth = heading[1].length;
                var text = heading[2];
                var id = slugify(text, used);
                headings.push({ id: id, text: text, level: depth });
                out.push('<h' + depth + ' id="' + id + '">' + inline(text, ctx) + '</h' + depth + '>');
                i += 1;
                continue;
            }

            if (RE_HR.test(line)) {
                out.push('<hr>');
                i += 1;
                continue;
            }

            if (RE_QUOTE.test(line)) {
                var quoted = [];
                while (i < lines.length && RE_QUOTE.test(lines[i])) {
                    quoted.push(lines[i].replace(RE_QUOTE, ''));
                    i += 1;
                }
                out.push('<blockquote>' + inline(quoted.join(' '), ctx) + '</blockquote>');
                continue;
            }

            if (isTableStart(lines, i)) {
                var head = splitRow(line);
                i += 2;
                var rows = [];
                while (i < lines.length && lines[i].indexOf('|') !== -1 && lines[i].trim()) {
                    rows.push(splitRow(lines[i]));
                    i += 1;
                }
                var table = '<div class="doc-table-wrap"><table class="doc-table"><thead><tr>';
                for (var c = 0; c < head.length; c++) {
                    table += '<th>' + inline(head[c], ctx) + '</th>';
                }
                table += '</tr></thead><tbody>';
                for (var r = 0; r < rows.length; r++) {
                    table += '<tr>';
                    for (var k = 0; k < head.length; k++) {
                        table += '<td>' + inline(rows[r][k] === undefined ? '' : rows[r][k], ctx) + '</td>';
                    }
                    table += '</tr>';
                }
                out.push(table + '</tbody></table></div>');
                continue;
            }

            var item = RE_ITEM.exec(line);
            if (item) {
                var items = [];
                while (i < lines.length) {
                    var parsed = RE_ITEM.exec(lines[i]);
                    if (!parsed) break;
                    items.push({
                        indent: parsed[1].replace(/\t/g, '    ').length,
                        ordered: parsed[3] !== undefined,
                        text: parsed[4]
                    });
                    i += 1;
                }
                out.push(emitList(buildList(items), ctx));
                continue;
            }

            var para = [];
            while (
                i < lines.length &&
                lines[i].trim() &&
                !isTableStart(lines, i) &&
                !RE_FENCE.test(lines[i]) &&
                !RE_HEADING.test(lines[i]) &&
                !RE_HR.test(lines[i]) &&
                !RE_QUOTE.test(lines[i]) &&
                !RE_ITEM.test(lines[i])
            ) {
                para.push(lines[i].trim());
                i += 1;
            }
            var joined = para.join('\n');
            var onlyImage = /^!\[([^\]]*)\]\(\s*([^)\s]+)[^)]*\)$/.exec(joined);
            if (onlyImage) {
                out.push('<figure class="doc-figure">' + ctx.image(onlyImage[2], onlyImage[1]) +
                    (onlyImage[1] ? '<figcaption>' + escapeHtml(onlyImage[1]) + '</figcaption>' : '') +
                    '</figure>');
            } else {
                out.push('<p>' + inline(joined, ctx) + '</p>');
            }
        }

        return { html: out.join('\n'), headings: headings };
    }

    global.FiMarkdown = { render: render, escapeHtml: escapeHtml };
})(window);
