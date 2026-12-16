#!/usr/bin/env python3
"""SDD 봇의 Slack API 호출. 토큰은 다루지 않는다.
클라우드 환경의 네트워크 시크릿이 slack.com 요청에 Authorization 헤더를 붙인다.

사용:
  slack.py check
  slack.py send <채널> <스레드 ts 또는 -> <본문 파일>      -> 보낸 메시지의 ts 출력
  slack.py replies <채널> <스레드 ts> [<이 ts보다 뒤>]     -> 답 JSON 출력
  slack.py upload <채널> <스레드 ts> <파일> <제목> [<댓글 파일>] -> 파일을 스레드에 올린다
  slack.py cleanup <채널> [<남길 스레드 ts>]             -> 봇이 보낸 글(스레드 댓글 포함)을 지운다
  slack.py wait <채널> <스레드 ts> <이 ts보다 뒤> <초> <허용 사용자,쉼표> [<멈출 분>]
        -> 허용 사용자의 새 글이 올 때까지 기다린다(최대 540초). 오면 바로 eyes 반응을 달고 JSON으로 출력한다.
           <멈출 분>(UTC 분, 예약 실행 2분 전)이 되면 {"stop": true}로 돌아온다.
  slack.py react <채널> <글 ts> <이모지 이름> [remove]   -> 글에 반응을 달거나 뗀다. 실패해도 멈추지 않는다
"""
import os
import json, subprocess, sys, tempfile, time

API = "https://slack.com/api/"

def call(method, params=None, body=None, soft=False):
    cmd = ["curl", "-sS", "-m", "30", "--retry", "2"]
    if body is not None:
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
            json.dump(body, f, ensure_ascii=False)
        cmd += ["-X", "POST", "-H", "Content-Type: application/json; charset=utf-8", "--data-binary", "@" + f.name, API + method]
    else:
        q = "&".join(f"{k}={v}" for k, v in (params or {}).items())
        cmd += [API + method + ("?" + q if q else "")]
    out = subprocess.run(cmd, capture_output=True, text=True)
    try:
        res = json.loads(out.stdout)
    except Exception:
        if soft:
            return {"ok": False, "error": "no_response"}
        sys.exit(f"slack {method}: 응답을 읽지 못함: {out.stderr.strip()[:300]}")
    if not res.get("ok"):
        if soft:
            return res
        sys.exit(f"slack {method}: {res.get('error')}")
    return res

def chunks(text, limit=3500):
    parts, cur = [], ""
    for para in text.split("\n\n"):
        add = (("\n\n" if cur else "") + para)
        if len(cur) + len(add) > limit and cur:
            parts.append(cur); cur = para
        else:
            cur += add
    if cur:
        parts.append(cur)
    return parts

