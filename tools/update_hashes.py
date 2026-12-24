"""index.html을 고친 뒤, GitHub에 올리기 전에 한 번 실행하세요.

    python3 tools/update_hashes.py

하는 일
0. 화면에 보이는 버전(BUILD)을 지금 한국 시각으로 바꿈
1. index.html 보안 설정(CSP)의 script/style 해시를 지금 코드에 맞게 다시 계산
   (안 하면 브라우저가 코드를 막아서 하얀 화면이 됨)
2. sw.js의 VERSION을 index.html 내용으로 바꿔서, 설치한 기기도 새 버전을 받게 함
"""
import base64
import hashlib
import pathlib
import re
from datetime import datetime, timedelta, timezone

root = pathlib.Path(__file__).resolve().parent.parent
html_path, sw_path = root / "index.html", root / "sw.js"
html = html_path.read_text(encoding="utf-8")

# 화면에 보이는 버전 = 지금 한국 시각
build = datetime.now(timezone(timedelta(hours=9))).strftime("%y.%m.%d.%H.%M")
html, n0 = re.subn(r"const BUILD = '[\d.]+';", f"const BUILD = '{build}';", html, count=1)
assert n0 == 1, "index.html에서 BUILD 줄을 찾지 못했어요"


def sha(text):
    return base64.b64encode(hashlib.sha256(text.encode("utf-8")).digest()).decode()


script = re.search(r"<script>(.*?)</script>", html, re.S)
style = re.search(r"<style>(.*?)</style>", html, re.S)
assert script and style, "index.html에서 <script>나 <style>을 찾지 못했어요"
assert html.count("<script>") == 1 and html.count("<style>") == 1, "인라인 <script>/<style>이 하나씩이어야 해요"

html, n1 = re.subn(r"script-src 'sha256-[^']+'", f"script-src 'sha256-{sha(script.group(1))}'", html, count=1)
html, n2 = re.subn(r"style-src 'sha256-[^']+'", f"style-src 'sha256-{sha(style.group(1))}'", html, count=1)
assert n1 == 1 and n2 == 1, "CSP 메타 태그의 sha256 자리를 찾지 못했어요"
html_path.write_text(html, encoding="utf-8")

version = hashlib.sha256(html.encode("utf-8")).hexdigest()[:12]
sw, n3 = re.subn(r"const VERSION = '[0-9a-f]*';", f"const VERSION = '{version}';", sw_path.read_text(encoding="utf-8"), count=1)
assert n3 == 1, "sw.js에서 VERSION 줄을 찾지 못했어요"
sw_path.write_text(sw, encoding="utf-8")
print("버전 v" + build + " · CSP 해시와 sw.js를 바꿨어요:", version)
