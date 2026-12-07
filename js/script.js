/* =========================
CONFIG
========================= */

let currentLanguage = "ja";
let siteData = null;

/* =========================
LOAD LANGUAGE DATA
========================= */

async function loadLanguage(lang) {

try {

const response =
  await fetch(`data/${lang}.json`);

if (!response.ok) {
  throw new Error(`Failed to load ${lang}.json`);
}

siteData = await response.json();
currentLanguage = lang;

renderSite();

} catch (error) {

console.error(error);

}

}

/* =========================
GET NESTED VALUE
========================= */

function getValue(object, path) {

return path
.split(".")
.reduce(
(current, key) => current?.[key],
object
);

}

/* =========================
TRANSLATIONS
========================= */

function renderTranslations() {

const elements =
document.querySelectorAll("[data-i18n]");

elements.forEach(element => {

const key = element.dataset.i18n;
const value = getValue(siteData, key);

if (value === undefined) {
  return;
}

element.textContent = value;

});

}

/* =========================
HERO
========================= */
function renderHero() {

  const hero = document.querySelector(".hero");
  const image = getValue(siteData, "hero.image");

  if (!hero || !image) {
    return;
  }

  hero.style.backgroundImage = `url("${image}")`;
}


/* =========================
NEWS
========================= */

let newsDisplayCount = 3;
let newsPage = 0;
const NEWS_PAGE_SIZE = 10;

function renderNews() {
  const list = document.querySelector(".news-list");
  if (!list || !siteData?.news?.items) return;

  const items = siteData.news.items;

  // 最新順を想定
  const start = newsPage * NEWS_PAGE_SIZE;
  const end = Math.min(start + newsDisplayCount, items.length);

  list.innerHTML = "";

  items.slice(start, end).forEach((news) => {
    const item = document.createElement("button");
    item.className = "news-item";

    item.innerHTML = `
      <span class="news-date">${news.date}</span>
      <span class="news-title">
        <span>${news.title}</span>
        <span class="news-arrow">→</span>
      </span>
    `;

    item.addEventListener("click", () => {
      openNewsModal(news);
    });

    list.appendChild(item);
  });

  renderNewsControls();
}

function renderNewsControls() {
  const section = document.querySelector(".news-section");
  if (!section || !siteData?.news?.items) return;

  const items = siteData.news.items;

  let controls = section.querySelector(".news-controls");

  if (!controls) {
    controls = document.createElement("div");
    controls.className = "news-controls";
    section.querySelector(".news-list").after(controls);
  }

  controls.innerHTML = "";

  // 3件以下なら何もしない
  if (items.length <= 3) return;

  // 10件までは「もっと表示」
  if (newsDisplayCount < 10 && newsDisplayCount < items.length) {
    const moreButton = document.createElement("button");
    moreButton.className = "news-more";
    moreButton.textContent = getValue(siteData, "ui.learnMore");

    moreButton.addEventListener("click", () => {
      newsDisplayCount = Math.min(10, items.length);
      renderNews();
    });

    controls.appendChild(moreButton);
  }

  // 10件を超えたらページ送り
  if (items.length > 10 && newsDisplayCount >= 10) {
    renderNewsPagination(controls, items.length);
  }
}

function renderNewsPagination(controls, totalItems) {
  const totalPages = Math.ceil(totalItems / NEWS_PAGE_SIZE);

  if (totalPages <= 1) return;

  const pagination = document.createElement("div");
  pagination.className = "news-pagination";

  for (let i = 0; i < totalPages; i++) {
    const button = document.createElement("button");

    button.textContent = i + 1;

    if (i === newsPage) {
      button.classList.add("is-active");
    }

    button.addEventListener("click", () => {
      newsPage = i;
      renderNews();

      document.querySelector(".news-section")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
    });

    pagination.appendChild(button);
  }

  controls.appendChild(pagination);
}

/* =========================
NEWS MODAL
========================= */

