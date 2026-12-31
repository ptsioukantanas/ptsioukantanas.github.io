const $ = id => document.getElementById(id);
const make = (tag, text, parent) => {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
};

document.title = CONFIG.name;
["name", "headline", "about"].forEach(k => $(k).textContent = CONFIG[k]);
CONFIG.doing.forEach(t => make("li", t, $("doing")));
CONFIG.links.forEach(l => make("a", l.label, $("links")).href = l.url);

// Draggable skill stickers
CONFIG.skills.forEach(skill => {
  const el = make("li", skill, $("skills"));
  let x = 0, y = 0, start;
  el.onpointerdown = e => {
    start = [e.clientX - x, e.clientY - y];
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = e => {
    if (!start) return;
    x = e.clientX - start[0];
    y = e.clientY - start[1];
    el.style.translate = `${x}px ${y}px`;
  };
  el.onpointerup = el.onpointercancel = () => start = null;
});

function show(repos) {
  repos.forEach(r => {
    const card = make("a", "", $("repos"));
    card.className = "disk";
    card.href = r.html_url;
    const label = make("div", "", card);
    label.className = "label";
    make("h3", r.name, label);
    make("p", r.description || "No description yet.", label);
    make("small", `${r.language || "Mixed"}, ${r.stargazers_count} stars`, card);
  });
}

async function loadRepos() {
  const user = CONFIG.username;
  if (user === "your-username") {
    $("status").textContent = "Demo project. Add your username in config.js to see yours.";
    show([{ name: "example-project", description: "Your repo description appears here.",
            language: "JavaScript", stargazers_count: 0, html_url: "https://github.com" }]);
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
