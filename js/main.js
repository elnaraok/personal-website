/* Shared page behavior and content rendering. */
document.addEventListener("DOMContentLoaded", () => {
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
    const thumb = ready ? `https://img.youtube.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg` : "";
    return `<article class="project-card"><div class="project-media"><a class="project-video tone-${project.tone}${ready ? "" : " is-placeholder"}" href="${ready ? videoUrl : "#"}" target="_blank" rel="noopener noreferrer"${ready ? "" : ' aria-disabled="true"'} aria-label="${ready ? `Watch ${project.title} on YouTube (opens in a new tab)` : `${project.title} video preview placeholder; paste its YouTube URL in js/content.js`}>${ready ? `<img src="${thumb}" data-backup-src="https://img.youtube.com/vi/${encodeURIComponent(videoId)}/0.jpg" alt="${project.alt}" loading="lazy"><span class="thumbnail-fallback" hidden><strong>Thumbnail unavailable</strong><small>YouTube did not provide an image. Check video access or your network connection.</small></span>` : `<span class="video-placeholder-copy">Paste this project's YouTube URL<br><code>js/content.js</code></span>`}<span class="play-button" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.8c0-.8.9-1.3 1.6-.9l9.2 5.3a1 1 0 0 1 0 1.7l-9.2 5.3c-.7.4-1.6.1-1.6.9z"/></svg></span><span class="project-count">${project.label}</span></a>${ready ? `<a class="project-youtube-link" href="${videoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${project.title} on YouTube (opens in a new tab)">Watch ${project.title} on YouTube <span aria-hidden="true">↗</span></a>` : `<span class="project-youtube-link is-placeholder">YouTube link placeholder</span>`}</div><div class="project-copy"><p class="eyebrow">${project.subtitle}</p><h2>${project.title}</h2><p>${project.description}</p><div class="project-tools">${project.tools}</div><span class="project-edit-hint">Edit this card in <code>js/content.js</code></span></div></article>`;
  }).join("");
  projectList?.querySelectorAll("img[data-backup-src]").forEach(img => img.addEventListener("error", () => {
    if (!img.dataset.backupTried) {
      img.dataset.backupTried = "true";
      img.src = img.dataset.backupSrc;
      return;
    }
    img.hidden = true;
    const fallback = img.nextElementSibling;
    if (fallback?.classList.contains("thumbnail-fallback")) fallback.hidden = false;
    img.closest(".project-video")?.classList.add("thumbnail-failed");
  }));
  projectList?.querySelectorAll(".project-video[aria-disabled='true']").forEach(link => link.addEventListener("click", event => event.preventDefault()));
});