function openNewsModal(news) {

  const modal = document.querySelector("#news-modal");

  document.querySelector("#news-modal-date")
    .textContent = news.date;

  document.querySelector("#news-modal-title")
    .textContent = news.title;

  const description =
    document.querySelector("#news-modal-description");

  description.textContent = news.description;

  // リンクを表示
  const existingLink =
    document.querySelector("#news-modal-link");

  if (existingLink) {
    existingLink.remove();
  }

  if (news.link) {

    const link = document.createElement("a");

    link.id = "news-modal-link";
    link.className = "news-modal-link";
    link.href = news.link.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = news.link.label;

    description.after(link);
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeNewsModal() {

const modal =
document.querySelector("#news-modal");

modal.classList.remove("is-open");
modal.setAttribute("aria-hidden", "true");

document.body.classList.remove("modal-open");

}

function setupNewsModal() {

const closeButton =
document.querySelector("#news-modal-close");

const overlay =
document.querySelector(".news-modal-overlay");

if (!closeButton || !overlay) {
return;
}

closeButton.addEventListener(
"click",
closeNewsModal
);

overlay.addEventListener(
"click",
closeNewsModal
);

document.addEventListener("keydown", event => {

if (event.key === "Escape") {
  closeNewsModal();
}

});

}

/* =========================
WEEKLY BRIEF
========================= */

let reportDisplayCount = 3;
let reportPage = 0;
const REPORT_PAGE_SIZE = 10;

function renderWeekly() {
  const list = document.querySelector(".weekly-list");
  if (!list || !siteData?.weekly?.items) return;

  const items = siteData.weekly.items;

  const start = reportPage * REPORT_PAGE_SIZE;
  const end = Math.min(start + reportDisplayCount, items.length);

  list.innerHTML = "";

  items.slice(start, end).forEach((report) => {
    const item = document.createElement("div");
    item.className = "weekly-item";

    item.innerHTML = `
      <span class="weekly-date">${report.date}</span>
      <a
        class="weekly-title"
        href="${report.url}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>${report.title}</span>
        <span class="weekly-arrow">↗</span>
      </a>
    `;

    list.appendChild(item);
  });

  const subscribeButton =
    document.querySelector(".weekly-subscribe-button");

  if (subscribeButton) {
    subscribeButton.href =
      getValue(siteData, "weekly.subscribeUrl") || "#";
  }

  renderReportControls();
}

function renderReportControls() {
  const section = document.querySelector(".weekly-section");
  if (!section || !siteData?.weekly?.items) return;

  const items = siteData.weekly.items;

  let controls = section.querySelector(".weekly-controls");

  if (!controls) {
    controls = document.createElement("div");
    controls.className = "weekly-controls";
    section.querySelector(".weekly-list").after(controls);
  }

  controls.innerHTML = "";

  if (items.length <= 3) return;

  if (reportDisplayCount < 10 && reportDisplayCount < items.length) {
    const moreButton = document.createElement("button");
    moreButton.className = "weekly-more";
    moreButton.textContent = getValue(siteData, "ui.learnMore");

    moreButton.addEventListener("click", () => {
      reportDisplayCount = Math.min(10, items.length);
      renderWeekly();
    });

    controls.appendChild(moreButton);
  }

  if (items.length > 10 && reportDisplayCount >= 10) {
    renderReportPagination(controls, items.length);
  }
}

function renderReportPagination(controls, totalItems) {
  const totalPages = Math.ceil(totalItems / REPORT_PAGE_SIZE);

  if (totalPages <= 1) return;

  const pagination = document.createElement("div");
  pagination.className = "weekly-pagination";

  for (let i = 0; i < totalPages; i++) {
    const button = document.createElement("button");

    button.textContent = i + 1;

    if (i === reportPage) {
      button.classList.add("is-active");
    }

    button.addEventListener("click", () => {
      reportPage = i;
      renderWeekly();

      document.querySelector(".weekly-section")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
    });

    pagination.appendChild(button);
  }

  controls.appendChild(pagination);
}

/* =========================
ABOUT
========================= */

function renderAbout() {

const container =
document.querySelector("#about-text");

if (!container || !siteData.about) {
return;
}

container.innerHTML = "";

siteData.about.text.forEach(text => {

const paragraph =
  document.createElement("p");

paragraph.textContent = text;

container.appendChild(paragraph);

});

}

/* =========================
MVV
========================= */

function renderMVV() {

  const container = document.querySelector("#mvv-grid");

  if (!container || !siteData?.mvv?.items) {
    return;
  }

  container.innerHTML = "";

  const items = siteData.mvv.items;

  items.forEach(item => {

    const section = document.createElement("article");
    section.className = `mvv-item mvv-${item.id}`;

    // MISSION / VISION
    if (item.id === "mission" || item.id === "vision") {

      const heading = document.createElement("h3");
      heading.className = "mvv-label";
      heading.textContent = item.title;

      const lead = document.createElement("p");
      lead.className = "mvv-lead";
      lead.textContent = item.lead;

      const description = document.createElement("p");
      description.className = "mvv-description";
      description.textContent = item.description;

      section.appendChild(heading);
      section.appendChild(lead);
      section.appendChild(description);

    }

    // VALUES
    else if (item.id === "values") {

      const heading = document.createElement("h3");
      heading.className = "mvv-label";
      heading.textContent = item.title;

      const valuesGrid = document.createElement("div");
      valuesGrid.className = "mvv-values-grid";

      item.subitems.forEach(value => {

        const card = document.createElement("article");
        card.className = "mvv-value-card";

        const title = document.createElement("h4");
        title.className = "mvv-value-title";
        title.textContent = value.title;

        const description = document.createElement("p");
        description.className = "mvv-value-description";
        description.textContent = value.description;

        card.appendChild(title);
        card.appendChild(description);

        valuesGrid.appendChild(card);

      });

      section.appendChild(heading);
      section.appendChild(valuesGrid);

    }

    container.appendChild(section);

  });

  // TAGLINE
  const taglineText = siteData.mvv.tagline;

  if (taglineText) {

    const tagline = document.createElement("p");
    tagline.className = "mvv-tagline";
    tagline.textContent = taglineText;

    container.appendChild(tagline);

  }

}

/* =========================
SERVICES
========================= */

function renderServices() {

  const container =
    document.querySelector("#services-grid");

  container.innerHTML = "";

  siteData.services.items.forEach(service => {

    const card =
      document.createElement("article");

    card.className = "service-card";

    card.innerHTML = `
      <img
        class="service-icon"
        src="${service.icon}"
        alt=""
        aria-hidden="true"
      >

      <h3>
        ${service.title}
      </h3>

      <p class="service-short">
        ${service.shortDescription}
      </p>

      <p class="service-description">
        ${service.description}
      </p>
    `;

    container.appendChild(card);

  });

}

/* =========================
MEMBERS
========================= */

function renderMembers() {

const container =
document.querySelector("#members-grid");

if (!container || !siteData.members) {
return;
}

container.innerHTML = "";

siteData.members.items.forEach(member => {

const card =
  document.createElement("article");

card.className = "member-card";

card.innerHTML = `
  <img
    class="member-image"
    src="${member.image}"
    alt="${member.nameEn}"
  >

  <p class="member-role">
    ${member.role}
  </p>

  <h3 class="member-name">
    ${member.name}
  </h3>

  <p class="member-bio">
    ${member.bio}
  </p>
`;

container.appendChild(card);

});

}

/* =========================
COMPANY
========================= */

function renderCompany() {

  const container =
    document.querySelector("#company-table");

  if (!container || !siteData.company) {
    return;
  }

  container.innerHTML = "";

  siteData.company.items.forEach(item => {

    const row =
      document.createElement("div");

    row.className = "company-row";

    let valueHTML;

    if (item.type === "email") {
      valueHTML = `
        <a href="mailto:${item.value}">
          ${item.value}
        </a>
      `;
    } else {
      valueHTML = item.value;
    }

    row.innerHTML = `
      <div class="company-label">
        ${item.label}
      </div>

      <div class="company-value">
        ${valueHTML}
      </div>
    `;

    container.appendChild(row);

  });

}

/* =========================
LANGUAGE BUTTONS
========================= */

function updateLanguageButtons() {

const buttons =
document.querySelectorAll(".language-button");

buttons.forEach(button => {

button.classList.toggle(
  "active",
  button.dataset.lang === currentLanguage
);

});

}

function setupLanguageSwitcher() {

const buttons =
document.querySelectorAll(".language-button");

buttons.forEach(button => {

button.addEventListener("click", () => {

  const lang = button.dataset.lang;

  if (lang === currentLanguage) {
    return;
  }

  loadLanguage(lang);

});

});

}

/* =========================
MOBILE MENU
========================= */

function setupMobileMenu() {

const button =
document.querySelector(".menu-button");

const nav =
document.querySelector(".main-nav");

if (!button || !nav) {
return;
}

button.addEventListener("click", () => {

nav.classList.toggle("mobile-open");

});

}

/* =========================
CONTACT FORM
========================= */

function setupContactForm() {

const form =
document.querySelector(".contact-form");

if (!form) {
return;
}

form.addEventListener("submit", event => {

event.preventDefault();

/*
  現段階では送信処理なし。

  後で
  - Formspree
  - Google Forms
  - 独自API
  - メールサービス
  などに接続可能。
*/

alert("お問い合わせありがとうございます。");

});

}

/* =========================
RENDER EVERYTHING
========================= */

function renderSite() {

renderTranslations();

renderHero();

renderNews();

renderWeekly();

renderAbout();

renderMVV();

renderServices();

renderMembers();

renderCompany();

updateLanguageButtons();

const contactSubscribeButton =
  document.querySelector(".contact-subscribe-button");

if (contactSubscribeButton) {
  contactSubscribeButton.href =
    getValue(siteData, "contact.subscribeUrl") || "#";
}

}

/* =========================
INITIALIZE
========================= */

document.addEventListener(
"DOMContentLoaded",
() => {

setupLanguageSwitcher();

setupMobileMenu();

setupContactForm();

setupNewsModal();

loadLanguage("ja");

}
);
