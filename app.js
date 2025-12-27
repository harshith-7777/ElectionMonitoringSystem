// Simple local "database" using localStorage to simulate backend
const DB_KEYS = {
  SETTINGS: "ems_settings",
  REPORTS: "ems_reports",
  DISCUSSIONS: "ems_discussions"
};

function loadArray(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function saveArray(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

function loadSettings() {
  const raw = localStorage.getItem(DB_KEYS.SETTINGS);
  if (!raw) {
    const defaults = {
      name: "General Election 2026",
      status: "Upcoming",
      banner: "Participate, verify your name on the voter list, and vote peacefully."
    };
    localStorage.setItem(DB_KEYS.SETTINGS, JSON.stringify(defaults));
    return defaults;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return {
      name: "Election",
      status: "Upcoming",
      banner: ""
    };
  }
}

function saveSettings(settings) {
  localStorage.setItem(DB_KEYS.SETTINGS, JSON.stringify(settings));
}

/* UI helpers */

const loginSection = document.getElementById("login-section");
const appMain = document.getElementById("app");
const currentRoleLabel = document.getElementById("current-role-label");
const logoutBtn = document.getElementById("logout-btn");
const roleButtons = document.querySelectorAll(".role-btn");
const rolePanels = document.querySelectorAll(".role-panel");

let currentRole = null;

// Overview elements
const keyDatesList = document.getElementById("key-dates-list");
const processStepsList = document.getElementById("process-steps-list");
const electionStatusText = document.getElementById("election-status-text");

// Citizen elements
const citizenIssueForm = document.getElementById("citizen-issue-form");
const citizenLocationInput = document.getElementById("citizen-location");
const citizenIssueTypeSelect = document.getElementById("citizen-issue-type");
const citizenDescriptionInput = document.getElementById("citizen-description");
const citizenReportsList = document.getElementById("citizen-reports-list");

const discussionForm = document.getElementById("discussion-form");
const discussionNameInput = document.getElementById("discussion-name");
const discussionMessageInput = document.getElementById("discussion-message");
const discussionList = document.getElementById("discussion-list");

// Observer elements
const observerChecklistForm = document.getElementById("observer-checklist-form");
const observerNotesInput = document.getElementById("observer-notes");
const observerAnomalyForm = document.getElementById("observer-anomaly-form");
const observerLocationInput = document.getElementById("observer-location");
const observerSeveritySelect = document.getElementById("observer-severity");
const observerDescriptionInput = document.getElementById("observer-description");
const observerReportsList = document.getElementById("observer-reports-list");

// Analyst elements
const statTotalReports = document.getElementById("stat-total-reports");
const statHighSeverity = document.getElementById("stat-high-severity");
const statUniqueLocations = document.getElementById("stat-unique-locations");
const statCitizenVsObserver = document.getElementById("stat-citizen-vs-observer");
const statByTypeList = document.getElementById("stat-by-type");
const liveFeedList = document.getElementById("live-feed");

// Admin elements
const settingsForm = document.getElementById("settings-form");
const settingNameInput = document.getElementById("setting-name");
const settingStatusSelect = document.getElementById("setting-status");
const settingBannerInput = document.getElementById("setting-banner");
const adminAllReportsList = document.getElementById("admin-all-reports");
const btnClearData = document.getElementById("btn-clear-data");

/* Initialization */

document.addEventListener("DOMContentLoaded", () => {
  setupOverview();
  setupRoleSelection();
  setupCitizen();
  setupObserver();
  setupAnalyst();
  setupAdmin();
});

/* Overview: key dates, steps, status */

function setupOverview() {
  const defaultDates = [
    "Voter registration closes: 10 March 2026",
    "Campaign silence period: 20–21 April 2026",
    "Polling day: 22 April 2026",
    "Counting & results: 23–24 April 2026"
  ];
  const defaultSteps = [
    "Preparation of voter lists",
    "Campaign period and voter education",
    "Polling day and vote casting",
    "Counting of votes",
    "Declaration of results and dispute resolution"
  ];

  keyDatesList.innerHTML = "";
  defaultDates.forEach(d => {
    const li = document.createElement("li");
    li.textContent = d;
    keyDatesList.appendChild(li);
  });

  processStepsList.innerHTML = "";
  defaultSteps.forEach(s => {
    const li = document.createElement("li");
    li.textContent = s;
    processStepsList.appendChild(li);
  });

  const settings = loadSettings();
  renderElectionStatus(settings);
}

function renderElectionStatus(settings) {
  electionStatusText.textContent = `${settings.name} is currently in '${settings.status}' phase. ${settings.banner || ""}`;
}

/* Role handling */

function setupRoleSelection() {
  roleButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.role;
      loginAsRole(role);
    });
  });

  logoutBtn.addEventListener("click", () => {
    currentRole = null;
    currentRoleLabel.textContent = "Not logged in";
    logoutBtn.classList.add("hidden");
    appMain.classList.add("hidden");
    loginSection.classList.remove("hidden");
    rolePanels.forEach(p => p.classList.add("hidden"));
  });
}

