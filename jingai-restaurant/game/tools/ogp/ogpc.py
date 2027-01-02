# 題字を重ねて ogp.png にする（ogp.py のあとに）
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);h=b.new_page(viewport={'width':1200,'height':630});h.goto('file:///home/claude/tools/ogp.html');h.wait_for_timeout(700);h.screenshot(path='/tmp/ogp.png')
