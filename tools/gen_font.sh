#!/bin/zsh
# 重新生成楷体字库（加了新汉字后运行）：只保留游戏用到的字
cd "$(dirname "$0")/.."
cat content/hanzi.js > private/font/chars.txt
sed '/^window.IDIOM_MORE/,$d' content/idioms.js >> private/font/chars.txt
echo '□？！，。、·（）《》唐宋 āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüabcdefghijklmnopqrstuvwxyz0123456789' >> private/font/chars.txt
.venv/bin/pyftsubset private/font/LXGWWenKai-Regular.ttf --text-file=private/font/chars.txt --flavor=woff2 --output-file=fonts/kai.woff2 --layout-features='*'
ls -la fonts/kai.woff2
