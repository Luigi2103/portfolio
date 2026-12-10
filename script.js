"use strict";

const REPOS = [
    { owner: "Luigi2103", name: "Connect-Four", elementId: "stats-LSO" },
    { owner: "Luigi2103", name: "Project-Bugboard26", elementId: "stats-ingsw" },
    { owner: "Luigi2103", name: "ENIGMA", elementId: "stats-Gemini_Game" },
    { owner: "GDom3", name: "ProgettoGagliottiDifferente", elementId: "stats-oo" },
    { owner: "Luigi2103", name: "LASD", elementId: "stats-lasd" }
];

const CACHE_TTL_MS = 3600000;
const LANG_STORAGE_KEY = "portfolio_lang";

const EN_TRANSLATIONS = {
    "page.title": "Luigi Differente | Computer Science Federico II Naples",
    "nav.about": "About",
    "nav.projects": "Projects",
    "nav.exams": "Academics",
    "nav.certifications": "Certifications",
    "nav.contact": "Contact",
    "hero.subtitle": "Computer Science Student · University of Naples Federico II",
    "hero.summary": "Software development, client-server architectures, and service-oriented systems.",
    "hero.cta": "View projects",
    "about.title": "About",
    "about.p1": "Born in Naples on March 21, 2003, I am pursuing a Bachelor's degree in <strong>Computer Science at the University of Naples Federico II</strong>, focusing on algorithms, software engineering, and systems programming.",
    "about.p2": "I graduated as a <strong>Computer Science Technician</strong> at <strong>ITI Augusto Righi</strong> in Naples (2021/2022) with <strong>100/100 cum laude</strong>, earning a place in the National Register of Excellence managed by <strong>INDIRE</strong>.",
    "about.meta.uniLabel": "University",
    "about.meta.uniValue": "University of Naples Federico II",
    "about.meta.diplomaLabel": "High School",
    "about.meta.diplomaValue": "100/100 cum laude · ITI A. Righi",
    "about.meta.honorLabel": "Honor",
    "about.meta.honorLink": "INDIRE Register of Excellence (2021/22) →",
    "personalProjects.title": "Personal Projects",
    "personalProjects.auraStatus": "Early Concept · Private",
    "personalProjects.auraPdf": "Presentation PDF →",
    "personalProjects.auraDesc": "100% local, offline visual assistant designed to help blind and visually impaired people navigate indoor spaces without uploading home video to the cloud. Built to complement white canes and guide dogs by calmly distinguishing real obstacles ahead and answering spoken questions about the room.",
    "projects.title": "University Projects",
    "projects.connectFour": "Distributed client-server Connect Four application over TCP sockets: multi-threaded C server with lobby management, join requests, and rematch support, containerized with Docker Compose.",
    "projects.bugboard": "Enterprise bug tracking system built on a Service-Oriented Architecture (SOA), featuring JWT-authenticated Spring Boot microservices, a JavaFX desktop client, and deployment on Microsoft Azure.",
    "projects.enigma": "Puzzle game inspired by \"4 Pics 1 Word\", powered by generative AI to create images and text hints for guessing Italian words.",
    "projects.uninaDelivery": "Logistics and shipping management system developed for the Object Orientation course: order and courier management, date filtering, login system, and statistical reporting.",
    "projects.lasdTitle": "Algorithms & Data Structures Lab",
    "projects.lasd": "Modular generic C++ libraries for dynamic data structures: Vector, List, and Ordered Set (Map/Traverse/Fold), plus implicit binary Heap and Priority Queue.",
    "exams.title": "Academic Path",
    "exams.intro": "Core exams completed at the University of Naples Federico II.",
    "exams.labProg": "Programming Lab",
    "exams.cumLaude": "30 cum laude",
    "exams.progLang": "Programming Languages",
    "exams.theory": "Foundations of Theoretical CS",
    "exams.physics": "General Physics",
    "exams.databases": "Databases",
    "exams.os": "Operating Systems I",
    "exams.networks": "Computer Networks",
    "certs.title": "Certifications & Honors",
    "certs.zeroRobotics": "Finalist in the SPHERES satellite programming competition aboard the International Space Station (ISS).",
    "certs.ccna": "Networking fundamentals, network architectures, and communication protocols.",
    "certs.oracle": "Conceptual, logical, and physical relational database design with SQL.",
    "certs.cyber": "Cybersecurity principles, data protection, and threat mitigation.",
    "certs.iot": "Analysis of emerging technologies and interconnection of smart devices.",
    "footer.copy": "© 2026 · Naples"
};

