const REPOS_URL = "https://api.github.com/users/ABOY-lm/repos?per_page=100&type=owner&sort=updated";
const CONTRIBUTIONS_URL = "https://github-contributions-api.jogruber.de/v4/ABOY-lm";
const DAY_MS = 86400000;

function contributionLevel(count) {
  if (count === 0) return 0;
  if (count <= 3) return 1;
  if (count <= 8) return 2;
  if (count <= 19) return 3;
  return 4;
}

function publicRepos(repos) {
  return repos.filter(function (repo) { return repo.visibility === "public"; });
}

function buildWeeks(entries, today) {
  const endMs = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const startMs = endMs - 370 * DAY_MS;
  const byDate = new Map(entries.map(function (e) { return [e.date, e.count]; }));
  const days = [];

  for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
    const date = new Date(ms).toISOString().slice(0, 10);
    days.push({ date: date, count: byDate.get(date) || 0 });
  }

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  return {
    weeks: weeks,
    total: days.reduce(function (sum, d) { return sum + d.count; }, 0),
    max: days.reduce(function (m, d) { return Math.max(m, d.count); }, 0),
    from: days[0].date,
    to: days[days.length - 1].date
  };
}

// DOM

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clearState(node) {
  node.removeAttribute("data-state");
  node.replaceChildren();
}

function showError(node, message) {
  node.setAttribute("data-state", "error");
  node.replaceChildren(el("p", "", message));
}

function renderRepos(repos) {
  const box = document.getElementById("repo-table");
  clearState(box);

  const table = el("table");
  const head = el("thead");
  const headRow = el("tr");
  ["Repo", "Sprache", "Beschreibung"].forEach(function (label) {
    headRow.appendChild(el("th", "", label));
  });
  head.appendChild(headRow);

  const body = el("tbody");
  repos.forEach(function (repo) {
    const row = el("tr");
    const nameCell = el("td");
    const link = el("a", "", repo.name);
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    nameCell.appendChild(link);
    if (repo.fork) nameCell.appendChild(el("span", "fork-badge", "fork"));
    row.appendChild(nameCell);
    row.appendChild(el("td", "lang", repo.language || "—"));
    row.appendChild(el("td", "desc", repo.description || "—"));
    body.appendChild(row);
  });

  table.appendChild(head);
  table.appendChild(body);
  box.appendChild(table);
}

function monthLabels(weeks) {
  const labels = [];
  let previous = "";
  weeks.forEach(function (week) {
    const date = new Date(week[0].date + "T00:00:00Z");
    const month = date.toLocaleString("de-DE", { month: "short", timeZone: "UTC" });
    labels.push(month === previous ? "" : month);
    previous = month;
  });
  return labels;
}

function renderContributions(result) {
  const summary = document.getElementById("contrib-summary");
  const heatmap = document.getElementById("heatmap");
  const legend = document.getElementById("heatmap-legend");
  clearState(summary);
  clearState(heatmap);
  clearState(legend);

  summary.textContent = result.total + " Contributions · " + result.from + " bis " + result.to;

  const months = el("div", "month-row");
  monthLabels(result.weeks).forEach(function (label) {
    months.appendChild(el("span", "month-label", label));
  });
  heatmap.appendChild(months);

  const grid = el("div", "heatmap-grid");
  result.weeks.forEach(function (week) {
    week.forEach(function (day) {
      const cell = el("div", "cell lvl-" + contributionLevel(day.count));
      cell.title = day.date + " — " + day.count + " Contributions";
      grid.appendChild(cell);
    });
  });
  heatmap.appendChild(grid);

  legend.appendChild(el("span", "", "weniger"));
  for (let i = 0; i <= 4; i += 1) legend.appendChild(el("span", "cell lvl-" + i));
  legend.appendChild(el("span", "", "mehr"));
}

async function loadRepos() {
  const box = document.getElementById("repo-table");
  try {
    const response = await fetch(REPOS_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);
    renderRepos(publicRepos(await response.json()));
  } catch (error) {
    showError(box, "Repos konnten nicht geladen werden: " + error.message);
  }
}

async function loadContributions() {
  const summary = document.getElementById("contrib-summary");
  const heatmap = document.getElementById("heatmap");
  try {
    const response = await fetch(CONTRIBUTIONS_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    renderContributions(buildWeeks(data.contributions, new Date()));
  } catch (error) {
    showError(summary, "Contributions konnten nicht geladen werden: " + error.message);
    showError(heatmap, "Keine Heatmap verfügbar.");
  }
}

loadRepos();
loadContributions();
