// 8秒大喜利（React）。作りは ../kokki/app.js と同じ
// ビルド不要。JSXの代わりに h(タグ, 属性, 中身...) で書いている。
// React本体は ../vendor/react.js、写真の一覧は photos.js。
// 打った言葉は、どこにも送らず保存もしない（計測にも入れない）。画像はこの端末の中で作る。
(() => {
  const { useState, useEffect, useRef, useCallback, createElement: h, Fragment } = React;
  const PHOTOS = window.PHOTOS;
  const LIMIT = 8000; // 制限時間（ミリ秒）
  const MAX = 30; // 一言の文字数の上限（超えた分はカット）
  const PAGE_URL = "https://8byou.github.io/oogiri/";
  const EMPTY_LINES = [
    "……（8秒、見つめ合っただけ）",
    "（言葉が出てこなかった）",
    "（頭が真っ白になりました）",
    "……。",
    "（何か言おうとはした）",
  ];
  // アクセス解析（../ga.js）。言葉は送らない。読み込めなくてもゲームは動く
  const track = (name, params) => { try { window.track(name, { game: "oogiri", ...params }); } catch {} };

  const photoSrc = (p) => `photos/${p.id}.jpg`;
  const clip = (s) => Array.from(s).slice(0, MAX).join("");
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const loadImg = (src) => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; });

  // ---- 共有画像（1080x1350）を作る ----
  const W = 1080, H = 1350, YELLOW = "#ffd60a", BLACK = "#17171a";
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Noto Sans JP", sans-serif';
  const NO_BREAK_START = "、。，．・：；？！」』）】〕>》ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ…‥～";

  // 1行に入らない分で改行する。句読点や小さい字で行が始まらないようにする
  function wrap(ctx, text, maxW) {
    const lines = [];
    let cur = "";
    for (const ch of Array.from(text)) {
      if (ctx.measureText(cur + ch).width > maxW && cur) {
        if (NO_BREAK_START.includes(ch) && Array.from(cur).length > 1) {
          const arr = Array.from(cur);
          const last = arr.pop();
          lines.push(arr.join(""));
          cur = last + ch;
        } else { lines.push(cur); cur = ch; }
      } else cur += ch;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  async function drawCard({ img, caption, empty, seconds, credit, isArt }) {
    try {
      await Promise.all([
        document.fonts.load(`800 80px "M PLUS Rounded 1c"`, caption + "#8秒大喜利ラボ"),
        document.fonts.load(`500 40px "M PLUS Rounded 1c"`, "回答時間0123456789.秒何も出ず写真作:" + credit),
      ]);
    } catch {}
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.fillStyle = YELLOW;
    ctx.fillRect(0, 0, W, H);
    // 写真（角丸）と、右下のクレジット
    const px = 40, py = 40, pw = 1000, ph = 750;
    ctx.save();
    rr(ctx, px, py, pw, ph, 28);
    ctx.clip();
    const s = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
    const cr = `${isArt ? "作" : "写真"}: ${credit}`;
    ctx.font = `500 22px ${FONT}`;
    ctx.textAlign = "right";
    const cw = ctx.measureText(cr).width;
    ctx.fillStyle = "rgba(0,0,0,.5)";
    rr(ctx, px + pw - cw - 34, py + ph - 46, cw + 22, 34, 10);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(cr, px + pw - 23, py + ph - 21);
    ctx.restore();
    // 一言の白い札（長いほど字を小さく）
    const bx = 40, by = 820, bw = 1000, bh = 380;
    ctx.fillStyle = BLACK;
    rr(ctx, bx, by + 12, bw, bh, 28); ctx.fill();
    ctx.fillStyle = "#fff";
    rr(ctx, bx, by, bw, bh, 28); ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = empty ? "#6b6b73" : BLACK;
    let size = 96, lines;
    for (; size >= 44; size -= 4) {
      ctx.font = `800 ${size}px ${FONT}`;
      lines = wrap(ctx, caption, bw - 100);
      if (lines.length * size * 1.3 <= bh - 70) break;
    }
    const lh = size * 1.3;
    const top = by + bh / 2 - (lines.length * lh) / 2 + lh / 2;
    ctx.textBaseline = "middle";
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, top + i * lh));
    // 下の帯
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = BLACK;
    ctx.font = `800 52px ${FONT}`;
    ctx.fillText("#8秒大喜利", 52, 1300);
    ctx.textAlign = "right";
    ctx.font = `500 30px ${FONT}`;
    ctx.fillText(empty ? "8秒、何も出ず" : `回答時間 ${seconds.toFixed(1)}秒`, 1028, 1262);
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText("8秒ラボ", 1028, 1306);
    return c;
  }

  // 左上のホームボタン（8秒ラボのトップへ戻る）。全画面で同じ位置に出す
  function HomeButton() {
    return h("a", { className: "homebtn", href: "../" },
      h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("path", { d: "M12 3 2.5 11.2h2.7V20h5.3v-5.5h3V20h5.3v-8.8h2.7z", fill: "currentColor" })),
      "ホーム");
  }

  // タイトルに重ねて見せる3枚（なければ一覧の先頭から）
  const HERO = ["fox", "stare", "duck"].map((id) => PHOTOS.find((p) => p.id === id)).filter(Boolean)
    .concat(PHOTOS).filter((p, i, a) => a.indexOf(p) === i).slice(0, 3);

  function Title({ onStart }) {
    return h("main", { className: "title" },
      h(HomeButton),
      h("h1", { className: "logo", "aria-label": "8秒大喜利" },
        h("img", { className: "mark", src: "../mark.svg", alt: "" }),
        h("span", { "aria-hidden": "true" }, h("span", { className: "byou" }, "秒"), h("span", { className: "name" }, "大喜利"))),
      h("div", { className: "hero", "aria-hidden": "true" },
        HERO.map((p, i) => h("img", { key: p.id, className: `card c${i + 1}`, src: photoSrc(p), alt: "" }))),
      // 「はじめる」は、スマホで下に動かさなくても見える位置に置く
      h("button", { className: "go", id: "start", onClick: onStart }, "はじめる"),
      h("ul", { className: "guide" },
        h("li", null, "写真や絵が出たら、8秒で一言。"),
        h("li", null, "点数なし。おもしろければ勝ち。"),
        h("li", null, "あせった一言ほど、おもしろい。"),
        h("li", null, "できた画像はXに投稿できる。")),
      h("p", { className: "note" }, "打った言葉はどこにも送られず、保存もされません。画像はこの端末の中だけで作られます。"));
  }

  function Play({ photo, onDone }) {
    const [phase, setPhase] = useState("ready"); // ready | play | end
    const [text, setText] = useState("");
    const [left, setLeft] = useState(LIMIT);
    const [timedOut, setTimedOut] = useState(false);
    const inputRef = useRef(null);
    const startRef = useRef(0);
    const doneRef = useRef(false);
    const composing = useRef(false);

    const finish = useCallback((byTimeout) => {
      if (doneRef.current) return;
      doneRef.current = true;
      const el = inputRef.current;
      // 変換中の文字も、入力欄に出ていれば拾う
      const raw = (el ? el.value : "").trim();
      const used = Math.min(LIMIT, performance.now() - startRef.current) / 1000;
      if (el) { el.readOnly = true; el.blur(); }
      setTimedOut(byTimeout);
      setPhase("end");
      setTimeout(() => onDone({ caption: clip(raw), seconds: used, timeout: byTimeout }), byTimeout ? 1100 : 500);
    }, [onDone]);

    // タップの中で入力欄にフォーカスして、スマホのキーボードを出す
    const start = () => {
      const el = inputRef.current;
      el.readOnly = false;
      el.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      startRef.current = performance.now();
      setPhase("play");
    };

    useEffect(() => {
      if (phase !== "play") return;
      let raf;
      const tick = () => {
        if (doneRef.current) return;
        const l = Math.max(0, LIMIT - (performance.now() - startRef.current));
        setLeft(l);
        if (l <= 0) { finish(true); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [phase, finish]);

    const secs = Math.ceil(left / 1000);
    const low = phase === "play" && secs <= 3;
    const len = Array.from(text).length;
    const blank = !text.trim();
    // キーボードが出ても写真が見えるよう、画面の高さに収める（style.css の .play）
    return h("main", { className: `play ${phase} ${timedOut ? "ng" : ""}` },
      h("div", { className: "playbar" },
        h(HomeButton),
        h("div", { className: "timer", "aria-label": `残り${secs}秒` },
          h("div", { className: "track" }, h("div", { className: `fill ${low ? "low" : ""}`, style: { width: `${(left / LIMIT) * 100}%` } })),
          h("div", { className: `sec ${low ? "low" : ""}` }, secs))),
      h("div", { className: "photo" },
        h("img", { src: photoSrc(photo), alt: phase === "ready" ? "" : photo.alt }),
        phase === "ready" && h("button", { className: "cover", id: "open", onClick: start },
          h("img", { src: "../mark.svg", alt: "" }),
          h("span", null, "タップでお題オープン"),
          h("small", null, "開いたら、すぐ8秒スタート")),
        phase === "end" && h("div", { className: `stamp ${timedOut ? "ngst" : "okst"}` }, timedOut ? "時間切れ" : "そこまで")),
      h("form", { className: "answer", onSubmit: (e) => { e.preventDefault(); if (phase === "play" && !composing.current && !blank) finish(false); } },
        h("input", {
          ref: inputRef, id: "line", type: "text", readOnly: phase !== "play",
          enterKeyHint: "done", autoComplete: "off", "aria-label": "写真への一言",
          placeholder: phase === "ready" ? "ここに一言" : "これに一言！",
          value: text,
          onChange: (e) => setText(e.target.value),
          onCompositionStart: () => { composing.current = true; },
          onCompositionEnd: () => { composing.current = false; },
          // 日本語の変換を決めるEnterでは、回答を決定しない
          onKeyDown: (e) => { if (e.key === "Enter" && (composing.current || e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault(); },
        }),
        h("button", { className: "done", id: "submit", type: "submit", disabled: phase !== "play" || blank }, "決定")),
      len > 20 && h("p", { className: `count ${len > MAX ? "over" : ""}` }, `${len}/${MAX}文字`, len > MAX ? "（はみ出た分はカットされます）" : ""));
  }

  // 保存: iPhone・iPadは共有メニュー（「画像を保存」がある）。Androidやパソコンはダウンロード
  // 共有: スマホなら共有メニューで、Xなどに画像つきで送れる
  const isTouch = () => matchMedia("(pointer: coarse)").matches;
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function canShareFile(file) {
    try { return isTouch() && !!navigator.canShare && navigator.canShare({ files: [file] }); } catch { return false; }
  }

  // キーボードが出たり候補の列が増えたりしたら、見えている高さを --vh に入れる（.play の高さに使う）
  if (window.visualViewport) {
    const fit = () => document.documentElement.style.setProperty("--vh", `${Math.round(visualViewport.height)}px`);
    visualViewport.addEventListener("resize", fit);
    fit();
  }

  function Result({ photo, result, onNext, onHome }) {
    const [url, setUrl] = useState(null);
    const [msg, setMsg] = useState("");
    const fileRef = useRef(null);
    const empty = !result.caption;
    const caption = useRef(empty ? pick(EMPTY_LINES) : result.caption).current;

    useEffect(() => {
      let dead = false, made = null;
      (async () => {
        try {
          const img = await loadImg(photoSrc(photo));
          const c = await drawCard({ img, caption, empty, seconds: result.seconds, credit: photo.credit, isArt: photo.org === "met" });
          c.toBlob((b) => {
            if (dead || !b) return;
            fileRef.current = new File([b], "8秒大喜利.png", { type: "image/png" });
            made = URL.createObjectURL(b);
            setUrl(made);
          }, "image/png");
        } catch { if (!dead) setMsg("画像を作れませんでした。もう一度ためしてください。"); }
      })();
      return () => { dead = true; if (made) URL.revokeObjectURL(made); };
    }, []);

    const post = `${empty ? "8秒で何も出なかった" : `「${caption}」`}\n#8秒大喜利`;
    const share = `https://x.com/intent/post?${new URLSearchParams({ text: post, url: PAGE_URL })}`;
    const save = async () => {
      const f = fileRef.current;
      if (!f) return;
      setMsg("");
      track("share", { method: "save" });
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
      track("share", { method: "share_sheet" });
      try { await navigator.share({ files: [f], text: post }); }
      catch (e) { if (!e || e.name !== "AbortError") setMsg("共有できませんでした。画像を保存して、投稿画面で添付してください。"); }
    };


    return h("main", { className: "over" },
      h(HomeButton),
      h("h1", { className: "result" }, empty ? "8秒、無言。" : "できあがり"),
      h("div", { className: "made" },
        url ? h("img", { src: url, alt: `写真と「${caption}」の一言を合わせた画像` }) : h("div", { className: "wait" }, "画像を作っています…")),
      h("div", { className: "actions" },
        url && canShareFile(fileRef.current) && h("button", { className: "btn", id: "share-img", onClick: shareImage }, "画像つきで共有（Xなど）"),
        h("button", { className: "btn", id: "save", onClick: save, disabled: !url }, "画像を保存"),
        h("a", { className: "btn x", id: "share-x", href: share, target: "_blank", rel: "noopener noreferrer",
          onClick: () => track("share", { method: "x" }) }, "Xに投稿する"),
        msg && h("p", { className: "msg", role: "status" }, msg),
        h("p", { className: "hint" }, canShareFile(fileRef.current) ? "「Xに投稿する」では画像が付かないので、保存した画像を添付してください。" : "Xには画像を自動で付けられません。保存した画像を、投稿画面で添付してください。"),
        h("button", { className: "btn next", id: "next", onClick: onNext }, "次の1枚へ"),
        h("button", { className: "btn ghost", id: "home", onClick: onHome }, "最初の画面へ")));
  }

  function App() {
    const [screen, setScreen] = useState("title");
    const deck = useRef(shuffle(PHOTOS));
    const [idx, setIdx] = useState(0);
    const [round, setRound] = useState(0);
    const [result, setResult] = useState(null);

    // 次の写真を先に読み込んでおく
    useEffect(() => { loadImg(photoSrc(deck.current[(idx + 1) % deck.current.length])).catch(() => {}); }, [idx]);

    const photo = deck.current[idx];
    const play = () => { track("game_start", {}); setRound((r) => r + 1); setScreen("play"); };
    // 1周したら混ぜ直す。混ぜ直しても、同じ写真が続かないようにする
    const next = () => {
      let n = idx + 1;
      if (n >= deck.current.length) {
        const last = deck.current[deck.current.length - 1];
        const d = shuffle(PHOTOS);
        if (d[0] === last) d.push(d.shift());
        deck.current = d;
        n = 0;
      }
      setIdx(n);
      play();
    };
    const done = useCallback((r) => { track("game_end", {}); setResult(r); setScreen("result"); }, []);

    return h(Fragment, null,
      screen === "title" && h(Title, { onStart: play }),
      screen === "play" && h(Play, { key: round, photo, onDone: done }),
      screen === "result" && h(Result, { key: round, photo, result, onNext: next, onHome: () => setScreen("title") }),
      screen !== "play" && h("footer", null,
        screen !== "title" && h("p", null,
          photo.org === "met" ? "絵：メトロポリタン美術館のパブリックドメイン作品（"
            : ["写真：", photo.org === "ars" ? "米国農務省 農業研究局（USDA ARS）" : "米国魚類野生生物局（USFWS）", "のパブリックドメイン写真（"],
          h("a", { href: photo.page, target: "_blank", rel: "noopener noreferrer" }, "出典"), "）"),
        h("p", null, h("a", { href: "credits.html" }, "写真と絵の出典一覧"), "　", h("a", { href: "../privacy/" }, "プライバシーポリシー"))));
  }

  ReactDOMClient.createRoot(document.getElementById("root")).render(h(App));
})();
