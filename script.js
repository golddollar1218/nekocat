const CONFIG = {
  tokenAddress: "5Eq2WQs8D9oz3qH8R4AaeAftafM1wLEgJ1bM98bXpump",
  dexScreenerPair: "",
  pumpFunUrl: "",
  twitter: "https://x.com/nekocatsol_x",
  telegram: "https://t.me/nekocatsol_group",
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

function initEmbeds() {
  document.querySelectorAll(".embed-stage").forEach((stage) => {
    const frame = stage.querySelector(".embed-frame");
    if (!frame) return;

    const markEmbedded = () => {
      if (frame.querySelector("iframe, twitter-widget")) {
        stage.classList.add("is-embedded");
        return true;
      }
      return false;
    };

    const observer = new MutationObserver(() => {
      if (markEmbedded()) observer.disconnect();
    });
    observer.observe(frame, { childList: true, subtree: true });
    markEmbedded();
  });

  if (window.twttr && window.twttr.ready) {
    window.twttr.ready((twttr) => {
      twttr.events.bind("rendered", () => {
        document.querySelector("[data-embed='x']")?.classList.add("is-embedded");
      });
    });
  }

  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
  }

  window.addEventListener("load", () => {
    if (window.instgrm && window.instgrm.Embeds) {
      window.instgrm.Embeds.process();
    }
  });
}

function initPaws() {
  const layer = document.getElementById("paw-layer");
  if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const pawSvg = `
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      <ellipse cx="50" cy="70" rx="23" ry="18"/>
      <ellipse cx="20" cy="38" rx="11" ry="14" transform="rotate(-20 20 38)"/>
      <ellipse cx="39" cy="22" rx="11" ry="14" transform="rotate(-7 39 22)"/>
      <ellipse cx="61" cy="22" rx="11" ry="14" transform="rotate(7 61 22)"/>
      <ellipse cx="80" cy="38" rx="11" ry="14" transform="rotate(20 80 38)"/>
    </svg>
  `;

  const stamp = (clientX, clientY, options = {}) => {
    const el = document.createElement("span");
    el.className = "paw-stamp" + (options.walk ? " is-walk" : "");
    el.style.setProperty("--x", `${clientX}px`);
    el.style.setProperty("--y", `${clientY}px`);
    el.style.setProperty("--rot", `${options.rot ?? (Math.random() * 50 - 25)}deg`);
    el.style.setProperty("--paw-size", `${options.size ?? 42}px`);
    el.style.setProperty("--paw-life", `${options.life ?? 1.4}s`);
    el.innerHTML = pawSvg;
    layer.appendChild(el);
    window.setTimeout(() => el.remove(), (options.life ?? 1.4) * 1000 + 80);
  };

  document.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a, button, input, textarea, iframe, .embed-stage, .nav-toggle, .rail")) return;
    stamp(event.clientX, event.clientY, {
      size: 40 + Math.random() * 14,
      rot: Math.random() * 70 - 35,
    });
  });

  let lastX = 0;
  let lastY = 0;
  let leftStep = true;
  document.addEventListener("pointermove", (event) => {
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    if (dx * dx + dy * dy < 7800) return;

    const angle = Math.atan2(dy, dx);
    const side = leftStep ? -1 : 1;
    const offset = 11;
    stamp(
      event.clientX + Math.cos(angle + Math.PI / 2) * offset * side,
      event.clientY + Math.sin(angle + Math.PI / 2) * offset * side,
      {
        walk: true,
        size: 28 + Math.random() * 8,
        rot: (angle * 180) / Math.PI + 90,
        life: 1.15,
      }
    );
    leftStep = !leftStep;
    lastX = event.clientX;
    lastY = event.clientY;
  });

  const walkAcross = () => {
    const fromLeft = Math.random() > 0.5;
    const y = 120 + Math.random() * (window.innerHeight - 220);
    const startX = fromLeft ? -40 : window.innerWidth + 40;
    const endX = fromLeft ? window.innerWidth + 40 : -40;
    const steps = 9 + Math.floor(Math.random() * 4);
    const angle = Math.atan2(0, endX - startX);
    const rot = (angle * 180) / Math.PI + 90;

    for (let i = 0; i < steps; i += 1) {
      window.setTimeout(() => {
        const t = i / (steps - 1);
        const x = startX + (endX - startX) * t;
        const bob = Math.sin(i * 0.9) * 10;
        const side = i % 2 === 0 ? -12 : 12;
        stamp(x, y + bob + side * 0.35, {
          walk: true,
          size: 30 + (i % 2) * 4,
          rot: rot + (i % 2 === 0 ? -8 : 8),
          life: 1.8,
        });
      }, i * 220);
    }
  };

  window.setTimeout(walkAcross, 900);
  window.setInterval(walkAcross, 7000);
}

document.addEventListener("DOMContentLoaded", () => {
  initContract();
  initChart();
  initNav();
  initSocialLinks();
  initEmbeds();
  initPaws();
});
