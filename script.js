const storageKey = "dynamicEyeBugTracker.bugs";
const legacyStorageKey = "bugs";
const severities = ["Low", "Medium", "High"];
const statuses = ["Open", "In Progress", "Closed"];

const bugForm = document.getElementById("bugForm");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const severityInput = document.getElementById("severity");
const statusInput = document.getElementById("status");
const saveButton = document.getElementById("saveBug");
const cancelButton = document.getElementById("cancelEdit");
const message = document.getElementById("bugMessage");
const bugList = document.getElementById("bugList");
const filterStatus = document.getElementById("filterStatus");
const filterSeverity = document.getElementById("filterSeverity");

let bugs = [];
let editingBug = null;

function readBugs() {
    const saved = localStorage.getItem(storageKey);
    const legacy = saved === null ? localStorage.getItem(legacyStorageKey) : null;
    const records = JSON.parse(saved ?? legacy ?? "[]");

    if (!Array.isArray(records)) {
        throw new Error("Expected a list of bug reports.");
    }

    const ids = new Set();
    for (const bug of records) {
        if (!isValidBug(bug) || ids.has(bug.id)) {
            throw new Error("Invalid or duplicate bug report.");
        }
        ids.add(bug.id);
    }

    return { records, fromLegacy: legacy !== null };
}

function isValidBug(bug) {
    return bug !== null && typeof bug === "object" &&
        (Number.isSafeInteger(bug.id) ||
            (typeof bug.id === "string" && bug.id.trim() !== "")) &&
        typeof bug.title === "string" && bug.title.trim() !== "" &&
        typeof bug.description === "string" &&
        severities.includes(bug.severity) && statuses.includes(bug.status);
}

function refreshBugs(migrateLegacy = false) {
    let saved;
    try {
        saved = readBugs();
    } catch {
        message.textContent = "Saved reports could not be read. Changes cannot be saved until browser storage is readable and contains valid reports.";
        return;
    }

    bugs = saved.records;
    displayBugs();
    message.textContent = "";

    if (migrateLegacy && saved.fromLegacy) {
        try {
            // Keep the legacy copy so migration cannot erase existing reports.
            if (localStorage.getItem(storageKey) === null) {
                localStorage.setItem(storageKey, JSON.stringify(bugs));
            }
        } catch {
            message.textContent = "Existing reports are visible, but could not be copied to the new storage key.";
        }
    }

    if (editingBug && !reportIsCurrent(bugs, editingBug)) {
        message.textContent = "This report changed in another tab. Copy any draft text you want to keep, then cancel and reopen the report.";
    }
}

function reportIsCurrent(records, original) {
    const current = records.find(bug => bug.id === original.id);
    return current !== undefined &&
        current.title === original.title &&
        current.description === original.description &&
        current.severity === original.severity &&
        current.status === original.status;
}

function createBugId(records) {
    let id;
    do {
        const random = crypto.getRandomValues(new Uint32Array(4));
        id = Array.from(random, number => number.toString(16).padStart(8, "0")).join("");
    } while (records.some(bug => bug.id === id));
    return id;
}

function saveChange(original, details) {
    let latest;
    try {
        latest = readBugs().records;
    } catch {
        message.textContent = "Saved reports could not be read. Your change was not saved.";
        return false;
    }

    if (original && !reportIsCurrent(latest, original)) {
        bugs = latest;
        displayBugs();
        message.textContent = editingBug === original
            ? "This report changed in another tab. Copy any draft text you want to keep, then cancel and reopen the report."
            : "This report changed in another tab. Review the updated list before trying again.";
        return false;
    }

    let updated;
    if (!original) {
        updated = [...latest, { id: createBugId(latest), ...details }];
    } else if (details) {
        updated = latest.map(bug => bug.id === original.id ? { ...bug, ...details } : bug);
    } else {
        updated = latest.filter(bug => bug.id !== original.id);
    }

    try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
        message.textContent = "Your change could not be saved. Check browser storage availability and try again.";
        return false;
    }

    bugs = updated;
    displayBugs();
    message.textContent = "";
    return true;
}

function resetForm() {
    editingBug = null;
    bugForm.reset();
    saveButton.textContent = "Add Bug";
    cancelButton.hidden = true;
}

bugForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    if (title === "") {
        alert("Please enter a bug title.");
        titleInput.focus();
        return;
    }

    const details = {
        title,
        description: descriptionInput.value,
        severity: severityInput.value,
        status: statusInput.value
    };

    if (saveChange(editingBug, details)) {
        resetForm();
    }
});

function displayBugs() {
    bugList.textContent = "";

    const filteredBugs = bugs.filter(function (bug) {
        const statusMatch = filterStatus.value === "All" || bug.status === filterStatus.value;
        const severityMatch = filterSeverity.value === "All" || bug.severity === filterSeverity.value;
        return statusMatch && severityMatch;
    });

    if (filteredBugs.length === 0) {
        bugList.textContent = "No bugs found.";
        return;
    }

    filteredBugs.forEach(function (bug) {
        const bugCard = document.createElement("div");
        bugCard.className = "bug-card";

        const heading = document.createElement("h3");
        heading.textContent = bug.title;

        const description = document.createElement("p");
        description.textContent = bug.description;

        const severity = document.createElement("span");
        severity.textContent = bug.severity;
        severity.className = "badge " + bug.severity.toLowerCase();

        const status = document.createElement("p");
        status.textContent = "Status: " + bug.status;

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function () {
            editBug(bug);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function () {
            if (confirm("Are you sure you want to delete this bug?") && saveChange(bug)) {
                if (editingBug?.id === bug.id) {
                    resetForm();
                }
            }
        });

        bugCard.append(heading, description, severity, status, editButton, deleteButton);
        bugList.appendChild(bugCard);
    });
}

function editBug(bug) {
    if (editingBug &&
        (titleInput.value !== editingBug.title ||
            descriptionInput.value !== editingBug.description ||
            severityInput.value !== editingBug.severity ||
            statusInput.value !== editingBug.status) &&
        !confirm("Discard your unsaved edits and open this report?")) {
        return;
    }

    titleInput.value = bug.title;
    descriptionInput.value = bug.description;
    severityInput.value = bug.severity;
    statusInput.value = bug.status;

    editingBug = bug;
    saveButton.textContent = "Update Bug";
    cancelButton.hidden = false;
    message.textContent = "";
    titleInput.focus();
}

cancelButton.addEventListener("click", function () {
    resetForm();
    refreshBugs();
    titleInput.focus();
});

filterStatus.addEventListener("change", displayBugs);
filterSeverity.addEventListener("change", displayBugs);

window.addEventListener("storage", function (event) {
    if (event.key === storageKey || event.key === legacyStorageKey || event.key === null) {
        refreshBugs();
    }
});

displayBugs();
refreshBugs(true);
