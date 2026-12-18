// 8秒アニメ台詞当て（React）。作りは ../kokki/app.js・../oogiri/app.js と同じ
// ビルド不要。JSXの代わりに h(タグ, 属性, 中身...) で書いている。
// React本体は ../vendor/react.js、台詞の一覧は quotes.js。
// 8問・4択・1問8秒。1〜3問目=作品当て、4〜6問目=穴埋め、7〜8問目=誰が言った。
// 名前はどこにも送らず保存もしない（計測にも入れない）。画像はこの端末の中で作る。
(() => {
  const { useState, useEffect, useRef, useCallback, createElement: h, Fragment } = React;
  const QUOTES = window.QUOTES;
  const LIMIT = 8000; // 1問の制限時間（ミリ秒）
  const NEXT_MS = 3500; // 答えのあと、次の問題へ進むまで（ミリ秒）
  const NAME_MAX = 12; // 名前の文字数の上限
  const RECENT_KEY = "8byou-serifu-recent"; // 最近出た台詞の保存名
  const RECENT_MAX = 40; // 覚えておく数（これより前に出た台詞は、また出やすくなる）
  const PAGE_URL = "https://8byou.github.io/serifu/";
  const TAG = "#8秒アニメ台詞当て";
  // 何問目にどの出し方をするか。pref に合う台詞を先に選ぶ
  const PLAN = [
    { k: "T", n: 3, label: "作品当て", pref: (q) => q.t === 1 },
    { k: "F", n: 3, label: "穴埋め", pref: () => true },
    { k: "W", n: 2, label: "誰が言った", pref: (q) => q.t >= 2 },
  ];
  // 正解数ごとの肩書き
  function rank(score) {
    if (score >= 8) return "人生の半分をアニメに捧げました";
    if (score === 7) return "現実よりアニメの方が詳しいです";
    if (score === 6) return "推しの話だけ早口になります";
    if (score >= 4) return "にわかでした…";
    if (score >= 2) return "明日からアニメ好きと名乗るのをやめます…";
    return "アニメっておいしいの？";
  }
  // アクセス解析（../ga.js）。名前は送らない。読み込めなくてもゲームは動く
  const track = (name, params) => { try { window.track(name, { game: "serifu", ...params }); } catch {} };

  const rand = (n) => Math.floor(Math.random() * n);
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const WORKS = [...new Set(QUOTES.map((q) => q.w))];

  function loadRecent() {
    try { const v = JSON.parse(localStorage.getItem(RECENT_KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
  }
  function saveRecent(ids) {
    const v = [...ids, ...loadRecent().filter((id) => !ids.includes(id))].slice(0, RECENT_MAX);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(v)); } catch {}
  }

  // 1つの台詞から問題を作る
  function makeQ(q, k, label) {
    if (k === "T") {
      const others = shuffle(WORKS.filter((w) => w !== q.w)).slice(0, 3);
      return { q, k, label, text: q.l, ask: "この台詞のアニメは？", answer: q.w, options: shuffle([q.w, ...others]) };
    }
    if (k === "F") {
      return { q, k, label, text: q.f[0], ask: q.ask || "○○に入る言葉は？", answer: q.f[1], options: shuffle([q.f[1], ...q.f[2]]) };
    }
    return { q, k, label, text: q.l, ask: "この台詞を言ったのは？", answer: q.s, options: shuffle([q.s, ...q.o]), work: q.w };
  }

  // 8問を選ぶ。同じ台詞は1回のゲームで1度だけ。できれば作品もかぶらないようにし、最近出た台詞は後回し
  function buildGame() {
    const recent = new Set(loadRecent());
    const used = new Set(), works = new Set(), list = [];
    for (const p of PLAN) {
      for (let i = 0; i < p.n; i++) {
        const pool = QUOTES.filter((q) => q.k.includes(p.k) && !used.has(q.id));
        const tiers = [
          (q) => !recent.has(q.id) && !works.has(q.w) && p.pref(q),
          (q) => !recent.has(q.id) && !works.has(q.w),
          (q) => !recent.has(q.id),
          (q) => p.pref(q),
          () => true,
        ];
        let pick = null;
        for (const t of tiers) {
          const c = pool.filter(t);
          if (c.length) { pick = c[rand(c.length)]; break; }
        }
        used.add(pick.id);
        works.add(pick.w);
        list.push(makeQ(pick, p.k, p.label));
      }
    }
    return list;
  }

  // 穴埋めの「○○」を目立たせる
  function Line({ text }) {
    const parts = text.split("○○");
    return h(Fragment, null, parts.map((s, i) => h(Fragment, { key: i }, s, i < parts.length - 1 && h("span", { className: "blank" }, "○○"))));
  }

  // 左上のホームボタン（8秒ラボのトップへ戻る）。全画面で同じ位置に出す
  function HomeButton() {
    return h("a", { className: "homebtn", href: "../" },
      h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("path", { d: "M12 3 2.5 11.2h2.7V20h5.3v-5.5h3V20h5.3v-8.8h2.7z", fill: "currentColor" })),
      "ホーム");
  }

  function Title({ onStart }) {
    return h("main", { className: "title" },
      h(HomeButton),
      h("h1", { className: "logo", "aria-label": "8秒アニメ台詞当て" },
        h("img", { className: "mark", src: "../mark.svg", alt: "" }),
        h("span", { "aria-hidden": "true" }, h("span", { className: "byou" }, "秒"), h("span", { className: "name" }, "アニメ台詞当て"))),
      h("div", { className: "bubble hero", "aria-hidden": "true" }, "あきらめたらそこで…"),
      h("button", { className: "go", id: "start", onClick: onStart }, "はじめる"),
      h("ul", { className: "guide" },
        h("li", null, "台詞が出たら、8秒で4つから選ぶ。"),
        h("li", null, "全部で8問。作品・穴埋め・言った人。"),
        h("li", null, "正解の数で、肩書きがもらえる。"),
        h("li", null, "結果は画像にしてXに投稿できる。")));
  }

  // 残り時間の輪
  function Ring({ left }) {
    const r = 40, c = 2 * Math.PI * r;
    const sec = Math.ceil(left / 1000);
    const low = sec <= 3 ? " low" : "";
    return h("div", { className: `ring${low}`, role: "timer", "aria-label": `残り${sec}秒` },
      h("svg", { viewBox: "0 0 96 96", "aria-hidden": "true" },
        h("circle", { cx: 48, cy: 48, r, className: "bg" }),
        h("circle", { cx: 48, cy: 48, r, className: "fg", strokeDasharray: c, strokeDashoffset: c * (1 - left / LIMIT) })),
      h("b", null, sec));
  }

  function Play({ game, onEnd }) {
    const [index, setIndex] = useState(0);
    const [left, setLeft] = useState(LIMIT);
    const [chosen, setChosen] = useState(null); // 選んだ答え、または "timeout"
    const answers = useRef([]);
    const startedAt = useRef(performance.now());
    const locked = useRef(false);
    const timer = useRef(null);
    const Q = game[index];

    const next = useCallback(() => {
      clearTimeout(timer.current);
      const n = index + 1;
      if (n >= game.length) { onEnd(answers.current); return; }
      setIndex(n);
      setChosen(null);
      setLeft(LIMIT);
      startedAt.current = performance.now();
      locked.current = false;
    }, [index, game, onEnd]);

    const answer = useCallback((v) => {
      if (locked.current) return;
      locked.current = true;
      setChosen(v);
      answers.current.push({ Q, chosen: v, ok: v === Q.answer });
    }, [Q]);

    // 答えたら、少し待って次へ
    useEffect(() => {
      if (chosen == null) return;
      timer.current = setTimeout(next, NEXT_MS);
      return () => clearTimeout(timer.current);
    }, [chosen, next]);

    useEffect(() => {
      let frame;
      const tick = () => {
        if (locked.current) return;
        const rest = Math.max(0, LIMIT - (performance.now() - startedAt.current));
        setLeft(rest);
        if (rest <= 0) { answer("timeout"); return; }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }, [index, answer]);

    const done = chosen != null;
    const ok = chosen === Q.answer;
    return h("main", { className: `play${done ? (ok ? " ok" : " ng") : ""}` },
      h("div", { className: "bar" },
        h("div", { className: "head" },
          h(HomeButton),
          h("p", { className: "count" }, h("span", { className: "tag" }, Q.label), h("span", null, h("b", null, index + 1), " / ", game.length))),
        done
          ? h("div", { className: `stamp ${ok ? "okst" : "ngst"}` }, ok ? "正解" : chosen === "timeout" ? "時間切れ" : "ざんねん")
          : h(Ring, { left })),
      h("div", { className: "bubble" },
        h("p", null, h(Line, { text: done && Q.k === "F" ? Q.q.l : Q.text }))),
      h("p", { className: "ask" }, Q.ask),
      h("div", { className: "opts" },
        Q.options.map((o) => {
          let cls = "opt";
          if (done) cls += o === Q.answer ? " right" : o === chosen ? " wrong" : " dim";
          return h("button", { key: o, className: cls, disabled: done, onClick: () => answer(o) },
            o, Q.work && h("small", null, Q.work));
        })),
      done && h("div", { className: "reveal", role: "status" },
        h("p", { className: "full" }, "「", Q.q.l, "」"),
        h("p", null, `『${Q.q.w}』　${Q.q.s}`),
        h("button", { className: "btn next", id: "next", onClick: next }, index + 1 >= game.length ? "結果を見る" : "次へ")));
  }

  // ---- 結果の画像（1080x1350）を作る ----
  const W = 1080, H = 1350, YELLOW = "#ffd60a", BLACK = "#17171a";
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  const loadImg = (src) => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; });
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function wrap(ctx, text, maxW) {
    const lines = [];
    let cur = "";
    for (const ch of Array.from(text)) {
      if (ctx.measureText(cur + ch).width > maxW && cur) {
        if ("、。…！？」".includes(ch)) { const a = Array.from(cur); const last = a.pop(); lines.push(a.join("")); cur = last + ch; }
        else { lines.push(cur); cur = ch; }
      } else cur += ch;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  async function drawCard({ name, score, total, title, mark }) {
    try {
      await Promise.all([
        document.fonts.load(`800 80px "M PLUS Rounded 1c"`, name + title + TAG + "問中正解秒アニメ台詞当てラボの結果0123456789"),
        document.fonts.load(`500 40px "M PLUS Rounded 1c"`, "肩書き"),
      ]);
    } catch {}
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.fillStyle = YELLOW;
    ctx.fillRect(0, 0, W, H);
    // 上: マークと題名
    if (mark) ctx.drawImage(mark, 60, 52, 120, 120 * (mark.naturalHeight / mark.naturalWidth || 1.5));
    ctx.fillStyle = BLACK;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.font = `800 84px ${FONT}`;
    ctx.fillText("秒アニメ台詞当て", 200, 190);
    // 名前
    ctx.font = `800 54px ${FONT}`;
    const nm = `${name} の結果`;
    let ns = 54;
    while (ctx.measureText(nm).width > 960 && ns > 30) { ns -= 2; ctx.font = `800 ${ns}px ${FONT}`; }
    ctx.fillText(nm, 60, 330);
    // 正解数（黒い札）
    ctx.fillStyle = BLACK;
    rr(ctx, 60, 380, 960, 300, 32); ctx.fill();
    ctx.fillStyle = YELLOW;
    ctx.textAlign = "center";
    ctx.font = `800 200px ${FONT}`;
    const sw = ctx.measureText(String(score)).width;
    ctx.font = `800 64px ${FONT}`;
    const tail = `問正解／${total}問`;
    const tw = ctx.measureText(tail).width;
    const x0 = 540 - (sw + 16 + tw) / 2;
    ctx.textAlign = "left";
    ctx.font = `800 200px ${FONT}`;
    ctx.fillText(String(score), x0, 610);
    ctx.font = `800 64px ${FONT}`;
    ctx.fillStyle = "#fff";
    ctx.fillText(tail, x0 + sw + 16, 600);
    // 肩書き（吹き出し）
    const bx = 60, by = 760, bw = 960, bh = 430;
    // 角丸の四角と、上に出たしっぽを1つの形として描く
    const r = 40;
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(150, by); ctx.lineTo(190, by - 48); ctx.lineTo(240, by);
    ctx.arcTo(bx + bw, by, bx + bw, by + bh, r);
    ctx.arcTo(bx + bw, by + bh, bx, by + bh, r);
    ctx.arcTo(bx, by + bh, bx, by, r);
    ctx.arcTo(bx, by, bx + bw, by, r);
    ctx.closePath();
    ctx.fillStyle = "#fff"; ctx.fill();
    ctx.lineWidth = 8; ctx.lineJoin = "round"; ctx.strokeStyle = BLACK; ctx.stroke();
    ctx.fillStyle = "#6b6b73";
    ctx.textAlign = "center";
    ctx.font = `700 40px ${FONT}`;
    ctx.fillText("肩書き", 540, by + 80);
    ctx.fillStyle = BLACK;
    let size = 84, lines;
    for (; size >= 48; size -= 4) {
      ctx.font = `800 ${size}px ${FONT}`;
      lines = wrap(ctx, title, bw - 100);
      // 短い肩書きは小さくしてでも1行に。長いものは64pxまで下げたら折り返す
      if (lines.length === 1 || (size <= 64 && lines.length * size * 1.3 <= bh - 140)) break;
    }
    const lh = size * 1.3;
    const top = by + 110 + (bh - 130) / 2 - (lines.length * lh) / 2 + lh / 2;
    ctx.textBaseline = "middle";
    lines.forEach((l, i) => ctx.fillText(l, 540, top + i * lh));
    // 下の帯
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.font = `800 52px ${FONT}`;
    ctx.fillText(TAG, 60, 1290);
    ctx.textAlign = "right";
    ctx.font = `800 36px ${FONT}`;
    ctx.fillText("8秒ラボ", 1020, 1290);
    return c;
  }

  const isTouch = () => matchMedia("(pointer: coarse)").matches;
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function canShareFile(file) {
    try { return isTouch() && !!navigator.canShare && navigator.canShare({ files: [file] }); } catch { return false; }
  }

  function Result({ answers, onRetry, onHome }) {
    const score = answers.filter((a) => a.ok).length;
    const total = answers.length;
    const title = rank(score);
    const [name, setName] = useState("");
    const [url, setUrl] = useState(null);
    const [msg, setMsg] = useState("");
    const fileRef = useRef(null);
    const shown = Array.from(name.trim()).slice(0, NAME_MAX).join("") || "ななしさん";

    // 名前を変えたら、少し待って画像を作り直す
    useEffect(() => {
      let dead = false, made = null;
      const t = setTimeout(async () => {
        try {
          const mark = await loadImg("../mark.svg").catch(() => null);
          const c = await drawCard({ name: shown, score, total, title, mark });
          c.toBlob((b) => {
            if (dead || !b) return;
            fileRef.current = new File([b], "8秒アニメ台詞当て.png", { type: "image/png" });
            made = URL.createObjectURL(b);
            setUrl(made);
          }, "image/png");
        } catch { if (!dead) setMsg("画像を作れませんでした。もう一度ためしてください。"); }
      }, 300);
      return () => { dead = true; clearTimeout(t); if (made) URL.revokeObjectURL(made); };
    }, [shown]);

    const post = `8秒アニメ台詞当てで${total}問中${score}問正解！\n肩書きは「${title}」\n${TAG}`;
    const share = `https://x.com/intent/post?${new URLSearchParams({ text: post, url: PAGE_URL })}`;
    const save = async () => {
      const f = fileRef.current;
      if (!f) return;
      setMsg("");
      track("share", { method: "save", score });
      if (isIOS() && canShareFile(f)) {
        try { await navigator.share({ files: [f] }); return; }
        catch (e) { if (e && e.name === "AbortError") return; }
      }
      const a = document.createElement("a");
      a.href = url;
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setMsg("保存しました（スマホでは「ダウンロード」に入ります）。うまくいかないときは、画像を長押しして保存してください。");
    };
    const shareImage = async () => {
      const f = fileRef.current;
      if (!f) return;
      setMsg("");
      track("share", { method: "share_sheet", score });
      try { await navigator.share({ files: [f], text: `${post}\n${PAGE_URL}` }); }
      catch (e) { if (!e || e.name !== "AbortError") setMsg("共有できませんでした。画像を保存して、投稿画面で添付してください。"); }
    };

    return h("main", { className: "over" },
      h(HomeButton),
      h("h1", { className: "result" }, h("span", null, `${total}問中`), h("span", null, `${score}問正解`)),
      h("p", { className: "rank" }, title),
      // 名前（画像に入る）→ Xで共有 の順に、肩書きのすぐ下に置く
      h("label", { className: "namebox" },
        h("span", null, "名前を入れると、画像に入ります（なくてもOK）"),
        h("input", { id: "name", value: name, maxLength: 20, placeholder: "例：はち", autoComplete: "off",
          onChange: (e) => setName(Array.from(e.target.value).slice(0, NAME_MAX).join("")) })),
      h("a", { className: "btn x", id: "share-x", href: share, target: "_blank", rel: "noopener noreferrer",
        onClick: () => track("share", { method: "x", score }) }, "Xで共有する"),
      h("div", { className: "made" },
        url ? h("img", { src: url, alt: `${shown}の結果。${total}問中${score}問正解、肩書きは「${title}」` }) : h("div", { className: "wait" }, "画像を作っています…")),
      h("div", { className: "actions" },
        url && canShareFile(fileRef.current) && h("button", { className: "btn", id: "share-img", onClick: shareImage }, "画像つきで共有（Xなど）"),
        h("button", { className: "btn", id: "save", onClick: save, disabled: !url }, "画像を保存"),
        msg && h("p", { className: "msg", role: "status" }, msg),
        h("p", { className: "hint" }, "「Xで共有する」では画像が付かないので、保存した画像を添付してください。名前はどこにも送られず、保存もされません。")),
      h("h2", { className: "listhead" }, "今回の答え"),
      h("ol", { className: "answers" },
        answers.map((a, i) => h("li", { key: i, className: a.ok ? "ok" : "ng" },
          h("b", null, a.ok ? "○" : "×"),
          h("div", null,
            h("p", null, "「", a.Q.q.l, "」"),
            h("small", null, `『${a.Q.q.w}』${a.Q.q.s}`),
            !a.ok && h("small", { className: "yours" }, a.chosen === "timeout" ? "あなた：時間切れ" : `あなた：${a.chosen}`))))),
      h("div", { className: "actions" },
        h("button", { className: "btn next", id: "retry", onClick: onRetry }, "もう一度あそぶ"),
        h("button", { className: "btn ghost", id: "home", onClick: onHome }, "最初の画面へ")));
  }

  function App() {
    const [screen, setScreen] = useState("title");
    const [round, setRound] = useState(0);
    const [game, setGame] = useState(null);
    const [answers, setAnswers] = useState(null);

    const start = () => {
      const g = buildGame();
      saveRecent(g.map((x) => x.q.id));
      track("game_start", {});
      setGame(g);
      setRound((r) => r + 1);
      setScreen("play");
    };
    const end = useCallback((a) => {
      track("game_end", { score: a.filter((x) => x.ok).length });
      setAnswers(a);
      setScreen("result");
      window.scrollTo(0, 0);
    }, []);

    return h(Fragment, null,
      screen === "title" && h(Title, { onStart: start }),
      screen === "play" && h(Play, { key: round, game, onEnd: end }),
      screen === "result" && h(Result, { key: round, answers, onRetry: start, onHome: () => setScreen("title") }),
      screen !== "play" && h("footer", null,
        h("p", null, "台詞は短い一言だけを、作品名とあわせて引用しています。各作品の権利は、それぞれの権利者にあります。"),
        h("p", null, h("a", { href: "../privacy/" }, "プライバシーポリシー"))));
  }

  ReactDOMClient.createRoot(document.getElementById("root")).render(h(App));
})();