function loginAsRole(role) {
  currentRole = role;
  currentRoleLabel.textContent = `Logged in as: ${role[0].toUpperCase()}${role.slice(1)}`;
  logoutBtn.classList.remove("hidden");
  loginSection.classList.add("hidden");
  appMain.classList.remove("hidden");

  rolePanels.forEach(p => p.classList.add("hidden"));
  if (role === "citizen") {
    document.getElementById("citizen-panel").classList.remove("hidden");
  } else if (role === "observer") {
    document.getElementById("observer-panel").classList.remove("hidden");
  } else if (role === "analyst") {
    document.getElementById("analyst-panel").classList.remove("hidden");
  } else if (role === "admin") {
    document.getElementById("admin-panel").classList.remove("hidden");
  }

  // Refresh data visible to multiple roles
  renderReports();
  renderDiscussions();
  updateAnalytics();
}

/* Citizen */

function setupCitizen() {
  citizenIssueForm.addEventListener("submit", e => {
    e.preventDefault();
    const location = citizenLocationInput.value.trim();
    const type = citizenIssueTypeSelect.value;
    const description = citizenDescriptionInput.value.trim();
    if (!location || !type || !description) return;

    const reports = loadArray(DB_KEYS.REPORTS);
    const report = {
      id: Date.now(),
      source: "citizen",
      type,
      location,
      severity: "N/A",
      description,
      createdAt: new Date().toISOString()
    };
    reports.unshift(report);
    saveArray(DB_KEYS.REPORTS, reports);

    citizenIssueForm.reset();
    renderReports();
    updateAnalytics();
  });

  discussionForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = discussionNameInput.value.trim();
    const message = discussionMessageInput.value.trim();
    if (!name || !message) return;

    const discussions = loadArray(DB_KEYS.DISCUSSIONS);
    discussions.unshift({
      id: Date.now(),
      name,
      message,
      createdAt: new Date().toISOString()
    });
    saveArray(DB_KEYS.DISCUSSIONS, discussions);
    discussionForm.reset();
    renderDiscussions();
  });

  renderReports();
  renderDiscussions();
}

/* Observer */

function setupObserver() {
  observerChecklistForm.addEventListener("submit", e => {
    e.preventDefault();
    alert("Observation checklist saved locally for this demo.");
    observerChecklistForm.reset();
  });

  observerAnomalyForm.addEventListener("submit", e => {
    e.preventDefault();
    const location = observerLocationInput.value.trim();
    const severity = observerSeveritySelect.value;
    const description = observerDescriptionInput.value.trim();
    if (!location || !severity || !description) return;

    const reports = loadArray(DB_KEYS.REPORTS);
    const report = {
      id: Date.now(),
      source: "observer",
      type: "Observer anomaly",
      location,
      severity,
      description,
      createdAt: new Date().toISOString()
    };
    reports.unshift(report);
    saveArray(DB_KEYS.REPORTS, reports);

    observerAnomalyForm.reset();
    renderReports();
    updateAnalytics();
  });

  renderReports();
}

/* Reports rendering (for citizen, observer, admin, analyst feed) */