def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] == "check":
        r = call("auth.test"); print(f"ok bot={r.get('user')} team={r.get('team')}")
    elif a[0] == "send":
        ch, thread, path = a[1], a[2], a[3]
        text = open(path, encoding="utf-8").read().strip()
        first_ts = None
        for i, part in enumerate(chunks(text)):
            body = {"channel": ch, "text": part, "unfurl_links": False, "unfurl_media": False}
            t = thread if thread != "-" else first_ts
            if t:
                body["thread_ts"] = t
            r = call("chat.postMessage", body=body)
            first_ts = first_ts or r["ts"]
            time.sleep(1.2)
        print(first_ts)
    elif a[0] == "replies":
        ch, ts = a[1], a[2]
        after = float(a[3]) if len(a) > 3 and a[3] not in ("없음", "-") else 0.0
        msgs, cursor = [], ""
        while True:
            p = {"channel": ch, "ts": ts, "limit": "200"}
            if cursor:
                p["cursor"] = cursor
            r = call("conversations.replies", params=p)
            msgs += r.get("messages", [])
            cursor = (r.get("response_metadata") or {}).get("next_cursor", "")
            if not cursor:
                break
        me = call("auth.test").get("user_id")
        mine = lambda m: [x["name"] for x in m.get("reactions", []) if me in x.get("users", [])]
        out = [{"ts": m["ts"], "user": m.get("user"), "bot": bool(m.get("bot_id")), "mine": mine(m), "text": m.get("text", "")}
               for m in msgs if m["ts"] != ts and float(m["ts"]) > after]
        print(json.dumps(out, ensure_ascii=False, indent=1))
    elif a[0] == "upload":
        ch, thread, path, title = a[1], a[2], a[3], a[4]
        comment = open(a[5], encoding="utf-8").read().strip() if len(a) > 5 else ""
        name = os.path.basename(path)
        r = call("files.getUploadURLExternal", params={"filename": name, "length": str(os.path.getsize(path))})
        up = subprocess.run(["curl", "-sS", "-m", "120", "-F", "filename=@" + path, r["upload_url"]], capture_output=True, text=True)
        if up.returncode != 0:
            sys.exit("slack upload: 파일 전송 실패: " + up.stderr.strip()[:300])
        body = {"files": [{"id": r["file_id"], "title": title}], "channel_id": ch, "thread_ts": thread}
        if comment:
            body["initial_comment"] = comment[:3800]
        call("files.completeUploadExternal", body=body)
        print("ok " + r["file_id"])
    elif a[0] == "cleanup":
        ch = a[1]; keep = a[2] if len(a) > 2 else ""
        tops, cursor = [], ""
        while True:
            p = {"channel": ch, "limit": "200"}
            if cursor: p["cursor"] = cursor
            r = call("conversations.history", params=p)
            tops += r.get("messages", [])
            cursor = (r.get("response_metadata") or {}).get("next_cursor", "")
            if not cursor: break
        n = 0
        for m in tops:
            if m["ts"] == keep:
                continue
            ids = [m["ts"]] if m.get("bot_id") else []
            if m.get("reply_count"):
                rr = call("conversations.replies", params={"channel": ch, "ts": m["ts"], "limit": "200"})
                ids = [x["ts"] for x in rr.get("messages", []) if x.get("bot_id") and x["ts"] != m["ts"]] + ids
            for t in ids:
                call("chat.delete", body={"channel": ch, "ts": t}); n += 1; time.sleep(1.2)
        print(f"ok deleted={n}")
    elif a[0] == "wait":
        ch, ts, after_s = a[1], a[2], a[3]
        after = float(after_s) if after_s not in ("없음", "-") else 0.0
        limit = max(1, min(int(a[4]), 540))
        allowed = set(x for x in a[5].split(",") if x)
        stop_min = int(a[6]) if len(a) > 6 else -1
        stop = False
        if stop_min >= 0:
            g = time.gmtime()
            if g.tm_min in (stop_min, (stop_min + 1) % 60):
                print(json.dumps({"messages": [], "stop": True})); return
            left = ((stop_min - g.tm_min) % 60) * 60 - g.tm_sec
            if left <= limit:
                limit, stop = left, True
        end = time.time() + limit

        def fresh():
            p = {"channel": ch, "ts": ts, "limit": "200"}
            if after:
                p["oldest"] = after_s
            r = call("conversations.replies", params=p, soft=True)
            if not r.get("ok"):
                return None
            return [m for m in r.get("messages", [])
                    if m["ts"] != ts and float(m["ts"]) > after and not m.get("bot_id") and m.get("user") in allowed]

        while True:
            got = fresh()
            if got:
                time.sleep(4)  # 이어서 쓰는 글을 함께 받는다
                got = fresh() or got
                for m in got:
                    call("reactions.add", body={"channel": ch, "timestamp": m["ts"], "name": "eyes"}, soft=True)
                out = [{"ts": m["ts"], "user": m.get("user"), "text": m.get("text", "")} for m in got]
                print(json.dumps({"messages": out, "stop": False}, ensure_ascii=False, indent=1)); return
            if time.time() + 8 >= end:
                time.sleep(max(0, end - time.time()))
                print(json.dumps({"messages": [], "stop": stop})); return
            time.sleep(8 if got is not None else 20)
    elif a[0] == "react":
        ch, ts, name = a[1], a[2], a[3]
        method = "reactions.remove" if len(a) > 4 and a[4] == "remove" else "reactions.add"
        r = call(method, body={"channel": ch, "timestamp": ts, "name": name}, soft=True)
        err = r.get("error")
        if r.get("ok") or err in ("already_reacted", "no_reaction"):
            print("ok")
        else:
            print(f"경고: {method} 실패: {err}")  # 반응 실패로 실행을 멈추지 않는다
    else:
        sys.exit(__doc__)

if __name__ == "__main__":
    main()
