const CONFIG = {
  tokenAddress: "8uoMGsd6HteJPjipyjetno6aDinpSc8P6fXxsM4pump",
  dexScreenerPair: "",
  pumpFunUrl: "",
  twitter: "https://x.com/solyacoin_x",
  telegram: "https://t.me/solyacoin",
};

function isCaLive() {
  const ca = (CONFIG.tokenAddress || "").trim();
  return ca.length > 0 && ca.toUpperCase() !== "TBA";
}

function getChartId() {
  return CONFIG.dexScreenerPair || CONFIG.tokenAddress;
}

function getPumpFunUrl() {
  if (CONFIG.pumpFunUrl) return CONFIG.pumpFunUrl;
  if (isCaLive()) return `https://pump.fun/coin/${CONFIG.tokenAddress}`;
  return "";
}

function buildDexScreenerEmbedUrl(id) {
  const params = new URLSearchParams({
    embed: "1",
    loadChartSettings: "0",
    trades: "0",
    tabs: "0",
    info: "0",
    chartLeftToolbar: "0",
    chartDefaultOnMobile: "1",
    chartTheme: "dark",
    chartStyle: "1",
    chartType: "usd",
    interval: "15",
  });
  return `https://dexscreener.com/solana/${id}?${params.toString()}`;
}

function initContract() {
  const display = document.getElementById("ca-display");
  const copyBtn = document.getElementById("copy-ca");
  const toast = document.getElementById("copy-toast");
  const address = CONFIG.tokenAddress;

  display.textContent = address;
  display.classList.toggle("is-tba", !isCaLive());

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address);
      copyBtn.classList.add("copied");
      copyBtn.querySelector("span").textContent = "Copied!";
      toast.textContent = "Contract address copied!";
      toast.classList.add("show");

      setTimeout(() => {
        copyBtn.classList.remove("copied");
        copyBtn.querySelector("span").textContent = "Copy";
        toast.classList.remove("show");
      }, 2500);
    } catch {
      toast.textContent = "Copy failed — select and copy manually.";
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2500);
    }
  });
}

function initChart() {
  const iframe = document.getElementById("dexscreener-embed");
  const link = document.getElementById("dexscreener-link");
  const placeholder = document.getElementById("chart-tba");
  const wrapper = document.getElementById("chart-wrapper");

  if (!isCaLive()) {
    iframe.hidden = true;
    iframe.removeAttribute("src");
    if (placeholder) placeholder.hidden = false;
    if (wrapper) wrapper.classList.add("is-tba");
    link.href = "#contract";
    link.removeAttribute("target");
    link.removeAttribute("rel");
    link.textContent = "CA TBA — check back soon";
    return;
  }

  if (placeholder) placeholder.hidden = true;
  iframe.hidden = false;
  if (wrapper) wrapper.classList.remove("is-tba");
  const chartId = getChartId();
  iframe.src = buildDexScreenerEmbedUrl(chartId);
  link.href = `https://dexscreener.com/solana/${chartId}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Open full chart on DexScreener →";
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });

  links.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initSocialLinks() {
  const pumpUrl = getPumpFunUrl();

  document.querySelectorAll("[data-pumpfun]").forEach((el) => {
    if (pumpUrl) {
      el.href = pumpUrl;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    } else {
      el.href = "#contract";
      el.removeAttribute("target");
      el.removeAttribute("rel");
    }
  });

  document.querySelectorAll("[data-telegram]").forEach((el) => {
    el.href = CONFIG.telegram;
  });

  document.querySelectorAll("[data-twitter]").forEach((el) => {
    el.href = CONFIG.twitter;
  });
}

function initTweetEmbed() {
  const stage = document.querySelector(".tweet-stage");
  const embed = document.getElementById("tweet-embed");
  if (!stage || !embed) return;

  const markEmbedded = () => {
    if (embed.querySelector("iframe, twitter-widget")) {
      stage.classList.add("is-embedded");
      return true;
    }
    return false;
  };

  if (window.twttr && window.twttr.ready) {
    window.twttr.ready((twttr) => {
      twttr.events.bind("rendered", markEmbedded);
    });
  }

  const observer = new MutationObserver(() => {
    if (markEmbedded()) observer.disconnect();
  });
  observer.observe(embed, { childList: true, subtree: true });
  markEmbedded();
}

document.addEventListener("DOMContentLoaded", () => {
  initContract();
  initChart();
  initNav();
  initSocialLinks();
  initTweetEmbed();
});
