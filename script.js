const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }));
}

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalContent = document.getElementById("modal-content");

document.querySelectorAll(".read-more").forEach(button => {
  button.addEventListener("click", () => {
    modalTitle.textContent = button.dataset.title || "Selected writing";
    modalContent.textContent = button.dataset.content || "";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-close").focus();
  });
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
});
document.getElementById("year").textContent = new Date().getFullYear();


// Published writing is stored in content/writings.json and managed through /admin/.
const portfolioConfig = window.PORTFOLIO_CONFIG || {};
const categoryLabels = {
  poetry: "POETRY & PROSE",
  stories: "SHORT STORIES",
  screenwriting: "SCREENWRITING",
  articles: "ARTICLES & BLOGS"
};


function makePublishedCard(item) {
  const article = document.createElement("article");
  article.className = "card";
  if (item.featured) article.classList.add("featured");
  article.dataset.publishedId = item.id || "";

  if (item.coverImage) {
    const image = document.createElement("img");
    image.className = "cover-image";
    image.src = item.coverImage;
    image.alt = item.title || "Writing cover image";
    image.loading = "lazy";
    article.appendChild(image);
  }

  const tag = document.createElement("p");
  tag.className = "tag";
  tag.textContent = item.label || categoryLabels[item.category] || "SELECTED WRITING";

  const heading = document.createElement("h4");
  heading.textContent = item.title || "Untitled";

  const excerpt = document.createElement("p");
  excerpt.textContent = item.excerpt || "";

  const button = document.createElement("button");
  button.className = "read-more";
  button.type = "button";
  button.textContent = "Read full piece ↗";
  button.addEventListener("click", () => {
    modalTitle.textContent = item.title || "Selected writing";
    modalContent.textContent = item.body || item.excerpt || "";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-close").focus();
  });

  article.append(tag, heading, excerpt, button);
  return article;
}

async function loadPublishedWriting() {
  if (!portfolioConfig.owner || portfolioConfig.owner.startsWith("YOUR_") ||
      !portfolioConfig.repo || portfolioConfig.repo.startsWith("YOUR_")) return;

  try {
    const url = `https://raw.githubusercontent.com/${encodeURIComponent(portfolioConfig.owner)}/${encodeURIComponent(portfolioConfig.repo)}/${encodeURIComponent(portfolioConfig.branch || "main")}/${(portfolioConfig.contentPath || "content/writings.json").split("/").map(encodeURIComponent).join("/")}`;
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    const writings = Array.isArray(data.writings) ? data.writings : [];
    writings
      .filter(item => item && item.status === "published")
      .forEach(item => {
        const grid = document.querySelector(`[data-content-category="${CSS.escape(item.category)}"]`);
        if (grid) grid.appendChild(makePublishedCard(item));
      });
  } catch (error) {
    console.warn("Could not load published writing.", error);
  }
}
loadPublishedWriting();
