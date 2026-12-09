"use strict";

const REPOS = [
    { owner: "Luigi2103", name: "Connect-Four", elementId: "stats-LSO" },
    { owner: "Luigi2103", name: "Project-Bugboard26", elementId: "stats-ingsw" },
    { owner: "Luigi2103", name: "ENIGMA", elementId: "stats-Gemini_Game" },
    { owner: "GDom3", name: "ProgettoGagliottiDifferente", elementId: "stats-oo" },
    { owner: "Luigi2103", name: "LASD", elementId: "stats-lasd" }
];

const CACHE_TTL_MS = 3600000;

const init = () => {
    setupSectionReveal();
    REPOS.forEach(({ owner, name, elementId }) => {
        fetchGitHubStats(owner, name, elementId);
    });
};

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
    if (data.pushed_at) {
        const date = new Date(data.pushed_at).toLocaleDateString("it-IT");
        const stars = data.stargazers_count || 0;
        el.textContent = `Aggiornato ${date} · ${stars} ★`;
    }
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
        updateStatsUI(el, cached.data);
        return;
    }

    try {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repoName}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        writeCache(cacheKey, cacheTimeKey, data);
        updateStatsUI(el, data);
    } catch {
        if (cached?.data) {
            updateStatsUI(el, cached.data);
        } else {
            el.textContent = "Repository su GitHub";
        }
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}
