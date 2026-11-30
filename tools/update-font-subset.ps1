<#
.SYNOPSIS
    重新生成落地页自托管字体的用字子集。

.DESCRIPTION
    落地页的中文衬线标题用的是按站点页面实际用字裁剪的 Noto Serif SC 子集
    （见 site/assets/css/style.css 顶部的 @font-face 与授权注释）。
    改动页面中文文案后必须重新生成，否则新增的字会回退到系统宋体族，
    标题出现「一部分衬线、一部分黑体」的混排。

    脚本做三件事：
      1. 从 site/ 下的全部 HTML 页面（index.html、releases.html、guide.html 等）与
         site/docs/ 里 Markdown 的标题行提取需要子集化的码点；新增站点页面无需改脚本，
         但指南页正文由前端渲染 site/docs/ 的 Markdown，其 h1-h4 同样走衬线显示体，
         所以标题用字必须一并计入；
      2. 走 Google Fonts 的 text= 子集接口下载对应字重的 woff2；
      3. 用响应里的 unicode-range 反查覆盖率，缺字就列出码点。

    只依赖 PowerShell 5.1 与网络：不需要 Python、fonttools 或 npm 工具链。
    产物固定写到 site/assets/fonts/，文件名保持不变，style.css 无需改动。

.PARAMETER Scope
    All（默认）：页面全部可见文本的用字，子集偏大但最安全。
    Headings：只取 HTML 的 h1-h4、dt、品牌名与 Markdown 标题的用字，体积更小；
              若以后给正文或引用也套显示字体，就会缺字。

.PARAMETER Weights
    要生成的中文衬线字重，默认 700。style.css 目前只声明 700，
    只有真的引入非 700 的显示文本时才需要加 400。

.PARAMETER Latin
    顺带刷新拉丁子集（Fraunces、JetBrains Mono）。
    这两个是完整拉丁子集，不随中文文案变化，一般不需要跑。

.PARAMETER CheckOnly
    只校验页面用字是否被覆盖，不下载、不写文件，适合发版前检查。

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File tools\update-font-subset.ps1

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File tools\update-font-subset.ps1 -CheckOnly

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File tools\update-font-subset.ps1 -Scope Headings -Latin
#>
[CmdletBinding()]
param(
    [ValidateSet('All', 'Headings')]
    [string]$Scope = 'All',

    [int[]]$Weights = @(700),

    [switch]$Latin,

    [switch]$CheckOnly,

    [int]$TimeoutSec = 120
)

$ErrorActionPreference = 'Stop'

# 用桌面 Chrome 的 UA，Google Fonts 才会返回 woff2 而不是 ttf
$UserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
             '(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SiteDir = Join-Path $RepoRoot 'site'
$HtmlFiles = @(Get-ChildItem -LiteralPath $SiteDir -Filter '*.html' -File | Sort-Object Name)
$FontDir = Join-Path $RepoRoot 'site\assets\fonts'
$DocsRoot = Join-Path $SiteDir 'docs'

function Write-Step([string]$Message) { Write-Host "==> $Message" }