function renderReports() {
  const reports = loadArray(DB_KEYS.REPORTS);

  // Citizen sees all reports for transparency
  if (citizenReportsList) {
    citizenReportsList.innerHTML = "";
    reports.forEach(r => {
      const li = document.createElement("li");
      const tag = document.createElement("span");
      tag.classList.add("tag");
      if (r.source === "citizen") {
        tag.classList.add("tag-citizen");
        tag.textContent = "Citizen";
      } else {
        tag.classList.add("tag-observer");
        tag.textContent = "Observer";
      }

      if (r.severity && r.severity !== "N/A") {
        const sev = document.createElement("span");
        sev.classList.add("tag");
        if (r.severity === "High") sev.classList.add("tag-high");
        if (r.severity === "Medium") sev.classList.add("tag-medium");
        if (r.severity === "Low") sev.classList.add("tag-low");
        sev.textContent = r.severity;
        li.appendChild(sev);
      }

      li.appendChild(tag);
      const text = document.createTextNode(
        ` ${r.type} at ${r.location} — ${r.description}`
      );
      li.appendChild(text);
      citizenReportsList.appendChild(li);
    });
  }

  // Observer reports subset
  if (observerReportsList) {
    observerReportsList.innerHTML = "";
    reports
      .filter(r => r.source === "observer")
      .forEach(r => {
        const li = document.createElement("li");
        const tag = document.createElement("span");
        tag.classList.add("tag", "tag-observer");
        tag.textContent = "Observer";
        li.appendChild(tag);
        if (r.severity && r.severity !== "N/A") {
          const sev = document.createElement("span");
          sev.classList.add("tag");
          if (r.severity === "High") sev.classList.add("tag-high");
          if (r.severity === "Medium") sev.classList.add("tag-medium");
          if (r.severity === "Low") sev.classList.add("tag-low");
          sev.textContent = r.severity;
          li.appendChild(sev);
        }
        const text = document.createTextNode(
          ` Anomaly at ${r.location} — ${r.description}`
        );
        li.appendChild(text);
        observerReportsList.appendChild(li);
      });
  }

  // Admin view
  if (adminAllReportsList) {
    adminAllReportsList.innerHTML = "";
    reports.forEach(r => {
      const li = document.createElement("li");
      const tag = document.createElement("span");
      tag.classList.add("tag");
      if (r.source === "citizen") {
        tag.classList.add("tag-citizen");
        tag.textContent = "Citizen";
      } else {
        tag.classList.add("tag-observer");
        tag.textContent = "Observer";
      }
      li.appendChild(tag);
      if (r.severity && r.severity !== "N/A") {
        const sev = document.createElement("span");
        sev.classList.add("tag");
        if (r.severity === "High") sev.classList.add("tag-high");
        if (r.severity === "Medium") sev.classList.add("tag-medium");
        if (r.severity === "Low") sev.classList.add("tag-low");
        sev.textContent = r.severity;
        li.appendChild(sev);
      }
      const time = new Date(r.createdAt).toLocaleTimeString();
      const text = document.createTextNode(
        ` [${time}] ${r.type} at ${r.location} — ${r.description}`
      );
      li.appendChild(text);
      adminAllReportsList.appendChild(li);
    });
  }

  // Live feed for analyst
  if (liveFeedList) {
    liveFeedList.innerHTML = "";
    reports.slice(0, 15).forEach(r => {
      const li = document.createElement("li");
      const time = new Date(r.createdAt).toLocaleTimeString();
      li.textContent = `[${time}] ${r.source.toUpperCase()} at ${r.location}: ${r.type}`;
      liveFeedList.appendChild(li);
    });
  }
}

/* Discussions */

function renderDiscussions() {
  const discussions = loadArray(DB_KEYS.DISCUSSIONS);
  if (!discussionList) return;
  discussionList.innerHTML = "";
  discussions.forEach(d => {
    const li = document.createElement("li");
    const time = new Date(d.createdAt).toLocaleTimeString();
    li.textContent = `${d.name} (${time}): ${d.message}`;
    discussionList.appendChild(li);
  });
}

/* Analyst */

function setupAnalyst() {
  updateAnalytics();
}

function updateAnalytics() {
  const reports = loadArray(DB_KEYS.REPORTS);

  if (!statTotalReports) return;

  statTotalReports.textContent = reports.length.toString();

  const high = reports.filter(r => r.severity === "High").length;
  statHighSeverity.textContent = high.toString();

  const locations = new Set(reports.map(r => r.location));
  statUniqueLocations.textContent = locations.size.toString();

  const citizenCount = reports.filter(r => r.source === "citizen").length;
  const observerCount = reports.filter(r => r.source === "observer").length;
  statCitizenVsObserver.textContent = `${citizenCount} / ${observerCount}`;

  const typeCounts = {};
  reports.forEach(r => {
    const key = r.type || "Other";
    typeCounts[key] = (typeCounts[key] || 0) + 1;
  });

  statByTypeList.innerHTML = "";
  Object.entries(typeCounts).forEach(([type, count]) => {
    const li = document.createElement("li");
    li.textContent = `${type}: ${count}`;
    statByTypeList.appendChild(li);
  });
}

/* Admin */

function setupAdmin() {
  const settings = loadSettings();
  if (settingNameInput) {
    settingNameInput.value = settings.name;
    settingStatusSelect.value = settings.status;
    settingBannerInput.value = settings.banner;
  }

  settingsForm.addEventListener("submit", e => {
    e.preventDefault();
    const s = {
      name: settingNameInput.value.trim() || "Election",
      status: settingStatusSelect.value,
      banner: settingBannerInput.value.trim()
    };
    saveSettings(s);
    renderElectionStatus(s);
    alert("Settings saved.");
  });

  btnClearData.addEventListener("click", () => {
    if (!confirm("This will clear all local reports and discussions. Continue?")) return;
    localStorage.removeItem(DB_KEYS.REPORTS);
    localStorage.removeItem(DB_KEYS.DISCUSSIONS);
    renderReports();
    renderDiscussions();
    updateAnalytics();
  });

  renderReports();
}
