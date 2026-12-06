/* Vidrio Fiber speed test UI. Uses the LibreSpeed frontend (LGPL-3.0).
   Results stay in the browser. Email is opened as a mailto: to the address
   the visitor typed; nothing is sent or stored by this site. */
(function () {
  const SERVERS = [
    {
      "name": "Atlanta, United States (Clouvider)",
      "server": "https://atl.speedtest.clouvider.net/backend",
      "dlURL": "garbage.php",
      "ulURL": "empty.php",
      "pingURL": "empty.php",
      "getIpURL": "getIP.php"
    },
    {
      "name": "Chicago, USA (Sharktech)",
      "server": "https://chispeed.sharktech.net",
      "dlURL": "backend/garbage.php",
      "ulURL": "backend/empty.php",
      "pingURL": "backend/empty.php",
      "getIpURL": "backend/getIP.php"
    },
    {
      "name": "Denver, USA (Sharktech)",
      "server": "https://denspeed.sharktech.net",
      "dlURL": "backend/garbage.php",
      "ulURL": "backend/empty.php",
      "pingURL": "backend/empty.php",
      "getIpURL": "backend/getIP.php"
    },
    {
      "name": "Detroit, Michigan (RackGenius)",
      "server": "https://librespeed-dtw.rackgenius.com",
      "dlURL": "backend/garbage.php",
      "ulURL": "backend/empty.php",
      "pingURL": "backend/empty.php",
      "getIpURL": "backend/getIP.php"
    },
    {
      "name": "Grand Rapids, Michigan (RackGenius)",
      "server": "https://mispeed.rackgenius.com/",
      "dlURL": "backend/garbage.php",
      "ulURL": "backend/empty.php",
      "pingURL": "backend/empty.php",
      "getIpURL": "backend/getIP.php"
    },
    {
      "name": "Las Vegas, USA (Sharktech)",
      "server": "https://lasspeed.sharktech.net",
      "dlURL": "backend/garbage.php",
      "ulURL": "backend/empty.php",
      "pingURL": "backend/empty.php",
      "getIpURL": "backend/getIP.php"
    },
    {
      "name": "Los Angeles, United States (1) (Clouvider)",
      "server": "https://la.speedtest.clouvider.net/backend",
      "dlURL": "garbage.php",
      "ulURL": "empty.php",
      "pingURL": "empty.php",
      "getIpURL": "getIP.php"
    },
    {
      "name": "Los Angeles, USA (Sharktech)",
      "server": "https://laxspeed.sharktech.net",
      "dlURL": "backend/garbage.php",
      "ulURL": "backend/empty.php",
      "pingURL": "backend/empty.php",
      "getIpURL": "backend/getIP.php"
    },
    {
      "name": "New York, United States (2) (Clouvider)",
      "server": "https://nyc.speedtest.clouvider.net/backend",
      "dlURL": "garbage.php",
      "ulURL": "empty.php",
      "pingURL": "empty.php",
      "getIpURL": "getIP.php"
    }
  ];

  const $ = function (id) { return document.getElementById(id); };
  const startBtn = $("sp-start");
  const statusEl = $("sp-status");
  const shareEl = $("sp-share");
  const mailLink = $("sp-mail");
  const emailInput = $("sp-email");
  const copyBtn = $("sp-copy");
  const mailNote = $("sp-mail-note");
  if (!startBtn || typeof Speedtest !== "function") return;

  let last = { dl: "", ul: "", ping: "" };
  let finishedAt = null;
  let running = false;

  function fmt(value, fallback) {
    if (value === null || value === undefined || value === "" || value === "Fail") return fallback;
    return String(value);
  }
  function resultsText() {
    const when = (finishedAt || new Date()).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" });
    const url = location.href.split("#")[0];
    return (
      "Download: " + fmt(last.dl, "n/a") + " Mbps\n" +
      "Upload: " + fmt(last.ul, "n/a") + " Mbps\n" +
      "Ping: " + fmt(last.ping, "n/a") + " ms\n" +
      "Date: " + when + "\n" +
      "URL: " + url
    );
  }
  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  function mailHref(email) {
    return "mailto:" + encodeURIComponent(email) +
      "?subject=" + encodeURIComponent("My internet speed test results") +
      "&body=" + encodeURIComponent(resultsText());
  }
  function updateMailHref() {
    const email = emailInput.value.trim();
    mailLink.href = validEmail(email) ? mailHref(email) : "#";
  }
  function setMetric(id, value, runningHint) {
    const el = $(id);
    if (!el) return;
    if (value === "" || value === undefined || value === null) {
      el.textContent = runningHint ? "…" : "—";
    } else {
      el.textContent = value;
    }
  }
  function stateLabel(data) {
    const st = data && data.testState;
    if (st === 0) return "Starting…";
    if (st === 1) return "Testing download…";
    if (st === 2) return "Testing ping…";
    if (st === 3) return "Testing upload…";
    if (st === 4) return "Test finished.";
    if (st === 5) return "Test stopped.";
    return "";
  }

  const st = new Speedtest();
  st.setParameter("mpot", true);
  st.setParameter("telemetry_level", 0);
  // Clouvider public backends return 413 for the default 20 MB chunks.
  st.setParameter("xhr_ul_blob_megabytes", 4);

  st.onupdate = function (data) {
    last.dl = data.dlStatus;
    last.ul = data.ulStatus;
    last.ping = data.pingStatus;
    setMetric("sp-dl", data.dlStatus, data.testState === 1);
    setMetric("sp-ul", data.ulStatus, data.testState === 3);
    setMetric("sp-ping", data.pingStatus, data.testState === 2);
    const label = stateLabel(data);
    if (label) statusEl.textContent = label;
  };

  st.onend = function (aborted) {
    running = false;
    startBtn.textContent = "Start test";
    startBtn.setAttribute("aria-pressed", "false");
    if (aborted) {
      statusEl.textContent = "Test stopped.";
      shareEl.hidden = true;
      return;
    }
    finishedAt = new Date();
    statusEl.textContent = "Test finished.";
    shareEl.hidden = false;
    updateMailHref();
  };

  startBtn.disabled = true;
  statusEl.textContent = "Finding a test server…";
  st.addTestPoints(SERVERS);
  st.selectServer(function (server) {
    if (!server) {
      statusEl.textContent = "Could not reach a test server. Try again later.";
      startBtn.disabled = true;
      return;
    }
    startBtn.disabled = false;
    statusEl.textContent = "Ready to start.";
  });

  startBtn.addEventListener("click", function () {
    if (running) {
      st.abort();
      return;
    }
    shareEl.hidden = true;
    mailNote.textContent = "";
    last = { dl: "", ul: "", ping: "" };
    finishedAt = null;
    setMetric("sp-dl", "", false);
    setMetric("sp-ul", "", false);
    setMetric("sp-ping", "", false);
    $("sp-dl").textContent = "—";
    $("sp-ul").textContent = "—";
    $("sp-ping").textContent = "—";
    running = true;
    startBtn.textContent = "Stop test";
    startBtn.setAttribute("aria-pressed", "true");
    statusEl.textContent = "Starting…";
    st.start();
  });

  emailInput.addEventListener("input", function () {
    mailNote.textContent = "";
    updateMailHref();
  });

  mailLink.addEventListener("click", function (e) {
    const email = emailInput.value.trim();
    if (!validEmail(email)) {
      e.preventDefault();
      mailNote.textContent = "Enter an email address first.";
      emailInput.focus();
      return;
    }
    if (!last.dl && !last.ul && !last.ping) {
      e.preventDefault();
      mailNote.textContent = "Run a test first.";
      return;
    }
    mailLink.href = mailHref(email);
  });

  copyBtn.addEventListener("click", function () {
    const text = resultsText();
    const done = function () {
      mailNote.textContent = "Results copied.";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text, done);
      });
    } else {
      fallbackCopy(text, done);
    }
  });

  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (err) {
      mailNote.textContent = "Copy failed. You can select the results and copy them yourself.";
    }
    document.body.removeChild(ta);
  }
})();
