#!/usr/bin/env python3
"""SDD 질문지 HTML을 만든다.

사용: questionnaire.py <레포 폴더> <출력 html> [브랜치 접두사, 기본 origin/sdd/]
읽는 것: main 작업 트리의 specs/_index.md, specs/_decisions.json, specs/_decisions-answers.md,
         각 스펙 브랜치의 specs/<ID>/spec.md, specs/<ID>/build-state.md, specs/<ID>/slack-state.md
"""
import html, json, re, subprocess, sys, datetime

def sh(repo, *args):
    r = subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ""

def cells(line):
    s = line.strip()
    if s.startswith("|"): s = s[1:]
    if s.endswith("|"): s = s[:-1]
    out, cur, esc = [], "", False
    for ch in s:
        if esc: cur += ch; esc = False
        elif ch == "\\": cur += ch; esc = True
        elif ch == "|": out.append(cur.strip()); cur = ""
        else: cur += ch
    out.append(cur.strip())
    return out

def inline(t):
    t = html.escape(t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", t)
    return t

def field(text, key):
    m = re.search(r"^- " + re.escape(key) + r":\s*(.+)$", text, re.M)
    return m.group(1).strip() if m else ""

def main():
    repo, out = sys.argv[1], sys.argv[2]
    prefix = sys.argv[3] if len(sys.argv) > 3 else "origin/sdd/"
    idx = open(f"{repo}/specs/_index.md", encoding="utf-8").read()
    specs = []
    for l in idx.splitlines():
        m = re.match(r"^\| ([A-Z]+-\d{3}) \| (.+?) \| (.+?) \|", l)
        if m: specs.append((m.group(1), m.group(2), m.group(3)))
    dec = json.load(open(f"{repo}/specs/_decisions.json", encoding="utf-8"))
    ans = {}
    try:
        for l in open(f"{repo}/specs/_decisions-answers.md", encoding="utf-8"):
            c = cells(l)
            if len(c) >= 5 and re.match(r"D\d+$", c[0]): ans[c[0]] = {"a": c[1], "who": c[2]}
    except FileNotFoundError:
        pass
    link = {}  # (spec,q) -> [(D, scope)]
    for g in dec["groups"]:
        for it in g["items"]:
            link.setdefault((it["spec"], it["q"]), []).append((g["id"], it["scope"]))
    docans = {(d["spec"], d["q"]): d["rest"] for d in dec.get("doc_answered", [])}

    data, tot = [], {"open": 0, "ans": 0, "dec": 0}
    for sid, title, deps in specs:
        sp = sh(repo, "show", f"{prefix}{sid}:specs/{sid}/spec.md")
        bs = sh(repo, "show", f"{prefix}{sid}:specs/{sid}/build-state.md")
        ss = sh(repo, "show", f"{prefix}{sid}:specs/{sid}/slack-state.md")
        status = field(sp, "상태") or "?"
        stage = field(bs, "현재 단계") or "스펙"
        wait = field(ss, "대기") or "없음"
        qs = []
        for l in sp.splitlines():
            if re.match(r"^\| *Q\d+ *\|", l):
                c = cells(l)
                q, a = c[0], (c[-1] if len(c) >= 3 else "")
                text = " | ".join(c[1:-1]) if len(c) >= 3 else c[1]
                if a: st = "ans"
                elif link.get((sid, q)) and all(s == "전체" for _, s in link[(sid, q)]): st = "dec"
                else: st = "open"
                tot[st] += 1
                qs.append({"q": q, "text": text, "a": a, "st": st, "links": link.get((sid, q), []), "doc": docans.get((sid, q))})
        data.append({"id": sid, "title": title, "deps": deps, "status": status, "stage": stage, "wait": wait, "qs": qs})

    now = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)
    dec_open = sum(1 for g in dec["groups"] if ans.get(g["id"], {}).get("a", "") in ("", "보류"))
    approved = sum(1 for d in data if d["status"].startswith("승인"))
    H = []
    w = H.append
    w(f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SDD 1단계 질문지</title><style>
:root{{--ink:#1b1f24;--sub:#57606a;--line:#d8dee4;--soft:#f6f8fa;--acc:#0b57d0;--ok:#1a7f37;--warn:#9a6700}}
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:var(--ink);font:15px/1.65 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif}}
.w{{max-width:1000px;margin:0 auto;padding:20px 18px 80px}}h1{{font-size:24px;margin:6px 0}}h2{{font-size:19px;margin:30px 0 10px;scroll-margin-top:60px}}
nav{{position:sticky;top:0;background:#fff;border-bottom:1px solid var(--line);z-index:3}}nav .in{{max-width:1000px;margin:0 auto;padding:8px 18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap}}
nav a{{color:var(--sub);text-decoration:none;font-weight:600;font-size:14px}}nav input{{margin-left:auto;border:1px solid var(--line);border-radius:6px;padding:6px 10px;font:inherit;font-size:14px;min-width:200px}}
.sub{{color:var(--sub)}}code{{background:var(--soft);padding:1px 5px;border-radius:4px;font-size:13px}}
.cards{{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:14px 0}}.card{{border:1px solid var(--line);border-radius:8px;padding:10px 12px}}.card b{{display:block;font-size:22px}}.card span{{color:var(--sub);font-size:13px}}
.box{{border:1px solid var(--line);border-left:4px solid var(--acc);background:var(--soft);border-radius:6px;padding:10px 14px}}.box p{{margin:4px 0}}
details{{border:1px solid var(--line);border-radius:8px;margin:8px 0;background:#fff}}summary{{cursor:pointer;padding:10px 14px;display:flex;gap:10px;align-items:center;list-style:none;flex-wrap:wrap}}summary::-webkit-details-marker{{display:none}}
details[open]>summary{{border-bottom:1px solid var(--line);background:var(--soft)}}.b{{padding:8px 14px 12px}}summary .t{{font-weight:600;flex:1;min-width:180px}}
.tag{{font-size:12px;border:1px solid var(--line);border-radius:999px;padding:1px 9px;white-space:nowrap;color:var(--sub)}}.tag.open{{color:var(--warn);border-color:var(--warn)}}.tag.done{{color:var(--ok);border-color:var(--ok)}}
.q{{border-top:1px solid var(--line);padding:10px 0}}.q:first-child{{border-top:0}}.qh{{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px}}.qid{{font-weight:700}}
.ans{{background:#eef8f0;border-radius:6px;padding:6px 10px;margin-top:6px;font-size:14px}}.note{{background:#fff8e6;border-radius:6px;padding:6px 10px;margin-top:6px;font-size:14px}}
ul{{margin:6px 0;padding-left:20px}}button{{font:inherit;font-size:12px;border:1px solid var(--line);background:#fff;border-radius:6px;padding:2px 8px;cursor:pointer}}
.hide{{display:none}}@media (prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
</style></head><body>
<nav><div class="in"><a href="#how">답하는 법</a><a href="#dec">공통 결정</a><a href="#spec">스펙별 질문</a><input id="f" type="search" placeholder="검색: 스펙 ID, 질문 내용"></div></nav>
<div class="w"><h1>SDD 1단계 질문지</h1><p class="sub">{now:%Y-%m-%d %H:%M} (KST) 기준. 답은 Slack 스레드에 적습니다.</p>
<div class="cards"><div class="card"><b>{dec_open}/{len(dec['groups'])}</b><span>답이 남은 공통 결정</span></div><div class="card"><b>{tot['open']}</b><span>직접 답할 스펙 질문</span></div><div class="card"><b>{tot['dec']}</b><span>공통 결정을 기다리는 질문</span></div><div class="card"><b>{tot['ans']}</b><span>답이 들어간 질문</span></div><div class="card"><b>{approved}/{len(data)}</b><span>승인된 스펙</span></div></div>
<h2 id="how">답하는 법</h2><div class="box">
<p>Slack 스레드에 한 줄에 하나씩 적습니다. 여러 줄을 한 글에 적어도 됩니다.</p>
<ul><li><code>D4: (다)</code> 공통 결정. 걸린 스펙 질문 모두에 같은 답이 들어갑니다.</li>
<li><code>FND-001 Q3: 답</code> 스펙 질문. <code>현재 구현대로</code>, <code>보류</code>, <code>문서대로</code>도 됩니다.</li>
<li><code>FND-001 승인</code> 그 스펙의 답이 다 들어갔으면 승인합니다. 승인된 스펙부터 개발합니다.</li></ul>
<p>같은 번호로 다시 적으면 답이 바뀝니다. 각 질문 옆의 <b>복사</b> 버튼은 답 형식의 앞부분을 복사합니다.</p></div>
<h2 id="dec">공통 결정 ({len(dec['groups'])}개)</h2><p class="sub">한 번 답하면 여러 스펙의 질문이 함께 닫힙니다. 걸린 질문이 많은 순서입니다.</p>""")
    qtext = {(d["id"], q["q"]): q["text"] for d in data for q in d["qs"]}
    for g in dec["groups"]:
        a = ans.get(g["id"], {}).get("a", "")
        tag = '<span class="tag done">답함</span>' if a and a != "보류" else ('<span class="tag">보류</span>' if a == "보류" else '<span class="tag open">답 필요</span>')
        specs_n = len({i["spec"] for i in g["items"]})
        w(f'<details class="it" data-s="{html.escape(g["id"] + " " + g["name"] + " " + " ".join(i["spec"] for i in g["items"]))}"><summary><span class="qid">{g["id"]}</span><span class="t">{inline(g["name"])}</span>{tag}<span class="tag">질문 {len(g["items"])}개 · 스펙 {specs_n}개</span><button type="button" data-c="{g["id"]}: ">복사</button></summary><div class="b">')
        w(f'<p><b>정해야 할 것</b> {inline(g["decide"])}</p><p><b>선택지</b></p><ul>' + "".join(f"<li>{inline(o)}</li>" for o in g["options"]) + "</ul>")
        if a: w(f'<div class="ans">현재 답: {inline(a)}</div>')
        w("<p><b>걸린 질문</b></p><ul>")
        for i in g["items"]:
            t = qtext.get((i["spec"], i["q"]), "")
            sc = "" if i["scope"] == "전체" else f' <span class="sub">(일부: {inline(i["scope"])})</span>'
            w(f'<li><b>{i["spec"]} {i["q"]}</b>{sc} — {inline(t[:160] + ("…" if len(t) > 160 else ""))}</li>')
        w("</ul></div></details>")
    w('<h2 id="spec">스펙별 질문 (31건)</h2><p class="sub">답이 필요한 질문만 펼쳐 보입니다. 공통 결정으로 닫힐 질문과 답이 들어간 질문은 접혀 있습니다.</p>')
    for d in data:
        op = [q for q in d["qs"] if q["st"] == "open"]
        tag = f'<span class="tag open">직접 답 {len(op)}개</span>' if op else '<span class="tag done">직접 답할 것 없음</span>'
        st = f'<span class="tag">{html.escape(d["status"])}</span><span class="tag">단계: {html.escape(d["stage"])}</span>'
        w(f'<details class="it" data-s="{html.escape(d["id"] + " " + d["title"])}" {"open" if op else ""}><summary><span class="qid">{d["id"]}</span><span class="t">{inline(d["title"])}</span>{tag}{st}<button type="button" data-c="{d["id"]} 승인">승인 복사</button></summary><div class="b">')
        w(f'<p class="sub">선행 스펙: {inline(d["deps"])}</p>')
        groups = [("직접 답할 질문", [q for q in d["qs"] if q["st"] == "open"]), ("공통 결정을 기다리는 질문", [q for q in d["qs"] if q["st"] == "dec"]), ("답이 들어간 질문", [q for q in d["qs"] if q["st"] == "ans"])]
        for name, qs in groups:
            if not qs: continue
            inner = []
            for q in qs:
                links = ", ".join(D + ("" if s == "전체" else "(일부)") for D, s in q["links"])
                lk = f'<span class="tag">공통 결정 {links}</span>' if links else ""
                inner.append(f'<div class="q it" data-s="{d["id"]} {q["q"]} {html.escape(q["text"])}"><div class="qh"><span class="qid">{q["q"]}</span>{lk}<button type="button" data-c="{d["id"]} {q["q"]}: ">복사</button></div><div>{inline(q["text"])}</div>')
                if q["doc"] and not q["a"]: inner.append(f'<div class="note">공통 문서로 정해짐: {inline(q["doc"])} — 맞으면 <code>{d["id"]} {q["q"]}: 문서대로</code></div>')
                if q["a"]: inner.append(f'<div class="ans">답: {inline(q["a"])}</div>')
                inner.append("</div>")
            if name == "직접 답할 질문":
                w(f"<h3>{name} ({len(qs)})</h3>" + "".join(inner))
            else:
                w(f'<details><summary><span class="t">{name} ({len(qs)})</span></summary><div class="b">' + "".join(inner) + "</div></details>")
        w("</div></details>")
    w("""</div><script>
document.addEventListener('click',function(e){var b=e.target.closest('button[data-c]');if(!b)return;e.preventDefault();var t=b.getAttribute('data-c');
function done(){var o=b.textContent;b.textContent='복사됨';setTimeout(function(){b.textContent=o},1200)}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){prompt('복사하세요',t)})}else{prompt('복사하세요',t)}});
document.getElementById('f').addEventListener('input',function(){var v=this.value.trim().toLowerCase();document.querySelectorAll('details.it').forEach(function(d){
var hit=!v||d.getAttribute('data-s').toLowerCase().indexOf(v)>=0||d.textContent.toLowerCase().indexOf(v)>=0;d.classList.toggle('hide',!hit);if(v&&hit)d.open=true;});});
</script></body></html>""")
    open(out, "w", encoding="utf-8").write("\n".join(H))
    print(f"ok decisions_open={dec_open} open={tot['open']} wait_dec={tot['dec']} answered={tot['ans']} approved={approved}")

if __name__ == "__main__":
    main()
