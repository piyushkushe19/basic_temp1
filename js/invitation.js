/* ==========================================================================
   Wedding Invitation — template engine
   All copy, dates, venues, images and toggles come from data/invitation.json.
   ========================================================================== */

(function () {
  "use strict";

  var DATA_URL = "data/invitation.json";
  var data = null;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- helpers */

  function get(path) {
    return path.split(".").reduce(function (acc, key) {
      return acc == null ? undefined : acc[key];
    }, data);
  }

  function setText(path, value) {
    if (value == null) return;
    document.querySelectorAll('[data-bind="' + path + '"]').forEach(function (el) {
      el.textContent = String(value);
    });
  }

  function setHtml(path, value) {
    if (value == null) return;
    document.querySelectorAll('[data-bind-html="' + path + '"]').forEach(function (el) {
      el.innerHTML = String(value);
    });
  }

  function setAttr(selector, attr, value) {
    if (value == null) return;
    document.querySelectorAll(selector).forEach(function (el) {
      el.setAttribute(attr, String(value));
    });
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shortCouple() {
    return data.couple.brideShortName + " & " + data.couple.groomShortName;
  }

  function fullCouple() {
    return data.couple.brideName + " & " + data.couple.groomName;
  }

  /* ------------------------------------------------------------ static bind */

  function bindContent() {
    var meta = data.meta || {};
    if (meta.pageTitle) document.title = meta.pageTitle;
    setAttr('meta[name="description"]', "content", meta.description);
    setAttr('meta[property="og:title"]', "content", meta.pageTitle);
    setAttr('meta[property="og:description"]', "content", meta.description);
    setAttr('meta[name="theme-color"]', "content", meta.themeColor);

    // every simple string leaf under known blocks
    document.querySelectorAll("[data-bind]").forEach(function (el) {
      var value = get(el.getAttribute("data-bind"));
      if (value != null) el.textContent = value;
    });
    document.querySelectorAll("[data-bind-html]").forEach(function (el) {
      var key = el.getAttribute("data-bind-html");
      var value = key === "introNames"
        ? data.couple.brideShortName + "<i>&amp;</i>" + data.couple.groomShortName
        : get(key);
      if (value != null) el.innerHTML = value;
    });

    // attribute-style binds
    document.querySelectorAll("[data-href]").forEach(function (el) {
      var href = get(el.getAttribute("data-href"));
      if (href) el.setAttribute("href", href);
    });
    document.querySelectorAll("[data-img]").forEach(function (el) {
      var src = get(el.getAttribute("data-img"));
      if (src) el.setAttribute("src", src);
    });
    document.querySelectorAll("[data-alt]").forEach(function (el) {
      var alt = get(el.getAttribute("data-alt"));
      if (alt != null) el.setAttribute("alt", alt);
    });
    document.querySelectorAll("[data-srcset]").forEach(function (el) {
      var srcset = get(el.getAttribute("data-srcset"));
      if (srcset) el.setAttribute("srcset", srcset);
    });
    document.querySelectorAll("[data-sizes]").forEach(function (el) {
      var sizes = get(el.getAttribute("data-sizes"));
      if (sizes) el.setAttribute("sizes", sizes);
    });
    document.querySelectorAll("[data-datetime]").forEach(function (el) {
      var dt = get(el.getAttribute("data-datetime"));
      if (dt) el.setAttribute("datetime", dt);
    });
    document.querySelectorAll("[data-bind-placeholder]").forEach(function (el) {
      var ph = get(el.getAttribute("data-bind-placeholder"));
      if (ph != null) el.setAttribute("placeholder", ph);
    });

    // monogram accessible labels follow the couple
    document.querySelectorAll(".monogram").forEach(function (el) {
      el.setAttribute("aria-label", data.couple.brideShortName + " and " + data.couple.groomShortName);
    });

    // favicon follows the couple's monogram + theme colour
    var favicon = document.querySelector('link[rel="icon"]');
    if (favicon) {
      var monogram = (data.couple.monogramBride || "") + (data.couple.monogramGroom || "");
      var colour = (data.meta && data.meta.themeColor) || "#4A071B";
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="' + colour + '"/><circle cx="32" cy="32" r="27" fill="none" stroke="#C6A15B"/><text x="13" y="40" fill="#F7F0E4" font-family="Georgia" font-size="28">' + monogram + "</text></svg>";
      favicon.setAttribute("href", "data:image/svg+xml," + encodeURIComponent(svg));
    }

    // calendar / heading labels that mix copy and markup
    setHtml("saveTheDate.coupleLine", data.saveTheDate.coupleLine);
    setHtml("footer.creditText", data.footer.creditText);

    var messageLabel = document.querySelector('[data-bind="rsvp.messageLabel"]');
    if (messageLabel && data.rsvp.messageLabel) {
      messageLabel.textContent = data.rsvp.messageLabel.replace("{{couple}}", fullCouple());
    }
  }

  /* --------------------------------------------------------------- renderers */

  var ICONS = {
    dj: '<path d="M15 25a9 9 0 110-18 9 9 0 010 18zm0-5a4 4 0 100-8 4 4 0 000 8zm10-15v13M25 7l5-1v4l-5 1"></path><circle cx="15" cy="16" r="1"></circle>',
    concert: '<path d="M12 7v17M12 9l12-3v15M12 20c-5-1-8 1-8 4s4 4 8 1M24 17c-5-1-8 1-8 4s4 4 8 1"></path>',
    dinner: '<path d="M8 4v10M12 4v10M8 9h4M10 14v14M22 4v24M22 4c-5 4-5 12 0 14"></path>',
    breakfast: '<path d="M7 15h16v5a7 7 0 01-7 7h-2a7 7 0 01-7-7v-5zm16 2h2a3 3 0 010 6h-4M11 10c-2-2 2-3 0-6m6 6c-2-2 2-3 0-6"></path>',
    muhurtham: '<path d="M13 11a8 8 0 11-5 2M19 21a8 8 0 115-2M14 7l2-3 3 3-3 3-2-3z"></path>',
    lunch: '<path d="M7 18v-4a9 9 0 0118 0v4M7 17H4v8h5v-8H7zm18 0h3v8h-5v-8h2z"></path>'
  };

  function iconSvg(name) {
    return '<svg viewBox="0 0 32 32" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  function renderSchedules() {
    var receptionHost = document.querySelector('[data-schedule="reception"]');
    if (receptionHost) {
      receptionHost.innerHTML = (data.reception.schedule || []).map(function (row) {
        return (
          '<div class="reception-row">' +
            '<span class="reception-node" aria-hidden="true">◆</span>' +
            '<span class="reception-icon">' + iconSvg(row.icon) + "</span>" +
            '<div class="reception-event-copy">' +
              "<time>" + escapeHtml(row.time) + "</time>" +
              "<h3>" + escapeHtml(row.title) + "</h3>" +
              (row.note ? "<p>" + row.note + "</p>" : "") +
            "</div>" +
          "</div>"
        );
      }).join("");
    }

    var weddingHost = document.querySelector('[data-schedule="wedding"]');
    if (weddingHost) {
      weddingHost.innerHTML = (data.weddingCelebration.schedule || []).map(function (row) {
        return (
          '<div class="wedding-row">' +
            '<span class="wedding-node" aria-hidden="true">◆</span>' +
            '<span class="wedding-icon">' + iconSvg(row.icon) + "</span>" +
            "<div>" +
              "<time>" + escapeHtml(row.time) + "</time>" +
              "<h3>" + escapeHtml(row.title) + "</h3>" +
              (row.note ? "<p>" + escapeHtml(row.note) + "</p>" : "") +
              (row.small ? "<small>" + row.small + "</small>" : "") +
            "</div>" +
          "</div>"
        );
      }).join("");
    }
  }

  function renderStory() {
    var host = document.querySelector("[data-story-list]");
    if (!host) return;
    host.innerHTML = (data.story.chapters || []).map(function (chapter, index) {
      var side = index % 2 === 0 ? "polaroid-left" : "polaroid-right";
      var final = index === (data.story.chapters.length - 1) ? " polaroid-final" : "";
      return (
        '<div class="reveal polaroid-chapter ' + side + final + '">' +
          '<span class="polaroid-number" aria-hidden="true">' + escapeHtml(chapter.number) + "</span>" +
          '<div class="polaroid-frame">' +
            '<span class="polaroid-tape" aria-hidden="true"></span>' +
            '<img sizes="(max-width: 700px) 88vw, 520px" alt="' + escapeHtml(chapter.alt) + '" width="1200" height="1200" loading="lazy" decoding="async" src="' + escapeHtml(chapter.image) + '" />' +
            '<div class="polaroid-caption">' +
              '<span class="polaroid-index" aria-hidden="true">' + escapeHtml(chapter.number) + "</span>" +
              '<p class="eyebrow">' + escapeHtml(chapter.eyebrow) + "</p>" +
              "<h3>" + chapter.heading + "</h3>" +
            "</div>" +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function renderVenueDates() {
    var host = document.querySelector("[data-venue-dates]");
    if (!host) return;
    host.innerHTML = (data.venue.dates || []).map(function (item) {
      return "<div><strong>" + escapeHtml(item.date) + "</strong><span>" + escapeHtml(item.label) + "</span></div>";
    }).join("");
  }

  function renderChennaiInvite() {
    var host = document.querySelector("[data-chennai-invite]");
    if (!host) return;
    host.innerHTML = (data.chennaiReception.inviteLine || []).map(function (line) {
      return "<span>" + escapeHtml(line) + "</span>";
    }).join("");
  }

  function parseDate(str) {
    var parts = String(str || "").split("-").map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  function renderCalendar() {
    var grid = document.querySelector("[data-calendar-grid]");
    if (!grid) return;
    var wedding = data.wedding;
    var year = Number(wedding.year);
    var month = Number(wedding.monthIndex) - 1;
    var firstDay = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var highlights = {};
    (data.saveTheDate.highlights || []).forEach(function (item) {
      highlights[Number(item.day)] = item;
    });

    var html = ["S", "M", "T", "W", "T", "F", "S"].map(function (d) {
      return '<span class="weekday">' + d + "</span>";
    }).join("");

    for (var blank = 0; blank < firstDay; blank++) html += "<span></span>";
    for (var day = 1; day <= daysInMonth; day++) {
      var item = highlights[day];
      if (item) {
        var isWedding = Number(item.day) === Number(wedding.dayNumber);
        html +=
          '<span class="calendar-day event-day' + (isWedding ? " wedding-day" : "") + '" aria-label="' + escapeHtml(item.label) + '">' +
          day +
          (isWedding
            ? '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M47 8C12-3-5 22 9 43S59 55 55 26S14-3 5 28"></path><path d="m49 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"></path></svg>'
            : "") +
          "</span>";
      } else {
        html += '<span class="calendar-day">' + day + "</span>";
      }
    }
    grid.innerHTML = html;
    grid.setAttribute("aria-label", data.saveTheDate.month + " " + data.saveTheDate.year + " celebration dates");

    var legend = document.querySelector("[data-calendar-legend]");
    if (legend) {
      legend.innerHTML = (data.saveTheDate.highlights || []).map(function (item) {
        return item.day + " · " + escapeHtml(item.legend);
      }).join(" ");
    }
  }

  /* ------------------------------------------------------------- calendars */

  function compactDate(dateStr) {
    return String(dateStr).replace(/-/g, "");
  }

  function nextDay(dateStr) {
    var d = parseDate(dateStr);
    d.setDate(d.getDate() + 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function googleCalendarUrl(opts) {
    var params = new URLSearchParams();
    params.set("action", "TEMPLATE");
    params.set("text", opts.title);
    params.set("dates", compactDate(opts.date) + "/" + compactDate(nextDay(opts.date)));
    params.set("details", opts.details || "");
    params.set("location", opts.location || "");
    params.set("ctz", "Asia/Kolkata");
    return "https://calendar.google.com/calendar/render?" + params.toString();
  }

  function eventFor(key) {
    if (key === "reception") {
      return {
        title: data.reception.title + " — " + data.couple.brideShortName + " & " + data.couple.groomShortName,
        date: data.reception.date,
        location: data.reception.venue + ", " + data.reception.address,
        details: data.reception.schedule.map(function (r) { return r.time + " — " + r.title; }).join("\n")
      };
    }
    if (key === "chennai") {
      return {
        title: data.chennaiReception.city + " " + data.chennaiReception.titleAccent + " — " + data.couple.brideShortName + " & " + data.couple.groomShortName,
        date: data.chennaiReception.date,
        location: data.chennaiReception.venueName + ", " + data.chennaiReception.venueAddress,
        details: data.chennaiReception.time + "\n" + data.chennaiReception.dinnerLabel
      };
    }
    return {
      title: "Wedding — " + fullCouple(),
      date: data.wedding.date,
      location: data.venue.name + ", " + data.venue.address,
      details: data.weddingCelebration.schedule.map(function (r) {
        return r.time + " — " + r.title;
      }).join("\n")
    };
  }

  function bindCalendars() {
    document.querySelectorAll("[data-calendar]").forEach(function (el) {
      el.addEventListener("click", function () {
        var key = el.getAttribute("data-calendar");
        window.open(googleCalendarUrl(eventFor(key)), "_blank", "noopener,noreferrer");
      });
    });
  }

  /* ----------------------------------------------------------------- toggle */

  function applyToggles() {
    var s = data.settings || {};
    var map = [
      ["campusStory", s.showCampusStory !== false && data.campusStory.enabled !== false],
      ["scratchDate", s.showScratchDate !== false && data.scratchDate.enabled !== false],
      ["events", s.showEvents !== false],
      ["saveTheDate", data.saveTheDate.enabled !== false],
      ["story", s.showStory !== false && data.story.enabled !== false],
      ["chennaiReception", s.showChennaiReception !== false && data.chennaiReception.enabled !== false],
      ["rsvp", s.showRSVP !== false && data.rsvp.enabled !== false]
    ];
    map.forEach(function (pair) {
      document.querySelectorAll('[data-section="' + pair[0] + '"]').forEach(function (el) {
        if (!pair[1]) el.hidden = true;
      });
    });

    document.querySelectorAll("[data-chapter]").forEach(function (el) {
      var key = el.getAttribute("data-chapter");
      var source = key === "reception" ? data.reception : data.weddingCelebration;
      if (source.enabled === false) el.hidden = true;
    });

    var countdown = document.querySelector("[data-countdown]");
    if (countdown && (s.showCountdown === false || data.wedding.countdownEnabled === false)) {
      countdown.hidden = true;
    }

    var mapHost = document.querySelector("[data-map]");
    if (mapHost) {
      if (s.showMap && data.venue.mapEmbedUrl) {
        mapHost.hidden = false;
        mapHost.innerHTML = '<iframe src="' + escapeHtml(data.venue.mapEmbedUrl) + '" title="' + escapeHtml(data.venue.name) + ' map" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>';
      } else {
        mapHost.hidden = true;
      }
    }

    if (s.showMusic === false) {
      var music = document.querySelector(".music-control");
      if (music) music.hidden = true;
    }
  }

  /* ------------------------------------------------------------- animations */

  function setupObservers() {
    var sections = document.querySelectorAll(".motion-section");
    var reveals = document.querySelectorAll(".reveal");

    if (reduceMotion || !("IntersectionObserver" in window)) {
      sections.forEach(function (el) { el.classList.add("section-in-view"); });
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("section-in-view");
          sectionObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.09, rootMargin: "0px 0px -8%" });
    sections.forEach(function (el) { sectionObserver.observe(el); });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------------- intro */

  function setupOpener() {
    var opener = document.querySelector(".luxury-opener");
    var shell = document.querySelector(".site-shell");
    var seal = document.querySelector(".luxury-seal");
    var skip = document.querySelector(".luxury-skip");
    if (!opener || !shell) return;

    var opened = false;

    function open() {
      if (opened) return;
      opened = true;
      opener.classList.add("opening");
      window.setTimeout(function () {
        opener.hidden = true;
        shell.classList.add("invitation-open");
        shell.removeAttribute("inert");
        startMusic();
        var heading = document.getElementById("hero-heading");
        if (heading) heading.focus({ preventScroll: true });
      }, reduceMotion ? 30 : 820);
    }

    if (seal) seal.addEventListener("click", open);
    if (skip) skip.addEventListener("click", open);

    opener.addEventListener("keydown", function (event) {
      if (event.key === "Escape") open();
      if (event.key !== "Tab") return;
      var buttons = Array.prototype.slice.call(opener.querySelectorAll("button"));
      if (!buttons.length) return;
      var first = buttons[0];
      var last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    // The seal breathes; focus it for keyboard visitors.
    if (seal) seal.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------- music */

  var audio = null;

  function startMusic() {
    if (!audio) return;
    if (data.settings && data.settings.showMusic === false) return;
    audio.play().then(function () {
      setMusicState(true);
    }).catch(function () {
      setMusicState(false);
    });
  }

  function setMusicState(playing) {
    var button = document.querySelector(".music-control");
    if (!button) return;
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
  }

  function setupMusic() {
    audio = document.querySelector("[data-music]");
    var button = document.querySelector(".music-control");
    if (!audio || !button) return;
    var src = data.media && data.media.backgroundMusic;
    if (src) audio.src = src;

    if (data.settings && data.settings.showMusic === false) {
      button.hidden = true;
      return;
    }

    button.addEventListener("click", function () {
      if (audio.paused) {
        audio.play().then(function () { setMusicState(true); }).catch(function () {});
      } else {
        audio.pause();
        setMusicState(false);
      }
    });
    audio.addEventListener("pause", function () { setMusicState(false); });
    audio.addEventListener("play", function () { setMusicState(true); });
  }

  /* ----------------------------------------------------------- scratch card */

  function setupScratch() {
    var card = document.querySelector(".scratch-card");
    var canvas = card && card.querySelector("canvas");
    if (!card || !canvas || !canvas.getContext) return;

    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    var drawing = false;
    var lastPoint = null;
    var moves = 0;
    var finished = false;
    var words = (data.scratchDate.canvasText || ["S C R A T C H", "T O   R E V E A L"]);

    function paint() {
      var w = canvas.clientWidth || 266;
      var h = canvas.clientHeight || 264;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";

      var gold = ctx.createLinearGradient(0, 0, w, h);
      gold.addColorStop(0, "#d7b06c");
      gold.addColorStop(0.42, "#edcf91");
      gold.addColorStop(0.72, "#c8974c");
      gold.addColorStop(1, "#e1bd78");
      ctx.fillStyle = gold;
      ctx.fillRect(0, 0, w, h);

      for (var i = 0; i < 1800; i++) {
        ctx.fillStyle = i % 2 ? "rgba(255,246,210,.2)" : "rgba(105,62,16,.08)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }

      ctx.strokeStyle = "rgba(91,35,33,.38)";
      ctx.lineWidth = 1;
      ctx.strokeRect(14, 14, w - 28, h - 28);

      ctx.fillStyle = "#651227";
      ctx.textAlign = "center";
      ctx.font = Math.max(24, w * 0.11) + "px Georgia";
      ctx.fillText("♡", w / 2, h * 0.38);
      ctx.font = "500 " + Math.max(9, w * 0.038) + "px Georgia";
      ctx.fillText(words[0], w / 2, h * 0.58);
      ctx.fillText(words[1], w / 2, h * 0.71);
    }

    function progress() {
      var frame = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      var clear = 0;
      var total = 0;
      for (var i = 3; i < frame.length; i += 40) {
        total++;
        if (frame[i] < 24) clear++;
      }
      return total ? clear / total : 0;
    }

    function reveal() {
      if (finished) return;
      finished = true;
      card.classList.add("revealed");
      var status = card.closest(".scratch-section").querySelector(".scratch-status");
      var button = status && status.querySelector("button");
      if (button) {
        var label = document.createElement("p");
        label.className = "eyebrow";
        label.textContent = data.scratchDate.revealedLabel;
        button.replaceWith(label);
      }
    }

    function scratch(event) {
      var rect = canvas.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      ctx.globalCompositeOperation = "destination-out";
      if (lastPoint) {
        ctx.beginPath();
        ctx.lineWidth = 34;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(x + 0.01, y + 0.01);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, 17, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPoint = { x: x, y: y };
      if (++moves % 7 === 0 && progress() > 0.5) reveal();
    }

    canvas.addEventListener("pointerdown", function (event) {
      drawing = true;
      lastPoint = null;
      canvas.setPointerCapture(event.pointerId);
      scratch(event);
    });
    canvas.addEventListener("pointermove", function (event) {
      if (drawing) scratch(event);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (name) {
      canvas.addEventListener(name, function () {
        drawing = false;
        lastPoint = null;
        if (progress() > 0.5) reveal();
      });
    });

    var revealButton = document.querySelector(".scratch-status .text-button");
    if (revealButton) revealButton.addEventListener("click", reveal);

    paint();
    window.addEventListener("resize", function () {
      if (!finished) paint();
    });
  }

  /* -------------------------------------------------------------------- RSVP */

  function setupRsvp() {
    var form = document.querySelector("[data-rsvp-form]");
    if (!form) return;

    var message = form.querySelector("#message");
    var count = form.querySelector("#message-count");
    var max = data.rsvp.maxMessageLength || 500;
    message.setAttribute("maxlength", String(max));
    count.textContent = "0 / " + max;
    message.addEventListener("input", function () {
      count.textContent = message.value.length + " / " + max;
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (form.getAttribute("aria-busy") === "true") return;

      var name = form.querySelector("#guestName");
      var attendance = form.querySelector('input[name="attendance"]:checked');
      var valid = true;

      name.setAttribute("aria-invalid", "false");
      if (!name.value.trim()) {
        name.setAttribute("aria-invalid", "true");
        name.focus();
        valid = false;
      }
      if (!attendance) {
        var legend = form.querySelector(".attendance legend");
        legend.classList.add("has-error");
        valid = false;
      } else {
        form.querySelector(".attendance legend").classList.remove("has-error");
      }
      if (!valid) return;

      var payload = {
        guestName: name.value.trim(),
        attendance: attendance.value,
        message: message.value.trim(),
        submittedAt: new Date().toISOString()
      };

      form.setAttribute("aria-busy", "true");
      sendRsvp(payload, form);
    });
  }

  function sendRsvp(payload, form) {
    var method = data.rsvp.method || "local";
    var done = function () {
      form.setAttribute("aria-busy", "false");
      showRsvpThanks(payload);
    };

    if (method === "whatsapp") {
      var number = String(data.contact.whatsappNumber || "").replace(/[^0-9]/g, "");
      var lines = [
        "RSVP — " + shortCouple(),
        "Name: " + payload.guestName,
        "Attending: " + (payload.attendance === "accept" ? "Joyfully accepts" : "Regretfully declines")
      ];
      if (payload.message) lines.push("Note: " + payload.message);
      window.open("https://wa.me/" + number + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener,noreferrer");
      done();
      return;
    }

    if (method === "endpoint" && data.rsvp.endpoint) {
      fetch(data.rsvp.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error("Request failed");
        done();
      }).catch(function () {
        form.setAttribute("aria-busy", "false");
        var note = form.querySelector(".privacy-note");
        if (note) note.textContent = "Something went wrong. Please try again or contact the hosts.";
      });
      return;
    }

    done();
  }

  function showRsvpThanks(payload) {
    var shell = document.querySelector(".rsvp-form-shell");
    var declined = payload.attendance === "decline";
    var title = data.rsvp.thankYouTitle || "Thank you!";
    var body = declined ? data.rsvp.declineThankYouMessage : data.rsvp.thankYouMessage;
    shell.innerHTML =
      '<div class="rsvp-confirmation" role="status">' +
        '<span class="rsvp-star" aria-hidden="true">✦</span>' +
        '<p class="eyebrow">' + escapeHtml(title) + "</p>" +
        "<h3>" + escapeHtml(payload.guestName) + "</h3>" +
        "<p>" + escapeHtml(body) + "</p>" +
      "</div>";
  }

  /* --------------------------------------------------------------------- run */

  function boot() {
    bindContent();
    renderSchedules();
    renderStory();
    renderVenueDates();
    renderChennaiInvite();
    renderCalendar();
    bindCalendars();
    applyToggles();
    setupObservers();
    setupOpener();
    setupMusic();
    setupScratch();
    setupRsvp();

    // Re-observe content rendered after boot.
    setupObservers();
    document.documentElement.classList.add("invitation-ready");
  }

  fetch(DATA_URL, { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("Could not load " + DATA_URL);
      return res.json();
    })
    .then(function (json) {
      data = json;
      boot();
    })
    .catch(function (error) {
      console.error("[invitation]", error);
      document.documentElement.classList.add("invitation-ready");
      var opener = document.querySelector(".luxury-opener");
      if (opener) {
        var note = document.createElement("p");
        note.className = "template-error";
        note.textContent = "Could not load data/invitation.json. Serve this folder over a local web server (see README.md).";
        opener.appendChild(note);
      }
    });
})();
