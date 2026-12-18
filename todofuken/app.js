// 8秒都道府県当て（React）。作りは ../kokki/app.js と同じ
// ビルド不要。JSXの代わりに h(タグ, 属性, 中身...) で書いている。
// React本体は ../vendor/react.js、形とヒントは prefs.js。
(() => {
  const { useState, useEffect, useRef, useCallback, createElement: h } = React;
  const PREFS = window.PREFS;
  const LIMIT = 8000; // 1問の制限時間（ミリ秒）
  const BEST_KEY = "8byou-todofuken-best"; // 自己ベストの保存名（変えると記録が消える）
  const HASHTAGS = "8秒都道府県当て,8秒ラボ";
  // アクセス解析（../ga.js）。読み込めなくてもゲームは動く
  const track = (name, params) => { try { window.track(name, { game: "todofuken", ...params }); } catch {} };

  const MODES = {
    normal: { label: "ふつう", sub: "形を見て都道府県を答える", ask: "この形はどこ？" },
    hard: { label: "激ムズ", sub: "3つの名物から都道府県を答える", ask: "この3つがそろうのはどこ？" },
  };

  const Shape = ({ pref, label }) =>
    h("svg", { className: "shape", viewBox: "-6 -6 412 312", role: "img", "aria-label": label },
      h("path", { d: pref.shape, fill: "currentColor", stroke: "currentColor", strokeWidth: 1.5, strokeLinejoin: "round" }));
  const Hints = ({ list }) => h("ul", { className: "hints" }, list.map((x) => h("li", { key: x }, x)));

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // 選択肢は近い県から選ぶ。激ムズでは、ヒントが2つ以上当てはまる県を選択肢に入れない
  function makeQuestion(answer) {
    const hints = shuffle(answer.hints).slice(0, 3);
    const others = shuffle(answer.near.filter((n) => hints.filter((x) => x[1].includes(n)).length < 2)).slice(0, 3);
    return { answer, hints: hints.map((x) => x[0]), options: shuffle([answer.name, ...others]) };
  }

  function loadBest() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY) || "{}") || {}; } catch { return {}; }
  }
  function saveBest(best) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch {}
  }

  function shareUrl(text) {
    const q = new URLSearchParams({
      text: text + "\n",
      url: new URL("./", location.href).href, // 独自ドメインに変えても自動で合う
      hashtags: HASHTAGS,
    });
    return `https://x.com/intent/post?${q}`;
  }

  // 左上のホームボタン（8秒ラボのトップへ戻る）。全画面で同じ位置に出す
  function HomeButton() {
    return h("a", { className: "homebtn", href: "../" },
      h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("path", { d: "M12 3 2.5 11.2h2.7V20h5.3v-5.5h3V20h5.3v-8.8h2.7z", fill: "currentColor" })),
      "ホーム");
  }

  function Title({ best, onStart }) {
    return h("main", { className: "title" },
      h(HomeButton),
      h("h1", { className: "logo", "aria-label": "8秒都道府県当て" },
        h("img", { className: "mark", src: "../mark.svg", alt: "" }),
        h("span", { "aria-hidden": "true" }, h("span", { className: "byou" }, "秒"), h("span", { className: "name" }, "都道府県当て"))),
      h("ul", { className: "guide" },
        h("li", null, "形とヒントを見逃さないこと。"),
        h("li", null, "8秒以内に、4つから答えを選ぶこと。"),
        h("li", null, "間違えたら、最初からやり直すこと。"),
        h("li", null, "連続で正解して、記録をのばすこと。")),
      h("div", { className: "modes" },
        Object.entries(MODES).map(([id, m]) =>
          h("button", { key: id, id: `start-${id}`, className: `mode ${id}`, onClick: () => onStart(id) },
            h("b", null, m.label),
            h("span", null, m.sub),
            h("small", null, `自己ベスト ${best[id] || 0}問`)))));
  }

  function Play({ mode, onEnd }) {
    const m = MODES[mode];
    const deck = useRef(null);
    if (!deck.current) deck.current = shuffle(PREFS);
    const [index, setIndex] = useState(0);
    const [question, setQuestion] = useState(() => makeQuestion(deck.current[0]));
    const [streak, setStreak] = useState(0);
    const [left, setLeft] = useState(LIMIT);
    const [chosen, setChosen] = useState(null); // 選んだ県の名前、または "timeout"
    const startedAt = useRef(performance.now());
    const locked = useRef(false); // 回答後の連打を防ぐ

    const answer = useCallback((code) => {
      if (locked.current) return;
      locked.current = true;
      setChosen(code);
      if (code === question.answer.name) {
        const total = streak + 1;
        setStreak(total);
        setTimeout(() => {
          const next = index + 1;
          if (next >= deck.current.length) {
            onEnd({ streak: total, cleared: true, missed: null, chose: null });
            return;
          }
          setIndex(next);
          setQuestion(makeQuestion(deck.current[next]));
          setChosen(null);
          setLeft(LIMIT);
          startedAt.current = performance.now();
          locked.current = false;
        }, 450);
      } else {
        const chose = code === "timeout" ? null : code;
        setTimeout(() => onEnd({ streak, cleared: false, missed: question.answer, hints: question.hints, chose }), 1300);
      }
    }, [question, streak, index, onEnd]);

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
    }, [question, answer]);

    const sec = Math.ceil(left / 1000);
    const low = sec <= 3 ? "low" : "";
    const state = chosen == null ? "" : chosen === question.answer.name ? "ok" : "ng";
    return h("main", { className: `play ${state}` },
      h("header", { className: "bar" },
        h("span", { className: "left" }, h(HomeButton), h("span", { className: "tag" }, m.label)),
        h("span", { className: "streak" }, h("b", null, streak), "問連続")),
      h("div", { className: "flagbox" },
        mode === "hard" ? h(Hints, { list: question.hints }) : h(Shape, { pref: question.answer, label: "出題中の都道府県の形" }),
        state === "ok" && h("div", { className: "stamp okst" }, "正解"),
        state === "ng" && h("div", { className: "stamp ngst" }, chosen === "timeout" ? "時間切れ" : "ざんねん")),
      h("div", { className: "timer", "aria-label": `残り${sec}秒` },
        h("div", { className: "track" },
          h("div", { className: `fill ${low}`, style: { width: `${(left / LIMIT) * 100}%` } })),
        h("span", { className: `sec ${low}` }, sec)),
      h("p", { className: "ask" }, m.ask),
      h("div", { className: "opts" },
        question.options.map((name) => {
          let cls = "opt";
          if (chosen != null) cls += name === question.answer.name ? " right" : name === chosen ? " wrong" : " dim";
          return h("button", { key: name, className: cls, disabled: chosen != null, onClick: () => answer(name) }, name);
        })));
  }

  // 解説ページがある都道府県（ページを足したら、ここにも足す）
  const PAGES = { "北海道": "hokkaido", "青森県": "aomori", "岩手県": "iwate", "宮城県": "miyagi", "秋田県": "akita", "山形県": "yamagata", "福島県": "fukushima", "茨城県": "ibaraki", "栃木県": "tochigi", "群馬県": "gunma", "埼玉県": "saitama", "千葉県": "chiba", "東京都": "tokyo", "神奈川県": "kanagawa", "新潟県": "niigata", "富山県": "toyama", "石川県": "ishikawa", "福井県": "fukui", "山梨県": "yamanashi", "長野県": "nagano", "岐阜県": "gifu", "静岡県": "shizuoka", "愛知県": "aichi", "三重県": "mie", "滋賀県": "shiga", "京都府": "kyoto", "大阪府": "osaka", "兵庫県": "hyogo", "奈良県": "nara", "和歌山県": "wakayama", "鳥取県": "tottori", "島根県": "shimane", "岡山県": "okayama", "広島県": "hiroshima", "山口県": "yamaguchi", "徳島県": "tokushima", "香川県": "kagawa", "愛媛県": "ehime", "高知県": "kochi", "福岡県": "fukuoka", "佐賀県": "saga", "長崎県": "nagasaki", "熊本県": "kumamoto", "大分県": "oita", "宮崎県": "miyazaki", "鹿児島県": "kagoshima", "沖縄県": "okinawa" };

  function Result({ mode, result, best, isNew, onRetry, onHome }) {
    const m = MODES[mode];
    const name = mode === "hard" ? "都道府県当て（激ムズ）" : "都道府県当て";
    const score = result.cleared ? `全${result.streak}問クリア！` : `${result.streak}問連続！`;
    const text = `${name} ${score}`;
    return h("main", { className: "over" },
      h(HomeButton),
      h("h1", { className: "result" }, h("span", null, "都道府県当て"), mode === "hard" && h("span", null, "（激ムズ）"), " ", h("span", null, score)),
      isNew && h("p", { className: "newbest" }, "自己ベスト更新"),
      h("p", { className: "bestline" }, `${m.label}モードの自己ベスト ${best[mode] || 0}問`),
      result.missed && h("div", { className: "missed" },
        h(Shape, { pref: result.missed, label: `${result.missed.name}の形` }),
        h("div", null,
          h("small", null, result.chose ? `${result.chose} を選びました` : "時間切れでした"),
          h("p", null, "正解は ", h("b", null, result.missed.name)),
          mode === "hard" && h("small", null, result.hints.map((x, i) => h("span", { key: x }, (i ? "・" : "") + x))))),
      result.missed && PAGES[result.missed.name] && h("a", { className: "btn", id: "learn", href: `${PAGES[result.missed.name]}/` }, `${result.missed.name}をもっと知る`),
      h("div", { className: "actions" },
        h("a", { className: "btn x", id: "share-x", href: shareUrl(text), target: "_blank", rel: "noopener noreferrer",
          onClick: () => track("share", { mode, streak: result.streak, method: "x" }) }, "Xでシェアする"),
        h("button", { className: "btn", id: "retry", onClick: onRetry }, "もう一回"),
        h("button", { className: "btn ghost", id: "home", onClick: onHome }, "モードを選ぶ")));
  }

  function App() {
    const [screen, setScreen] = useState("title");
    const [mode, setMode] = useState("normal");
    const [result, setResult] = useState(null);
    const [best, setBest] = useState(loadBest);
    const [isNew, setIsNew] = useState(false);
    const [round, setRound] = useState(0);

    const start = (id) => { track("game_start", { mode: id }); setMode(id); setRound((n) => n + 1); setScreen("play"); };
    const end = useCallback((r) => {
      track("game_end", { mode, streak: r.streak });
      const updated = r.streak > (best[mode] || 0);
      setResult(r);
      setIsNew(updated);
      if (updated) {
        const next = { ...best, [mode]: r.streak };
        saveBest(next);
        setBest(next);
      }
      setScreen("over");
    }, [mode, best]);

    return h(React.Fragment, null,
      screen === "title" && h(Title, { best, onStart: start }),
      screen === "play" && h(Play, { key: round, mode, onEnd: end }),
      screen === "over" && h(Result, { mode, result, best, isNew, onRetry: () => start(mode), onHome: () => setScreen("title") }),
      h("footer", null, "形は",
        h("a", { href: "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html", target: "_blank", rel: "noopener noreferrer" }, "国土数値情報（行政区域データ）"),
        "（国土交通省）を加工して作成。遠くの離島は省いています。",
        h("br"), h("a", { href: "shiru/" }, "47都道府県を知る（形と名物の一覧）"),
        "　", h("a", { href: "../privacy/" }, "プライバシーポリシー")));
  }

  ReactDOMClient.createRoot(document.getElementById("root")).render(h(App));
})();
