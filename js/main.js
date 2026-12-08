/* Shared page behavior and content rendering. */
document.addEventListener("DOMContentLoaded", () => {
  // Decorative cursor is enabled only for mouse-like pointers; touch keeps its native behavior.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const cherryCursor = document.createElement("div");
    cherryCursor.className = "cherry-cursor";
    cherryCursor.setAttribute("aria-hidden", "true");
    cherryCursor.innerHTML = `<svg viewBox="0 0 40 44" focusable="false"><path class="cherry-stem" d="M18 25C17 15 17 8 11 4M20 24C22 15 28 10 31 5"/><path class="cherry-leaf" d="M19 14C13 12 8 14 7 19c5 1 9-1 12-5Z"/><path class="cherry-leaf-vein" d="M9 17c3 0 6-1 9-3"/><ellipse class="cherry-fruit cherry-fruit-left" cx="14" cy="30" rx="9" ry="11"/><ellipse class="cherry-fruit cherry-fruit-right" cx="29" cy="31" rx="9" ry="11"/><ellipse class="cherry-shine" cx="11" cy="26" rx="2" ry="3"/><ellipse class="cherry-shine" cx="26" cy="27" rx="2" ry="3"/></svg>`;
    document.body.append(cherryCursor);

    let targetX = 0, targetY = 0, currentX = 0, currentY = 0, frame = 0;
    const moveCursor = () => {
      currentX += (targetX - currentX) * 0.32;
      currentY += (targetY - currentY) * 0.32;
      cherryCursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.2) frame = requestAnimationFrame(moveCursor);
      else frame = 0;
    };
    document.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX - 4;
      targetY = event.clientY - 3;
      cherryCursor.classList.add("is-visible");
      if (!frame) frame = requestAnimationFrame(moveCursor);
    });
    document.addEventListener("pointerover", event => {
      const target = event.target instanceof Element ? event.target : null;
      cherryCursor.classList.toggle("is-pointer", Boolean(target?.closest("a, button, [role='button'], input[type='button'], input[type='submit'], summary, label")));
      cherryCursor.classList.toggle("is-text", Boolean(target?.closest("p, h1, h2, h3, h4, li, blockquote, .project-tools, [contenteditable='true'], input:not([type='button']):not([type='submit']), textarea")) && !target?.closest("a, button, [role='button']"));
    });
    document.addEventListener("pointerleave", () => cherryCursor.classList.remove("is-visible"));
    document.addEventListener("pointerenter", () => cherryCursor.classList.add("is-visible"));
  }

  const content = window.siteContent;
  if (!content) return;
  document.querySelectorAll("[data-content]").forEach(el => {
    const value = content[el.dataset.content];
    if (value) el.textContent = value;
  });
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  document.querySelectorAll("[data-github]").forEach(el => {
    if (content.githubUrl && content.githubUrl !== "#") { el.href = content.githubUrl; el.target = "_blank"; el.rel = "noopener noreferrer"; }
    else { el.href = "#"; el.addEventListener("click", e => { e.preventDefault(); alert("Add your GitHub profile link in js/content.js."); }); }
  });

  const toggle = document.querySelector(".menu-toggle"), links = document.querySelector(".nav-links");
  if (toggle && links) toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open)); toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    links.classList.toggle("is-open", open);
  });

  const personalCards = document.querySelector("[data-personal-cards]");
  if (personalCards && content.personalDetails) {
    const hobbyCards = content.personalDetails.hobbies.map(item => `<article class="about-personal-card"><span class="about-personal-icon" aria-hidden="true">${item.icon}</span><h3>${item.title}</h3><p>${item.text}</p></article>`).join("");
    const favoriteItems = content.personalDetails.favorites.map(item => `<li><span class="favorite-icon" aria-hidden="true">${item.icon}</span><span><small>${item.label}</small><strong>${item.value}</strong></span></li>`).join("");
    personalCards.innerHTML = `${hobbyCards}<article class="about-personal-card favorites-card"><span class="about-personal-icon" aria-hidden="true">♡</span><h3>My Favorites</h3><ul class="favorite-list">${favoriteItems}</ul></article>`;
  }

  const interests = document.querySelector("[data-interests]");
  if (interests) interests.innerHTML = content.interests.map((item, i) => `<article class="interest-card"><span class="interest-icon icon-${i + 1}" aria-hidden="true">${item.icon}</span><h3>${item.title}</h3><p>${item.text}</p></article>`).join("");
  const previews = document.querySelector("[data-project-previews]");
  if (previews) previews.innerHTML = content.projects.map(project => `<a class="preview-card tone-${project.tone}" href="projects.html"><span>${project.label}</span><h3>${project.title}</h3><p>${project.subtitle}</p><b aria-hidden="true">↗</b></a>`).join("");
  const projectList = document.querySelector("[data-project-list]");
  if (projectList) projectList.innerHTML = content.projects.map(project => {
    let videoUrl = "", videoId = "";
    try {
      const parsed = new URL(project.videoUrl);
      if (parsed.protocol === "https:") {
        if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(parsed.hostname)) videoId = parsed.searchParams.get("v") || parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] || "";
        else if (parsed.hostname === "youtu.be") videoId = parsed.pathname.slice(1).split("/")[0];
        if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) videoUrl = parsed.href;
      }
    } catch { /* Keep the editable placeholder when no valid YouTube URL is set. */ }
    const ready = Boolean(videoUrl);
    const embedUrl = ready ? `https://www.youtube.com/embed/${encodeURIComponent(videoId)}` : "";
    return `<article class="project-card"><div class="project-media">${ready ? `<div class="project-video tone-${project.tone}"><iframe src="${embedUrl}" title="${project.title} video player" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe><span class="play-button" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.8c0-.8.9-1.3 1.6-.9l9.2 5.3a1 1 0 0 1 0 1.7l-9.2 5.3c-.7.4-1.6-.1-1.6-.9z"/></svg></span><span class="project-count">${project.label}</span></div>` : `<div class="project-video tone-${project.tone} is-placeholder"><span class="video-placeholder-copy">Add the YouTube URL in <code>js/content.js</code></span><span class="project-count">${project.label}</span></div>`}${ready ? `<a class="project-youtube-link" href="${videoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${project.title} on YouTube (opens in a new tab)">Watch ${project.title} on YouTube <span aria-hidden="true">↗</span></a>` : `<span class="project-youtube-link is-placeholder">YouTube link placeholder</span>`}</div><div class="project-copy"><p class="eyebrow">${project.subtitle}</p><h2>${project.title}</h2><p>${project.description}</p><div class="project-tools">${project.tools}</div><span class="project-edit-hint">Edit this card in <code>js/content.js</code></span></div></article>`;
  }).join("");
});