function Get-PageText {
    param([string]$Path, [string]$Scope)

    # 必须显式按 UTF-8 读：PowerShell 5 的 Get-Content 默认按本地代码页解码，会把中文读乱
    $raw = [System.IO.File]::ReadAllText($Path, [System.Text.Encoding]::UTF8)

    if ($Scope -eq 'Headings') {
        $keep = [regex]::Matches($raw, '<(h[1-4]|dt)\b[^>]*>(.*?)</\1>', 'Singleline')
        $parts = @($keep | ForEach-Object { $_.Groups[2].Value })
        $brand = [regex]::Matches($raw, 'class="brand-text"[^>]*>(.*?)</span>', 'Singleline')
        $parts += @($brand | ForEach-Object { $_.Groups[1].Value })
        $text = $parts -join ' '
    }
    else {
        $text = $raw
    }

    # 去掉注释、脚本、样式与标签，只留渲染文本；属性值里的中文（alt/title）不参与排版
    $text = [regex]::Replace($text, '<!--.*?-->', ' ', 'Singleline')
    $text = [regex]::Replace($text, '<(script|style)\b[^>]*>.*?</\1>', ' ', 'Singleline')
    $text = [regex]::Replace($text, '<[^>]+>', ' ')

    # 还原常见实体，避免漏掉箭头和破折号
    $entities = @{
        '&amp;'    = '&'
        '&lt;'     = '<'
        '&gt;'     = '>'
        '&quot;'   = '"'
        '&#39;'    = "'"
        '&nbsp;'   = [string][char]0xA0
        '&middot;' = [string][char]0xB7
        '&mdash;'  = [string][char]0x2014
        '&ndash;'  = [string][char]0x2013
        '&rarr;'   = [string][char]0x2192
        '&larr;'   = [string][char]0x2190
    }
    foreach ($key in $entities.Keys) { $text = $text.Replace($key, $entities[$key]) }

    return $text
}

function Get-MdHeadingText {
    param([string]$Root)

    # site/guide.html 用 FiMarkdown 把 site/docs/ 的 Markdown 渲染成 h1-h4，
    # 这些标题走 --font-display（衬线），所以标题用字必须一并进子集。
    # 围栏代码块里的 # 注释是等宽字体，跳过以免白白放大子集。
    if (-not (Test-Path $Root)) { return '' }
    $parts = @()
    Get-ChildItem -Path $Root -Recurse -Filter *.md | ForEach-Object {
        $inFence = $false
        foreach ($line in [System.IO.File]::ReadAllLines($_.FullName, [System.Text.Encoding]::UTF8)) {
            if ($line -match '^\s*(```|~~~)') { $inFence = -not $inFence; continue }
            if ($inFence) { continue }
            if ($line -match '^#{1,6}[ \t]+(.+)$') { $parts += $Matches[1] }
        }
    }
    return $parts -join ' '
}

function Get-SubsetCodepoints {
    param([string]$Text)

    # 需要进中文衬线子集的码点。拉丁与 ASCII 交给 Fraunces / JetBrains Mono / 系统无衬线
    $ranges = @(
        @(0x2000, 0x206F), # 通用标点：– — 「」 等
        @(0x2190, 0x21BB), # 箭头：→ ←
        @(0x2500, 0x257F), # 制表符
        @(0x3000, 0x303F), # CJK 符号和标点：、。「」
        @(0x4E00, 0x9FFF), # CJK 统一表意文字
        @(0xFF00, 0xFFEF)  # 全角形式
    )

    $set = New-Object 'System.Collections.Generic.SortedSet[int]'
    foreach ($ch in $Text.ToCharArray()) {
        $code = [int]$ch
        foreach ($r in $ranges) {
            if ($code -ge $r[0] -and $code -le $r[1]) {
                [void]$set.Add($code)
                break
            }
        }
    }
    return $set
}

function Expand-UnicodeRange {
    param([string]$Value)

    $set = New-Object 'System.Collections.Generic.HashSet[int]'
    foreach ($part in ($Value -split ',')) {
        $m = [regex]::Match($part.Trim(), '^U\+([0-9A-Fa-f]+)(?:-([0-9A-Fa-f]+))?$')
        if (-not $m.Success) { continue }
        $lo = [Convert]::ToInt32($m.Groups[1].Value, 16)
        $hi = if ($m.Groups[2].Success) { [Convert]::ToInt32($m.Groups[2].Value, 16) } else { $lo }
        for ($i = $lo; $i -le $hi; $i++) { [void]$set.Add($i) }
    }
    return $set
}