const itSnapshot = {};
const repoStatsCache = {};
let currentLang = "it";

const init = () => {
    captureItalianSnapshot();
    setupLanguageToggle();
    setupSectionReveal();

    const initialLang = resolveInitialLanguage();
    if (initialLang === "en") {
        applyLanguage("en", false);
    }

    REPOS.forEach(({ owner, name, elementId }) => {
        fetchGitHubStats(owner, name, elementId);
    });
};

function captureItalianSnapshot() {
    itSnapshot["page.title"] = document.title;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
        itSnapshot[el.dataset.i18n] = el.innerHTML;
    });
}

function resolveInitialLanguage() {
    const paramLang = new URLSearchParams(window.location.search).get("lang");
    if (paramLang === "en" || paramLang === "it") return paramLang;

    try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === "en" || saved === "it") return saved;
    } catch {
        // Ignore storage access errors
    }

    return "it";
}

function setupLanguageToggle() {
    const toggleBtn = document.getElementById("lang-toggle");
    if (!toggleBtn) return;

    toggleBtn.addEventListener("click", () => {
        const nextLang = currentLang === "it" ? "en" : "it";
        applyLanguage(nextLang, true);
    });
}

function applyLanguage(lang, persist) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.title = lang === "en" ? EN_TRANSLATIONS["page.title"] : itSnapshot["page.title"];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.dataset.i18n;
        const translated = lang === "en" ? EN_TRANSLATIONS[key] : itSnapshot[key];
        if (translated !== undefined) {
            el.innerHTML = translated;
        }
    });

    const toggleBtn = document.getElementById("lang-toggle");
    if (toggleBtn) {
        toggleBtn.textContent = lang === "en" ? "IT" : "EN";
        toggleBtn.setAttribute(
            "aria-label",
            lang === "en" ? "Passa all'italiano" : "Switch to English"
        );
    }

    if (persist) {
        try {
            localStorage.setItem(LANG_STORAGE_KEY, lang);
        } catch {
            // Ignore storage access errors
        }
    }

    refreshAllStatsText();
}

function setupSectionReveal() {
    const sections = document.querySelectorAll("section");
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08 }
    );

    sections.forEach((section) => {
        section.classList.add("reveal");
        observer.observe(section);
    });
}

function updateStatsUI(el, data) {
    if (data && data.pushed_at) {
        const locale = currentLang === "en" ? "en-US" : "it-IT";
        const label = currentLang === "en" ? "Updated" : "Aggiornato";
        const date = new Date(data.pushed_at).toLocaleDateString(locale);
        const stars = data.stargazers_count || 0;
        el.textContent = `${label} ${date} · ${stars} ★`;
    } else {
        el.textContent = currentLang === "en" ? "GitHub Repository" : "Repository su GitHub";
    }
}

function refreshAllStatsText() {
    REPOS.forEach(({ elementId }) => {
        const el = document.getElementById(elementId);
        if (!el) return;
        if (elementId in repoStatsCache) {
            updateStatsUI(el, repoStatsCache[elementId]);
        }
    });
}

function readCache(cacheKey, cacheTimeKey) {
    try {
        const cachedData = localStorage.getItem(cacheKey);
        const cachedTime = Number(localStorage.getItem(cacheTimeKey));
        if (!cachedData) return null;
        return {
            data: JSON.parse(cachedData),
            isFresh: Boolean(cachedTime && Date.now() - cachedTime < CACHE_TTL_MS)
        };
    } catch {
        return null;
    }
}

function writeCache(cacheKey, cacheTimeKey, data) {
    try {
        localStorage.setItem(cacheKey, JSON.stringify(data));
        localStorage.setItem(cacheTimeKey, Date.now().toString());
    } catch {
        // Ignore storage quota or private mode errors
    }
}

async function fetchGitHubStats(owner, repoName, elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;

    const cacheKey = `github_stats_${owner}_${repoName}`;
    const cacheTimeKey = `github_stats_time_${owner}_${repoName}`;
    const cached = readCache(cacheKey, cacheTimeKey);

    if (cached?.isFresh) {
        repoStatsCache[elementId] = cached.data;
        updateStatsUI(el, cached.data);
        return;
    }

    try {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repoName}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        writeCache(cacheKey, cacheTimeKey, data);
        repoStatsCache[elementId] = data;
        updateStatsUI(el, data);
    } catch {
        repoStatsCache[elementId] = cached?.data || null;
        updateStatsUI(el, repoStatsCache[elementId]);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}
