// アクセス解析（Googleアナリティクス4）。全ページ共通。
// 手元での確認中（localhost）は計測しない。ゲームからは track("イベント名", {項目}) で記録する。
(() => {
  const ID = "G-YMRENDL0MT";
  window.track = () => {};
  if (["localhost", "127.0.0.1", ""].includes(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", ID);
  window.track = (name, params) => gtag("event", name, params);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.appendChild(s);
})();