function Invoke-FontCss {
    param([string]$Url)

    try {
        $resp = Invoke-WebRequest -Uri $Url -UserAgent $UserAgent -UseBasicParsing -TimeoutSec $TimeoutSec
    }
    catch {
        throw ("请求字体接口失败：{0}`nURL 总长 {1} 字符。若因 URL 过长被拒，改用 -Scope Headings 缩小范围。" -f `
                $_.Exception.Message, $Url.Length)
    }
    if ($resp.StatusCode -ne 200) { throw "字体接口返回 $($resp.StatusCode)：$Url" }
    return $resp.Content
}

function Save-RemoteFile {
    param([string]$Url, [string]$Destination)

    # 用 -OutFile 落盘，避免 Invoke-WebRequest 对 font/woff2 这类非文本类型做字符串解码
    $tmp = "$Destination.tmp"
    if (Test-Path $tmp) { Remove-Item $tmp -Force }
    Invoke-WebRequest -Uri $Url -UserAgent $UserAgent -UseBasicParsing -TimeoutSec $TimeoutSec -OutFile $tmp

    $len = (Get-Item $tmp).Length
    if ($len -lt 1024) { Remove-Item $tmp -Force; throw "下载内容只有 $len 字节，判定为失败，不写入。" }

    $head = [System.IO.File]::ReadAllBytes($tmp)[0..3]
    $magic = -join ($head | ForEach-Object { [char]$_ })
    if ($magic -ne 'wOF2') {
        Remove-Item $tmp -Force
        throw "下载内容魔数为 '$magic'，不是 woff2，不写入。"
    }

    $oldLen = if (Test-Path $Destination) { (Get-Item $Destination).Length } else { 0 }
    Move-Item -Force $tmp $Destination
    return @{ Bytes = $len; Old = $oldLen }
}

function Update-SubsetFont {
    param(
        [int]$Weight,
        [string]$TextParam,
        $Required
    )

    $url = 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@' +
           $Weight + '&text=' + $TextParam + '&display=swap'

    Write-Step "生成 Noto Serif SC $Weight 子集（需覆盖 $($Required.Count) 个码点）"
    $css = Invoke-FontCss -Url $url

    $src = [regex]::Match($css, 'url\((https://[^)]+)\)').Groups[1].Value
    if (-not $src) { throw "响应里没有 woff2 地址：`n$css" }

    $rangeMatch = [regex]::Match($css, 'unicode-range:\s*([^;]+);')
    if (-not $rangeMatch.Success) { throw '响应里没有 unicode-range，无法校验覆盖率。' }
    $provided = Expand-UnicodeRange -Value $rangeMatch.Groups[1].Value

    $missing = @($Required | Where-Object { -not $provided.Contains($_) })
    if ($missing.Count -gt 0) {
        $chars = ($missing | ForEach-Object { [char]$_ }) -join ''
        $hex = ($missing | Select-Object -First 20 | ForEach-Object { 'U+{0:X4}' -f $_ }) -join ', '
        if ($missing.Count -gt 20) { $hex += " ... 共 $($missing.Count) 个" }
        Write-Host ''
        Write-Host "!! 子集缺字 $($missing.Count) 个：$chars" -ForegroundColor Yellow
        Write-Host "   码点：$hex" -ForegroundColor Yellow
        Write-Host '   多半是字体本身没收录该码点，这些字会回退到系统宋体族。'
        Write-Host '   若影响观感，请改写文案后重跑。'
    }
    else {
        Write-Host "   覆盖率校验通过：$($Required.Count)/$($Required.Count) 全部命中。" -ForegroundColor Green
    }

    $fileName = "NotoSerifSC_${Weight}_page-subset.woff2"

    if ($CheckOnly) {
        Write-Step "CheckOnly：不下载 $fileName"
        return
    }

    $result = Save-RemoteFile -Url $src -Destination (Join-Path $FontDir $fileName)
    $delta = if ($result.Old -gt 0) {
        '{0:+0.0;-0.0;0.0} KB' -f (($result.Bytes - $result.Old) / 1KB)
    }
    else { '新增' }
    Write-Step ("site\assets\fonts\{0}  {1} KB（{2}）" -f `
            $fileName, [math]::Round($result.Bytes / 1KB, 1), $delta)
}

function Update-LatinFont {
    Write-Step '刷新拉丁子集（Fraunces、JetBrains Mono）'

    $specs = @(
        @{ Query = 'Fraunces:ital,opsz,wght@0,9..144,400..700'; File = 'Fraunces_400-700_normal.woff2' },
        @{ Query = 'JetBrains+Mono:wght@100..800'; File = 'JetBrainsMono_var.woff2' }
    )

    foreach ($s in $specs) {
        $css = Invoke-FontCss -Url ('https://fonts.googleapis.com/css2?family=' + $s.Query + '&display=swap')

        # 只要拉丁分片，排除 latin-ext 等
        $block = ($css -split '(?=@font-face)') |
            Where-Object { $_ -match 'unicode-range:[^;]*U\+0000-00FF' } |
            Select-Object -First 1
        if (-not $block) { Write-Warning "$($s.File)：没找到拉丁分片，跳过"; continue }

        $src = [regex]::Match($block, 'url\((https://[^)]+)\)').Groups[1].Value
        if (-not $src) { Write-Warning "$($s.File)：分片里没有 woff2 地址，跳过"; continue }

        $result = Save-RemoteFile -Url $src -Destination (Join-Path $FontDir $s.File)
        Write-Host ("   {0}  {1} KB" -f $s.File, [math]::Round($result.Bytes / 1KB, 1))
    }
}

# ---------------- 主流程 ----------------

if ($HtmlFiles.Count -eq 0) { throw "在 $SiteDir 下没找到任何 HTML 页面，请从仓库内运行本脚本。" }
New-Item -ItemType Directory -Force -Path $FontDir | Out-Null

Write-Host "仓库根：$RepoRoot"
Write-Host ("扫描页面：{0}" -f (($HtmlFiles | ForEach-Object { $_.Name }) -join ', '))
Write-Host "指南标题：$DocsRoot"
Write-Host "提取范围：$Scope"

$pageText = ($HtmlFiles | ForEach-Object { Get-PageText -Path $_.FullName -Scope $Scope }) -join ' '
# 指南页的正文标题来自 site/docs/ 的 Markdown，不在 HTML 里，必须单独取
$mdText = Get-MdHeadingText -Root $DocsRoot
$required = Get-SubsetCodepoints -Text ($pageText + ' ' + $mdText)
if ($required.Count -eq 0) { throw '没有提取到任何需要子集化的字符，检查站点页面是否为空。' }

$preview = (($required | Select-Object -First 60 | ForEach-Object { [char]$_ }) -join '')
Write-Host "待覆盖码点：$($required.Count) 个"
Write-Host "前 60 个：$preview"

$textParam = [System.Uri]::EscapeDataString((-join ($required | ForEach-Object { [char]$_ })))
Write-Host "text= 参数：$($textParam.Length) 字符"
if ($textParam.Length -gt 6000) {
    Write-Warning 'URL 参数偏长，部分代理或网关可能拒绝。失败时改用 -Scope Headings。'
}

foreach ($w in $Weights) {
    Update-SubsetFont -Weight $w -TextParam $textParam -Required $required
}

if ($Latin) {
    if ($CheckOnly) { Write-Step 'CheckOnly：跳过拉丁子集' } else { Update-LatinFont }
}

Write-Host ''
if ($CheckOnly) {
    Write-Host '校验完成。出现缺字告警或失败时，去掉 -CheckOnly 重新生成。' -ForegroundColor Cyan
}
else {
    Write-Host '完成。收尾三件事：' -ForegroundColor Cyan
    Write-Host '  1. 改了 -Scope 或字重，就同步 site/assets/css/style.css 的 @font-face。'
    Write-Host '  2. 浏览器硬刷新（Ctrl+Shift+R），确认标题全为衬线、无混排。'
    Write-Host '  3. 子集是站点资产，随 site/ 一起提交，不要放进 release-artifacts/。'
}
