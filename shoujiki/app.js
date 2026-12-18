// 8秒正直診断（React）。作りは ../serifu/app.js と同じ
// ビルド不要。JSXの代わりに h(タグ, 属性, 中身...) で書いている。React本体は ../vendor/react.js。
// 元は Claude Duet 側の試作（1つのHTML）。質問・肩書き・判定・カードの絵は試作のまま（2026-12-19）。
// 8問の2択に直感で答える（1問8秒、時間切れも結果に入る）→ 肩書きとゆるさ度 → 自己紹介カード（1080x1350）。
// 名前と画像は、どこにも送らず保存もしない（計測にも入れない）。カードはこの端末の中で作る。
(() => {
  const { useState, useEffect, useRef, useCallback, createElement: h, Fragment } = React;
  const SEC = 8; // 1問の秒数
  const NAME_MAX = 12;
  const PAGE_URL = "https://8byou.github.io/shoujiki/";
  const TAG = "#8秒正直診断";
  const track = (name, params) => { try { window.track(name, { game: "shoujiki", ...params }); } catch {} };

  // ---- 質問と肩書き（試作のまま） ----
  // a[0]=ちゃんとした方（0）、a[1]=ゆるい方（1）。時間切れは -1
  const Q = [
    { g: 0, k: "アラーム", q: "朝のアラーム、どうしてる？", a: ["1回で起きる", "何回も止める"] },
    { g: 1, k: "LINEの返事", q: "LINEの返事は？", a: ["すぐ返す", "既読のまま寝かせる"] },
    { g: 3, k: "休みの日", q: "休みの日の予定は？", a: ["外に出る", "一歩も出ない"] },
    { g: 2, k: "レジ横", q: "レジ横のお菓子やグッズ", a: ["素通り", "つい何か買う"] },
    { g: 1, k: "夏休みの宿題", q: "子どものころの夏休みの宿題", a: ["早めに終わらせた", "最終日に泣いた"] },
    { g: 0, k: "寝る前のスマホ", q: "寝る前のスマホ", a: ["すぐ寝る", "気づいたら2時"] },
    { g: 3, k: "部屋の片付け", q: "部屋の片付けは？", a: ["こまめにする", "来客の前だけ本気"] },
    { g: 2, k: "ダイエット", q: "ダイエットは？", a: ["続く", "明日からと言い続けている"] },
  ];
  const G = ["朝と夜", "後回し", "お金", "おうち"];
  const WEAK = ["布団に片思い中の人", "明日の自分を信じてる人", "「今日だけ」が口ぐせの人", "休日は充電中の人"];
  const STRONG = ["布団と両思いタイプ", "明日の自分に全部まかせタイプ", "財布のひもが行方不明タイプ", "家と一体化しているタイプ"];
  const COMBO = { "01": "夜ふかしで明日に丸投げする人", "03": "冬眠準備がいつでもできてる人", "12": "あとで考えてまず買う人", "13": "「そのうち片付ける」歴が長い人", "23": "家から出ずにポチる人", "02": "深夜の通販に強い人" };
  const ARTS = ["ストップウォッチ", "ねこ", "おにぎり"];

  function judge(ans) {
    const right = ans.filter((a) => a === 1).length, left = ans.filter((a) => a === 0).length, to = ans.filter((a) => a === -1).length;
    const cnt = [0, 0, 0, 0];
    ans.forEach((a, i) => { if (a === 1) cnt[Q[i].g]++; });
    const pct = Math.round((right / Q.length) * 100);
    let t;
    if (to >= 3) t = "迷いすぎて8秒経った人";
    else if (right === 8) t = "ゆるさを極めし者";
    else if (right <= 1) t = "意外とちゃんとしてる人";
    else if (right === 4 && left === 4) t = "ちゃんとゆるいバランス型";
    else {
      const m = Math.max(...cnt);
      const top = [0, 1, 2, 3].filter((g) => cnt[g] === m);
      if (top.length === 1) t = (right >= 5 ? STRONG : WEAK)[top[0]];
      else t = COMBO["" + top[0] + top[1]];
    }
    return { t, pct, right, left, to };
  }

  // ---- 絵とカード（試作のまま。色だけ8秒ラボの黄色と黒に合わせた） ----
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  const C = { y: "#ffd60a", ink: "#17171a", pn: "#ffffff", red: "#e5302a", mut: "#6b6b73", teal: "#0d8f52", grey: "#b4b4ba" };
  const f = (w, s) => `${w} ${s}px ${FONT}`;
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function wrap(x, text, max) { const out = []; let line = ""; for (const ch of text) { if (x.measureText(line + ch).width > max && line) { out.push(line); line = ch; } else line += ch; } if (line) out.push(line); return out; }
  function fit(x, text, w, s, min) { let z = s; x.font = f(800, z); while (x.measureText(text).width > w && z > min) { z -= 2; x.font = f(800, z); } return z; }

  function drawArt(x, a, cx, cy, r) {
    const k = C.ink;
    if (a === 0) {
      x.fillStyle = "#ff8a5c"; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      x.fillStyle = k; rr(x, cx - r * 0.16, cy - r * 0.78, r * 0.32, r * 0.2, r * 0.05); x.fill();
      x.beginPath(); x.arc(cx, cy + r * 0.1, r * 0.6, 0, 7); x.fillStyle = C.red; x.fill(); x.lineWidth = r * 0.07; x.strokeStyle = k; x.stroke();
      x.beginPath(); x.arc(cx, cy + r * 0.12, r * 0.44, 0, 7); x.fillStyle = "#fffaf0"; x.fill(); x.lineWidth = r * 0.05; x.stroke();
      x.fillStyle = k; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * 0.17, cy + r * 0.04, r * 0.055, 0, 7); x.fill(); }
      x.beginPath(); x.arc(cx, cy + r * 0.16, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); x.lineWidth = r * 0.05; x.lineCap = "round"; x.stroke();
      x.fillStyle = "#ff9f8c"; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * 0.3, cy + r * 0.2, r * 0.07, r * 0.045, 0, 0, 7); x.fill(); }
    } else if (a === 1) {
      x.fillStyle = "#3fb8af"; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      x.fillStyle = "#fff3d6"; x.strokeStyle = k; x.lineWidth = r * 0.06; x.lineJoin = "round";
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * r * 0.52, cy - r * 0.05); x.lineTo(cx + s * r * 0.5, cy - r * 0.62); x.lineTo(cx + s * r * 0.12, cy - r * 0.32); x.closePath(); x.fill(); x.stroke(); }
      x.beginPath(); x.ellipse(cx, cy + r * 0.14, r * 0.58, r * 0.5, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = k; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * 0.22, cy + r * 0.06, r * 0.055, r * 0.08, 0, 0, 7); x.fill(); }
      x.beginPath(); x.moveTo(cx - r * 0.06, cy + r * 0.2); x.lineTo(cx + r * 0.06, cy + r * 0.2); x.lineTo(cx, cy + r * 0.27); x.closePath(); x.fill();
      x.lineWidth = r * 0.03; x.lineCap = "round";
      for (const s of [-1, 1]) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * r * 0.3, cy + r * 0.26); x.lineTo(cx + s * r * 0.62, cy + r * 0.26 + d * r * 0.08); x.stroke(); }
    } else {
      x.fillStyle = "#7ec8e3"; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      x.beginPath(); x.moveTo(cx, cy - r * 0.5); x.lineTo(cx + r * 0.55, cy + r * 0.42); x.lineTo(cx - r * 0.55, cy + r * 0.42); x.closePath();
      x.fillStyle = "#fffaf0"; x.strokeStyle = "#fffaf0"; x.lineJoin = "round"; x.lineWidth = r * 0.3; x.stroke(); x.fill();
      x.fillStyle = k; rr(x, cx - r * 0.24, cy + r * 0.18, r * 0.48, r * 0.4, r * 0.04); x.fill();
      for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * 0.16, cy - r * 0.02, r * 0.05, 0, 7); x.fill(); }
      x.fillStyle = "#ff9f8c"; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * 0.3, cy + r * 0.06, r * 0.07, r * 0.04, 0, 0, 7); x.fill(); }
    }
  }

  async function drawCard({ ans, name, art, photo }) {
    try { await Promise.all([document.fonts.load(f(800, 40), "8秒正直診断ラボわたしの肩書きゆるさ度" + name), document.fonts.load(f(500, 40), "ゆるい方ちゃんとした問")]); } catch {}
    const cv = document.createElement("canvas");
    cv.width = 1080; cv.height = 1350;
    const x = cv.getContext("2d"), r = judge(ans), W = 1080, X0 = 88, X1 = 992;
    x.fillStyle = C.y; x.fillRect(0, 0, W, 1350);
    x.fillStyle = C.ink; rr(x, 48, 52, 992, 1270, 44); x.fill();
    x.fillStyle = C.pn; rr(x, 40, 40, 992, 1270, 44); x.fill(); x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
    x.textBaseline = "alphabetic";
    x.fillStyle = C.red; x.font = f(800, 42); x.textAlign = "left"; x.fillText("8秒正直診断", X0, 132);
    x.fillStyle = C.ink; x.font = f(800, 32); x.textAlign = "right"; x.fillText("8秒ラボ", X1, 130);
    x.fillStyle = C.ink; x.fillRect(X0, 162, X1 - X0, 4);
    const cx = X0 + 148, cy = 360, R = 148;
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
    if (photo) { const s = Math.max((2 * R) / photo.width, (2 * R) / photo.height), w = photo.width * s, hh = photo.height * s; x.drawImage(photo, cx - w / 2, cy - hh / 2, w, hh); }
    else drawArt(x, art, cx, cy, R);
    x.restore(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.lineWidth = 10; x.strokeStyle = C.ink; x.stroke();
    const TX = cx + R + 48, TW = X1 - TX; x.textAlign = "left";
    const nm = name || "ななしさん";
    fit(x, nm, TW, 46, 28); x.fillStyle = C.ink; x.fillText(nm, TX, 262);
    x.font = f(500, 26); x.fillStyle = C.mut; x.fillText("わたしの肩書き", TX, 310);
    let z = 62, lines; do { x.font = f(800, z); lines = wrap(x, r.t, TW); z -= 4; } while (lines.length > 3 && z > 36);
    x.fillStyle = C.red; const lh = (z + 4) * 1.15; lines.forEach((l, i) => x.fillText(l, TX, 310 + lh * (i + 1)));
    const by = 570; x.fillStyle = C.ink; x.font = f(800, 34); x.fillText("ゆるさ度", X0, by + 30);
    const bx = X0 + 180, bw = X1 - bx - 170; rr(x, bx, by, bw, 36, 18); x.fillStyle = "#eeeeee"; x.fill(); x.lineWidth = 4; x.strokeStyle = C.ink; x.stroke();
    if (r.pct > 0) { x.save(); rr(x, bx, by, bw, 36, 18); x.clip(); x.fillStyle = C.red; x.fillRect(bx, by, (bw * r.pct) / 100, 36); x.restore(); rr(x, bx, by, bw, 36, 18); x.stroke(); }
    x.textAlign = "right"; x.font = f(800, 60); x.fillStyle = C.red; x.fillText(r.pct + "%", X1, by + 42);
    x.textAlign = "left"; x.font = f(500, 24); x.fillStyle = C.mut;
    x.fillText(`ゆるい方 ${r.right}問・ちゃんとした方 ${r.left}問` + (r.to ? `・時間切れ ${r.to}回` : ""), X0, by + 86);
    x.fillStyle = C.ink; x.fillRect(X0, 690, X1 - X0, 3);
    const gap = 28, cw = (X1 - X0 - gap) / 2, rh = 114, y0 = 712;
    Q.forEach((q, i) => {
      const col = i % 2, row = i >> 1, X = X0 + col * (cw + gap), Y = y0 + row * rh, a = ans[i];
      const tag = a === 1 ? "ゆるい" : a === 0 ? "ちゃんと" : "時間切れ", tc = a === 1 ? C.red : a === 0 ? C.teal : C.grey;
      x.font = f(500, 24); x.fillStyle = C.mut; x.textAlign = "left"; x.fillText(q.k, X, Y + 28);
      x.font = f(800, 20); const tw = x.measureText(tag).width + 24; rr(x, X + cw - tw, Y + 6, tw, 32, 16); x.fillStyle = tc; x.fill();
      x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(tag, X + cw - tw / 2, Y + 29);
      const txt = a === -1 ? "8秒たっても決められず" : q.a[a]; x.textAlign = "left"; fit(x, txt, cw, 36, 24); x.fillStyle = a === -1 ? C.mut : C.ink; x.fillText(txt, X, Y + 80);
    });
    x.fillStyle = C.ink; x.fillRect(X0, 1180, X1 - X0, 3);
    x.font = f(800, 34); x.fillStyle = C.red; x.textAlign = "left"; x.fillText(TAG, X0, 1246);
    x.font = f(500, 24); x.fillStyle = C.mut; x.textAlign = "right"; x.fillText("遊びの診断です", X1, 1244);
    return cv;
  }

  // 選ぶ絵（小さな丸）
  function ArtIcon({ a }) {
    const ref = useRef(null);
    useEffect(() => {
      const x = ref.current.getContext("2d");
      x.save(); x.beginPath(); x.arc(80, 80, 80, 0, 7); x.clip(); drawArt(x, a, 80, 80, 80); x.restore();
    }, [a]);
    return h("canvas", { ref, width: 160, height: 160 });
  }

  function HomeButton() {
    return h("a", { className: "homebtn", href: "../" },
      h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("path", { d: "M12 3 2.5 11.2h2.7V20h5.3v-5.5h3V20h5.3v-8.8h2.7z", fill: "currentColor" })),
      "ホーム");
  }

  function Title({ onStart }) {
    return h("main", { className: "title" },
      h(HomeButton),
      h("h1", { className: "logo", "aria-label": "8秒正直診断" },
        h("img", { className: "mark", src: "../mark.svg", alt: "" }),
        h("span", { "aria-hidden": "true" }, h("span", { className: "byou" }, "秒"), h("span", { className: "name" }, "正直診断"))),
      h("button", { className: "go", id: "start", onClick: onStart }, "はじめる"),
      h("ul", { className: "guide" },
        h("li", null, "8つの質問に、直感で2択。"),
        h("li", null, "1問8秒。迷って時間切れも結果に入る。"),
        h("li", null, "答えから、あなたの肩書きが決まる。"),
        h("li", null, "名前と画像で、自己紹介カードに。")),
      h("p", { className: "note" }, "遊びの診断です。名前と画像はどこにも送られず、カードはこの端末の中だけで作られます。"));
  }

  function Ring({ left }) {
    const r = 40, c = 2 * Math.PI * r;
    const sec = Math.ceil(left / 1000);
    return h("div", { className: `ring${sec <= 3 ? " low" : ""}`, role: "timer", "aria-label": `残り${sec}秒` },
      h("svg", { viewBox: "0 0 96 96", "aria-hidden": "true" },
        h("circle", { cx: 48, cy: 48, r, className: "bg" }),
        h("circle", { cx: 48, cy: 48, r, className: "fg", strokeDasharray: c, strokeDashoffset: c * (1 - left / (SEC * 1000)) })),
      h("b", null, sec));
  }

  function Quiz({ onEnd }) {
    const [i, setI] = useState(0);
    const [left, setLeft] = useState(SEC * 1000);
    const [over, setOver] = useState(false);
    const ans = useRef([]);
    const locked = useRef(false);
    const t0 = useRef(performance.now());
    const q = Q[i];

    const pick = useCallback((a) => {
      if (locked.current) return;
      locked.current = true;
      ans.current[i] = a;
      if (a === -1) setOver(true);
      setTimeout(() => {
        if (i + 1 >= Q.length) { onEnd(ans.current.slice()); return; }
        setI(i + 1); setOver(false); setLeft(SEC * 1000);
        t0.current = performance.now(); locked.current = false;
      }, a === -1 ? 900 : 180);
    }, [i, onEnd]);

    useEffect(() => {
      let frame;
      const tick = () => {
        if (locked.current) return;
        const rest = Math.max(0, SEC * 1000 - (performance.now() - t0.current));
        setLeft(rest);
        if (rest <= 0) { pick(-1); return; }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }, [i, pick]);

    useEffect(() => {
      const key = (e) => { if (e.key === "ArrowLeft" || e.key === "1") pick(0); if (e.key === "ArrowRight" || e.key === "2") pick(1); };
      document.addEventListener("keydown", key);
      return () => document.removeEventListener("keydown", key);
    }, [pick]);

    return h("main", { className: "play" },
      h("div", { className: "bar" },
        h("div", { className: "head" },
          h(HomeButton),
          h("p", { className: "count" }, h("span", { className: "tag" }, G[q.g]), h("span", null, h("b", null, i + 1), " / ", Q.length))),
        h(Ring, { left: over ? 0 : left })),
      h("div", { className: "dots", "aria-hidden": "true" }, Q.map((_, n) => h("i", { key: n, className: n < i ? "on" : n === i ? "now" : "" }))),
      h("p", { className: "qtext" }, q.q),
      h("div", { className: "ch" },
        q.a.map((t, n) => h("button", { key: i + "-" + n, className: "opt", disabled: over, onClick: () => pick(n) }, t))),
      h("p", { className: "overmsg", "aria-live": "polite" }, over ? "時間切れ！次へ進みます" : ""));
  }

  const isTouch = () => matchMedia("(pointer: coarse)").matches;
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function canShareFile(file) {
    try { return isTouch() && !!navigator.canShare && navigator.canShare({ files: [file] }); } catch { return false; }
  }

  function Result({ ans, onRetry, onHome }) {
    const r = judge(ans);
    const [name, setName] = useState("");
    const [art, setArt] = useState(0);
    const [photo, setPhoto] = useState(null);
    const [url, setUrl] = useState(null);
    const [msg, setMsg] = useState("");
    const fileRef = useRef(null);
    const picRef = useRef(null);
    const shown = Array.from(name.trim()).slice(0, NAME_MAX).join("");

    useEffect(() => {
      let dead = false, made = null;
      const t = setTimeout(async () => {
        try {
          const c = await drawCard({ ans, name: shown, art, photo });
          c.toBlob((b) => {
            if (dead || !b) return;
            fileRef.current = new File([b], "8秒正直診断.png", { type: "image/png" });
            made = URL.createObjectURL(b);
            setUrl(made);
          }, "image/png");
        } catch { if (!dead) setMsg("カードを作れませんでした。もう一度ためしてください。"); }
      }, 250);
      return () => { dead = true; clearTimeout(t); if (made) URL.revokeObjectURL(made); };
    }, [shown, art, photo]);

    // 画像は読み込むだけ（どこにも送らない）
    const onPic = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const u = URL.createObjectURL(file), img = new Image();
      img.onload = () => { setPhoto(img); setMsg(""); URL.revokeObjectURL(u); };
      img.onerror = () => { setMsg("この画像は読みこめませんでした。別の画像をえらんでください。"); URL.revokeObjectURL(u); };
      img.src = u;
    };
    const noPic = () => { setPhoto(null); if (picRef.current) picRef.current.value = ""; };

    const post = `8秒正直診断の結果は「${r.t}」（ゆるさ度${r.pct}%）\n${TAG}`;
    const share = `https://x.com/intent/post?${new URLSearchParams({ text: post, url: PAGE_URL })}`;
    const save = async () => {
      const fl = fileRef.current;
      if (!fl) return;
      setMsg("");
      track("share", { method: "save", score: r.pct });
      if (isIOS() && canShareFile(fl)) {
        try { await navigator.share({ files: [fl] }); return; }
        catch (e) { if (e && e.name === "AbortError") return; }
      }
      const a = document.createElement("a");
      a.href = url; a.download = fl.name;
      document.body.appendChild(a); a.click(); a.remove();
      setMsg("保存しました（スマホでは「ダウンロード」に入ります）。うまくいかないときは、カードを長押しして保存してください。");
    };
    const shareImage = async () => {
      const fl = fileRef.current;
      if (!fl) return;
      setMsg("");
      track("share", { method: "share_sheet", score: r.pct });
      try { await navigator.share({ files: [fl], text: `${post}\n${PAGE_URL}` }); }
      catch (e) { if (!e || e.name !== "AbortError") setMsg("共有できませんでした。カードを保存して、投稿画面で添付してください。"); }
    };

    return h("main", { className: "over" },
      h(HomeButton),
      h("p", { className: "you" }, "あなたの肩書きは"),
      h("h1", { className: "result" }, r.t),
      h("div", { className: "stat" }, h("span", null, "ゆるさ度"), h("div", { className: "meter" }, h("i", { style: { width: r.pct + "%" } })), h("b", null, r.pct + "%")),
      h("p", { className: "sub" }, `ゆるい方を選んだのは8問中${r.right}問` + (r.to ? `、時間切れは${r.to}回` : "") + "でした。"),
      // 名前 → 画像 → Xで共有 の順に、結果のすぐ下に置く
      h("label", { className: "namebox" },
        h("span", null, "名前（なくてもOK）"),
        h("input", { id: "name", value: name, maxLength: 20, placeholder: "例：はち", autoComplete: "off",
          onChange: (e) => setName(Array.from(e.target.value).slice(0, NAME_MAX).join("")) })),
      h("div", { className: "picrow" },
        h("label", { className: "btn file" }, photo ? "画像を変える" : "画像をえらぶ",
          h("input", { ref: picRef, id: "pic", type: "file", accept: "image/*", onChange: onPic })),
        photo
          ? h("button", { className: "btn", id: "nopic", onClick: noPic }, "画像を外す")
          : h("div", { className: "arts", role: "group", "aria-label": "画像がないときの絵" },
              ARTS.map((n, i) => h("button", { key: i, "aria-label": `${n}の絵`, "aria-pressed": art === i, onClick: () => setArt(i) }, h(ArtIcon, { a: i }))))),
      h("a", { className: "btn x", id: "share-x", href: share, target: "_blank", rel: "noopener noreferrer",
        onClick: () => track("share", { method: "x", score: r.pct }) }, "Xで共有する"),
      h("div", { className: "made" },
        url ? h("img", { src: url, alt: `${shown || "ななしさん"}の自己紹介カード。肩書きは「${r.t}」、ゆるさ度${r.pct}%` }) : h("div", { className: "wait" }, "カードを作っています…")),
      h("div", { className: "actions" },
        url && canShareFile(fileRef.current) && h("button", { className: "btn", id: "share-img", onClick: shareImage }, "画像つきで共有（Xなど）"),
        h("button", { className: "btn", id: "save", onClick: save, disabled: !url }, "カードを保存"),
        msg && h("p", { className: "msg", role: "status" }, msg),
        h("p", { className: "hint" }, "「Xで共有する」では画像が付かないので、保存したカードを添付してください。名前と画像はどこにも送られず、保存もされません。顔写真でなくても大丈夫です。"),
        h("button", { className: "btn next", id: "retry", onClick: onRetry }, "もう一度診断する"),
        h("button", { className: "btn ghost", id: "home", onClick: onHome }, "最初の画面へ")));
  }

  function App() {
    const [screen, setScreen] = useState("title");
    const [round, setRound] = useState(0);
    const [ans, setAns] = useState(null);
    const start = () => { track("game_start", {}); setRound((n) => n + 1); setScreen("quiz"); window.scrollTo(0, 0); };
    const end = useCallback((a) => {
      track("game_end", { score: judge(a).pct });
      setAns(a); setScreen("result"); window.scrollTo(0, 0);
    }, []);
    return h(Fragment, null,
      screen === "title" && h(Title, { onStart: start }),
      screen === "quiz" && h(Quiz, { key: round, onEnd: end }),
      screen === "result" && h(Result, { key: round, ans, onRetry: start, onHome: () => setScreen("title") }),
      screen !== "quiz" && h("footer", null, h("p", null, h("a", { href: "../privacy/" }, "プライバシーポリシー"))));
  }

  ReactDOMClient.createRoot(document.getElementById("root")).render(h(App));
})();
