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

const COMMANDS = ["whoami", "bio", "interests", "repos", "contributions", "links", "help", "clear"];
const COMMAND_HELP = {
  whoami: "Who I am",
  bio: "Short bio and how I work",
  interests: "What I care about",
  repos: "Public GitHub repositories (live)",
  contributions: "Contribution heatmap (live)",
  links: "Where to find me",
  help: "List these commands",
  clear: "Clear the screen"
};

const output = document.getElementById("output");
const input = document.getElementById("command-input");
const chips = document.getElementById("command-chips");
const chipButtons = Array.from(chips.children);
const cache = { repos: null, contributions: null };
const history = [];
let historyIndex = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clearState(node) {
  node.replaceChildren();
}

function showError(node, message) {
  node.appendChild(el("p", "error", message));
}

function echo(command, target) {
  const line = el("p", "echo");
  line.appendChild(el("span", "user", "visitor@about-me:~$ "));
  line.appendChild(el("span", "cmd", command));
  target.appendChild(line);
}

function setActive(command) {
  chipButtons.forEach(function (button) {
    if (button.getAttribute("data-command") === command) button.setAttribute("data-active", "true");
    else button.removeAttribute("data-active");
  });
}

function renderHelp(target) {
  const list = el("div", "help-list");
  COMMANDS.forEach(function (command) {
    const row = el("div", "help-row");
    row.appendChild(el("span", "help-cmd", command));
    row.appendChild(el("span", "help-desc", COMMAND_HELP[command]));
    list.appendChild(row);
  });
  target.appendChild(list);
}

function renderTemplate(name, target) {
  const template = document.getElementById("tpl-" + name);
  target.appendChild(template.content.cloneNode(true));
}

function renderRepos(target, repos) {
  const table = el("table");
  const head = el("thead");
  const headRow = el("tr");
  ["Repo", "Language", "Description"].forEach(function (label) {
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
  target.appendChild(table);
}

function monthLabels(weeks) {
  const labels = [];
  let previous = "";
  let lastLabelIndex = -99;
  weeks.forEach(function (week, index) {
    const date = new Date(week[0].date + "T00:00:00Z");
    const month = date.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    if (month !== previous && index - lastLabelIndex >= 4) {
      labels.push(month);
      lastLabelIndex = index;
    } else {
      labels.push("");
    }
    previous = month;
  });
  return labels;
}

function renderContributions(target, result) {
  target.appendChild(el("p", "contrib-summary", result.total + " contributions · " + result.from + " to " + result.to));

  const scroll = el("div", "heatmap-scroll");
  const months = el("div", "month-row");
  monthLabels(result.weeks).forEach(function (label) {
    months.appendChild(el("span", "month-label", label));
  });
  scroll.appendChild(months);

  const grid = el("div", "heatmap-grid");
  result.weeks.forEach(function (week) {
    week.forEach(function (day) {
      const cell = el("div", "cell lvl-" + contributionLevel(day.count));
      cell.title = day.date + " — " + day.count + " contributions";
      grid.appendChild(cell);
    });
  });
  scroll.appendChild(grid);
  target.appendChild(scroll);

  const legend = el("div", "heatmap-legend");
  legend.appendChild(el("span", "", "less"));
  for (let i = 0; i <= 4; i += 1) legend.appendChild(el("span", "cell lvl-" + i));
  legend.appendChild(el("span", "", "more"));
  target.appendChild(legend);
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

async function loadRepos() {
  if (!cache.repos) cache.repos = publicRepos(await fetchJson(REPOS_URL));
  return cache.repos;
}

async function loadContributions() {
  if (!cache.contributions) {
    const data = await fetchJson(CONTRIBUTIONS_URL);
    cache.contributions = buildWeeks(data.contributions, new Date());
  }
  return cache.contributions;
}

async function runCommand(raw) {
  const command = String(raw || "").trim().toLowerCase();
  if (!command) return;

  history.push(command);
  historyIndex = history.length;
  clearState(output);

  if (command === "clear") {
    setActive("");
    return;
  }

  setActive(command);
  echo(command, output);

  if (command === "help") {
    renderHelp(output);
    return;
  }
  if (["whoami", "bio", "interests", "links"].includes(command)) {
    renderTemplate(command, output);
    return;
  }
  if (command === "repos") {
    const result = el("div", "result");
    output.appendChild(result);
    result.appendChild(el("p", "muted", "loading …"));
    try {
      clearState(result);
      renderRepos(result, await loadRepos());
    } catch (error) {
      clearState(result);
      showError(result, "Could not load repos: " + error.message);
    }
    return;
  }
  if (command === "contributions") {
    const result = el("div", "result");
    output.appendChild(result);
    result.appendChild(el("p", "muted", "loading …"));
    try {
      clearState(result);
      renderContributions(result, await loadContributions());
    } catch (error) {
      clearState(result);
      showError(result, "Could not load contributions: " + error.message);
    }
    return;
  }

  showError(output, "command not found: " + command + " — try help");
}

function navigateHistory(step) {
  if (!history.length) return;
  historyIndex = Math.max(0, Math.min(history.length, historyIndex + step));
  input.value = history[historyIndex] || "";
}

chipButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const command = button.getAttribute("data-command");
    input.value = command;
    input.focus();
    runCommand(command);
  });
});

input.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    runCommand(input.value);
    input.value = "";
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    navigateHistory(-1);
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    navigateHistory(1);
  }
});

document.addEventListener("keydown", function (event) {
  if (event.target === input) return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;

  const targetTag = event.target && (event.target.tagName || event.target.tag);
  if (targetTag === "BUTTON" || targetTag === "button") {
    if (event.key === "Enter" || event.key === " ") return;
  }

  if (event.key.length === 1) {
    event.preventDefault();
    input.value += event.key;
    input.focus();
    if (input.setSelectionRange) input.setSelectionRange(input.value.length, input.value.length);
    return;
  }
  if (event.key === "Backspace") {
    event.preventDefault();
    input.value = input.value.slice(0, -1);
    input.focus();
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    runCommand(input.value);
    input.value = "";
    return;
  }
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    navigateHistory(event.key === "ArrowUp" ? -1 : 1);
    input.focus();
  }
});

input.focus();
