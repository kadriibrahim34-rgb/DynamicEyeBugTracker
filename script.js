const filterStatus = document.getElementById("filterStatus");
const filterSeverity = document.getElementById("filterSeverity");
console.log("JavaScript is working");
const bugForm = document.getElementById("bugForm");
const bugList = document.getElementById("bugList");

let bugs = JSON.parse(localStorage.getItem("bugs")) || [];
let editingId = null;
bugForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value;
    const severity = document.getElementById("severity").value;
    const status = document.getElementById("status").value;

    if (title === "") {
        alert("Please enter a bug title.");
        return;
    }

    const bug = {
        id: Date.now(),
        title: title,
        description: description,
        severity: severity,
        status: status
    };

    if (editingId !== null) {
    const index = bugs.findIndex(b => b.id === editingId);

    bug.id = editingId;
    bugs[index] = bug;

    editingId = null;

    bugForm.querySelector("button").textContent = "Add Bug";
} else {
    bugs.push(bug);
}

    saveBugs();

    displayBugs();

    bugForm.reset();
});
function displayBugs() {
    bugList.innerHTML = "";

    const filteredBugs = bugs.filter(function (bug) {
    const statusMatch =
        filterStatus.value === "All" ||
        bug.status === filterStatus.value;

    const severityMatch =
        filterSeverity.value === "All" ||
        bug.severity === filterSeverity.value;

    return statusMatch && severityMatch;
});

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

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";


        deleteButton.className = "delete-btn";



        deleteButton.addEventListener("click", function () {
    
            deleteBug(bug.id);
});


        const editButton = document.createElement("button");

editButton.textContent = "Edit";
editButton.className = "edit-btn";

editButton.addEventListener("click", function () {
    editBug(bug.id);
});

bugCard.append(heading, description, severity, status, editButton, deleteButton);
        bugList.appendChild(bugCard);
    });
}
function saveBugs() {
    localStorage.setItem("bugs", JSON.stringify(bugs));
}
displayBugs();
function deleteBug(id) {
    if (confirm("Are you sure you want to delete this bug?")) {
        bugs = bugs.filter(function (bug) {
            return bug.id !== id;
        });
        if (editingId === id) {
    editingId = null;
    bugForm.reset();
    bugForm.querySelector("button").textContent = "Add Bug";
}

        saveBugs();
        displayBugs();
    }
}
function editBug(id) {
    const bug = bugs.find(function (bug) {
        return bug.id === id;
    });

    if (!bug) return;

    document.getElementById("title").value = bug.title;
    document.getElementById("description").value = bug.description;
    document.getElementById("severity").value = bug.severity;
    document.getElementById("status").value = bug.status;

    editingId = id;

    bugForm.querySelector("button").textContent = "Update Bug";

    window.scrollTo({ top: 0, behavior: "smooth" });
}
filterStatus.addEventListener("change", displayBugs);

filterSeverity.addEventListener("change", displayBugs);