const $ = id => document.getElementById(id);
const make = (tag, text, parent, cls = "") => {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  parent.append(el);
  return el;
};

document.title = CONFIG.name;
$("logo").textContent = "PT";
$("name").textContent = CONFIG.name;
$("headline").textContent = CONFIG.headline;
$("about-text").textContent = CONFIG.about;
CONFIG.skills.forEach(s => make("li", s, $("skills")));
/*CONFIG.experience.forEach(job => {
  const box = make("div", "", $("experience"), "job");
  const title = make("h3", job.role + " ", box);
  make("span", "@ " + job.place, title);
  make("small", job.dates, box);
  make("p", job.text, box);
});*/
CONFIG.links.forEach(l => make("a", l.label, $("social")).href = l.url);
$("side-email").textContent = CONFIG.email;
$("side-email").href = $("email").href = "mailto:" + CONFIG.email;
if (CONFIG.resume) $("resume").href = CONFIG.resume;
else $("resume").hidden = true;
$("all").href = `https://github.com/${CONFIG.username}?tab=repositories`;

const folder = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 18V2h7l2 3h9v3M2 18l4-10h17l-4 10z"/></svg>';

function show(repos) {
  repos.forEach(r => {
    const card = make("article", "", $("repos"), "card");
    const top = make("div", "", card, "top");
    top.innerHTML = folder;
    make("a", "Code", top).href = r.html_url;
    if (r.homepage && r.homepage.startsWith("http")) make("a", "Live site", top).href = r.homepage;
    make("h3", r.name, card);
    make("p", r.description || "No description yet.", card);
    const tags = make("ul", "", card, "tags");
    const list = r.topics?.length ? r.topics : [r.language].filter(Boolean);
    list.forEach(t => make("li", t, tags));
  });
}

async function loadRepos() {
  const user = CONFIG.username;
  if (user === "your-username") {
    $("status").textContent = "Demo project. Add your username in config.js to see yours.";
    show([{ name: "example-project", description: "Your repo description appears here.",
            topics: ["javascript", "css"], html_url: "https://github.com" }]);
    return;
  }
  try {
    const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`);
    if (!res.ok) throw new Error(res.status);
    let repos = await res.json();
    if (CONFIG.featured.length) {
      repos = CONFIG.featured.map(n => repos.find(r => r.name === n)).filter(Boolean);
    } else {
      if (CONFIG.hideForks) repos = repos.filter(r => !r.fork);
      repos = repos.slice(0, CONFIG.maxRepos);
    }
    $("status").textContent = repos.length ? "" : "No matching public repos. Check config.js.";
    show(repos);
  } catch {
    $("status").textContent = "Couldn’t load repos. Check your username, or try again in an hour.";
  }
}
loadRepos();

const icon = document.querySelector("link[rel='icon']")
  || document.head.appendChild(document.createElement("link"));
icon.rel = "icon";
icon.type = "image/svg+xml";
icon.href = "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect x="3" y="3" width="58" height="58" rx="12" fill="#0b1930" stroke="#6ff2d0" stroke-width="5"/>
    <text x="32" y="45" text-anchor="middle" font-family="monospace" font-size="38" fill="#6ff2d0">${"PT"}</text>
  </svg>`
);
