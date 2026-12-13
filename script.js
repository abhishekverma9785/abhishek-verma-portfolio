
(() => {
  "use strict";

  // -----------------------------------------
  // 1. MOBILE NAVIGATION
  // -----------------------------------------

  const menuBtn = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav");

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");

      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // -----------------------------------------
  // 2. FOOTER YEAR
  // -----------------------------------------

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // -----------------------------------------
  // 3. WEBSITE CONFIGURATION
  // -----------------------------------------

  const config = window.PORTFOLIO_CONFIG || {};

  const categories = {
    poetry: "POETRY & PROSE",
    stories: "SHORT STORIES",
    screenwriting: "SCREENWRITING",
    articles: "ARTICLES & BLOGS"
  };

  // -----------------------------------------
  // 4. CREATE A WRITING CARD
  // -----------------------------------------

  function createWritingCard(item) {
    if (!item || !item.id || !item.title) {
      return null;
    }

    const article = document.createElement("article");
    article.className = "card";

    if (item.featured === true) {
      article.classList.add("featured");
    }

    article.dataset.publishedId = item.id;

    // Cover image
    if (item.coverImage) {
      const image = document.createElement("img");

      image.className = "cover-image";
      image.src = item.coverImage;
      image.alt = item.title;
      image.loading = "lazy";

      image.onerror = () => {
        image.remove();
      };

      article.appendChild(image);
    }

    // Category label
    const tag = document.createElement("p");

    tag.className = "tag";
    tag.textContent =
      item.label ||
      categories[item.category] ||
      "SELECTED WRITING";

    // Title
    const heading = document.createElement("h4");
    heading.textContent = item.title;

    // Excerpt
    const excerpt = document.createElement("p");
    excerpt.textContent = item.excerpt || "";

    // Reading link
    const readLink = document.createElement("a");

    readLink.className = "read-more";
    readLink.href =
      "reading.html?id=" + encodeURIComponent(item.id);

    readLink.textContent = "Read full piece ↗";

    readLink.setAttribute(
      "aria-label",
      "Read " + item.title
    );

    article.append(tag, heading, excerpt, readLink);

    return article;
  }

  // -----------------------------------------
  // 5. LOAD PUBLISHED WRITING
  // -----------------------------------------

  async function loadPublishedWriting() {
    const owner = config.owner;
    const repo = config.repo;
    const branch = config.branch || "main";

    const contentPath =
      config.contentPath || "content/writings.json";

    if (!owner || !repo) {
      console.error("Portfolio configuration is incomplete.");
      return;
    }

    const encodedPath = contentPath
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    const contentUrl =
      `https://raw.githubusercontent.com/` +
      `${encodeURIComponent(owner)}/` +
      `${encodeURIComponent(repo)}/` +
      `${encodeURIComponent(branch)}/` +
      `${encodedPath}`;

    try {
      const response = await fetch(contentUrl, {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(
          "Unable to load writing: HTTP " + response.status
        );
      }

      const data = await response.json();

      const writings = Array.isArray(data.writings)
        ? data.writings
        : [];

      // Remove previously generated cards.
      document
        .querySelectorAll("[data-published-id]")
        .forEach(card => card.remove());

      // Only show published entries.
      const published = writings.filter(item =>
        item &&
        item.status === "published" &&
        categories[item.category]
      );

      // -----------------------------------------
      // 5A. FEATURED WRITING
      // -----------------------------------------

      const featuredGrid = document.querySelector(
        "[data-featured-writing]"
      );

      const featuredWritings = published.filter(
        item => item.featured === true
      );

      if (featuredGrid) {
        featuredGrid.innerHTML = "";

        if (featuredWritings.length === 0) {
          const emptyMessage = document.createElement("p");

          emptyMessage.className = "category-empty";
          emptyMessage.textContent =
            "चुनिंदा रचनाएँ जल्द ही यहाँ पढ़ने के लिए उपलब्ध होंगी।";

          featuredGrid.appendChild(emptyMessage);

        } else {
          featuredWritings.forEach(item => {
            const card = createWritingCard(item);

            if (card) {
              featuredGrid.appendChild(card);
            }
          });
        }
      }

      // -----------------------------------------
      // 5B. REGULAR WRITING CATEGORIES
      // -----------------------------------------

      published.forEach(item => {
        const grid = document.querySelector(
          `[data-content-category="${item.category}"]`
        );

        if (!grid) return;

        const card = createWritingCard(item);

        if (!card) return;

        // Remove placeholder when first writing appears.
        const emptyMessage =
          grid.querySelector(".category-empty");

        if (emptyMessage) {
          emptyMessage.remove();
        }

        grid.appendChild(card);
      });

    } catch (error) {
      console.error(
        "Portfolio writing could not be loaded:",
        error
      );

      document
        .querySelectorAll(".category-empty")
        .forEach(message => {
          message.textContent =
            "रचनाएँ अभी लोड नहीं हो पा रही हैं। कृपया कुछ देर बाद फिर आएँ।";
        });
    }
  }

  // -----------------------------------------
  // 6. START
  // -----------------------------------------

  loadPublishedWriting();

})();
