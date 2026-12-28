let projects = [];
let activeProject = null;
let nextTicketId = 1;
let editingTicketId = null;

let projectList = document.querySelector(".projects");
let projectInput = document.querySelector(".project-name");
let projectError = document.querySelector(".project-error");
let createProjectButton = document.querySelector(".create-project");
let projectTitle = document.querySelector(".active-project-name");
let ticketCount = document.querySelector(".ticket-count");
let completionSummary = document.querySelector(".completion-summary");
let emptyState = document.querySelector(".empty-state");
let ticketList = document.querySelector(".tickets");
let searchInput = document.querySelector(".ticket-search");
let filterSelect = document.querySelector(".priority-filter");
let createTicketButton = document.querySelector(".open-modal-btn");
let renameProjectButton = document.querySelector(".rename-project-btn");
let deleteProjectButton = document.querySelector(".delete-project-btn");

let modal = document.querySelector(".create-ticket-modal");
let modalForm = document.querySelector(".ticket-input-form");
let modalHeading = document.querySelector("#modal-heading");
let modalSubmitButton = document.querySelector(".create-ticket");
let ticketError = document.querySelector(".ticket-error");
let closeModalButton = document.querySelector(".close-modal-btn");

// Task 10: Load projects and tickets saved in Local Storage.
let savedData = localStorage.getItem("taskManagerData");
if (savedData) {
    try {
        let data = JSON.parse(savedData);
        projects = data.projects || [];
        nextTicketId = data.nextTicketId || 1;
    } catch (error) {
        projects = [];
        nextTicketId = 1;
    }
}

// Task 7 and Task 10: Give restored tickets a Pending status and keep old saved tickets compatible.
for (let i = 0; i < projects.length; i++) {
    if (!projects[i].tickets) {
        projects[i].tickets = projects[i].tickites || [];
    }

    for (let j = 0; j < projects[i].tickets.length; j++) {
        let ticket = projects[i].tickets[j];
        if (ticket.completed === undefined) {
            ticket.completed = false;
        }
        if (ticket.id >= nextTicketId) {
            nextTicketId = ticket.id + 1;
        }
    }
}

function saveData() {
    // Task 10: Save projects, tickets, completion status and the next ticket ID.
    localStorage.setItem("taskManagerData", JSON.stringify({
        projects: projects,
        nextTicketId: nextTicketId
    }));
}

function showProjectError(message) {
    projectError.innerText = message;
    projectError.hidden = false;
}

createProjectButton.addEventListener("click", function () {
    // Task 1: Validate and trim the project name before creating it.
    let name = projectInput.value.trim();

    if (name === "") {
        showProjectError("Project name is required.");
        return;
    }

    if (name.length < 3 || name.length > 30) {
        showProjectError("Project name must be 3 to 30 characters.");
        return;
    }

    for (let i = 0; i < projects.length; i++) {
        if (projects[i].name.toLowerCase() === name.toLowerCase()) {
            showProjectError("A project with this name already exists.");
            return;
        }
    }

    let project = {
        name: name,
        tickets: []
    };

    projects.push(project);
    saveData();
    projectInput.value = "";
    projectError.hidden = true;
    renderProjects();
    selectProject(project);
});

projectInput.addEventListener("input", function () {
    projectError.hidden = true;
});

function renderProjects() {
    projectList.innerHTML = "";

    for (let i = 0; i < projects.length; i++) {
        (function (project) {
            let item = document.createElement("li");
            let button = document.createElement("button");
            button.type = "button";
            button.innerText = project.name;

            if (activeProject === project) {
                item.className = "active-project";
                button.setAttribute("aria-pressed", "true");
            } else {
                button.setAttribute("aria-pressed", "false");
            }

            button.addEventListener("click", function () {
                selectProject(project);
            });

            item.appendChild(button);
            projectList.appendChild(item);
        })(projects[i]);
    }
}

function selectProject(project) {
    // Task 5 and Task 6: Reset search and priority filter whenever the project changes.
    activeProject = project;
    projectTitle.innerText = project.name;
    searchInput.value = "";
    filterSelect.value = "all";

    searchInput.disabled = false;
    filterSelect.disabled = false;
    createTicketButton.disabled = false;
    renameProjectButton.disabled = false;
    deleteProjectButton.disabled = false;

    renderProjects();
    renderTickets();
}

function resetProjectWorkspace() {
    // Task 9: Reset project controls and workspace after deleting a project or with no selection.
    activeProject = null;
    projectTitle.innerText = "Select a project";
    searchInput.value = "";
    filterSelect.value = "all";
    searchInput.disabled = true;
    filterSelect.disabled = true;
    createTicketButton.disabled = true;
    renameProjectButton.disabled = true;
    deleteProjectButton.disabled = true;
    ticketCount.innerText = "No active project";
    completionSummary.innerText = "0 of 0 tickets completed";
    ticketList.innerHTML = "";
    emptyState.innerText = "Create or select a project to view its tickets.";
    emptyState.hidden = false;
}

function openModal(ticket) {
    // Task 3: Open the existing modal and prefill it in edit mode.
    if (!activeProject) {
        return;
    }

    modalForm.reset();
    ticketError.hidden = true;
    ticketError.innerText = "";
    editingTicketId = null;
    modalHeading.innerText = "Create ticket";
    modalSubmitButton.innerText = "Create ticket";

    let mediumPriority = modalForm.querySelector("input[value='medium']");
    mediumPriority.checked = true;

    if (ticket) {
        editingTicketId = ticket.id;
        modalForm.elements.title.value = ticket.title;
        modalForm.elements.description.value = ticket.description;
        let priorityInput = modalForm.querySelector("input[value='" + ticket.priority + "']");
        if (priorityInput) {
            priorityInput.checked = true;
        }
        modalHeading.innerText = "Edit ticket";
        modalSubmitButton.innerText = "Save changes";
    }

    modal.classList.remove("close-modal");
    modalForm.elements.title.focus();
}

function closeModal() {
    // Task 3: Close the modal and reset unsaved create/edit form state.
    modal.classList.add("close-modal");
    modalForm.reset();
    editingTicketId = null;
    ticketError.hidden = true;
    modalHeading.innerText = "Create ticket";
    modalSubmitButton.innerText = "Create ticket";
}

createTicketButton.addEventListener("click", function () {
    openModal();
});

closeModalButton.addEventListener("click", closeModal);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.classList.contains("close-modal")) {
        closeModal();
    }
});

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeModal();
    }
});

modalForm.addEventListener("submit", function (event) {
    // Task 2: Validate ticket input and keep the modal open if validation fails.
    event.preventDefault();

    if (!activeProject) {
        ticketError.innerText = "Please select a project.";
        ticketError.hidden = false;
        return;
    }

    let title = modalForm.elements.title.value.trim();
    let description = modalForm.elements.description.value.trim();
    let formData = new FormData(modalForm);
    let priority = formData.get("priority");

    if (title === "") {
        ticketError.innerText = "Ticket title is required.";
        ticketError.hidden = false;
        return;
    }
    if (title.length < 3 || title.length > 60) {
        ticketError.innerText = "Ticket title must be 3 to 60 characters.";
        ticketError.hidden = false;
        return;
    }
    if (description === "") {
        ticketError.innerText = "Ticket description is required.";
        ticketError.hidden = false;
        return;
    }
    if (description.length < 5 || description.length > 300) {
        ticketError.innerText = "Ticket description must be 5 to 300 characters.";
        ticketError.hidden = false;
        return;
    }
    if (priority !== "high" && priority !== "medium" && priority !== "low") {
        ticketError.innerText = "Please select a priority.";
        ticketError.hidden = false;
        return;
    }

    if (editingTicketId !== null) {
        // Task 3: Update only the selected ticket without changing its ID or status.
        for (let i = 0; i < activeProject.tickets.length; i++) {
            if (activeProject.tickets[i].id === editingTicketId) {
                activeProject.tickets[i].title = title;
                activeProject.tickets[i].description = description;
                activeProject.tickets[i].priority = priority;
                break;
            }
        }
    } else {
        // Task 7 and Task 10: Create a ticket as Pending and give it a stored unique ID.
        activeProject.tickets.push({
            id: nextTicketId,
            title: title,
            description: description,
            priority: priority,
            completed: false
        });
        nextTicketId++;
    }

    saveData();
    closeModal();
    renderTickets();
});

function renderTickets() {
    // Task 5 and Task 6: Search and filter tickets inside the active project only.
    ticketList.innerHTML = "";

    if (!activeProject) {
        resetProjectWorkspace();
        return;
    }

    let tickets = activeProject.tickets;
    let completedCount = 0;
    // Task 7: Calculate the completion summary from all tickets in the project.
    for (let i = 0; i < tickets.length; i++) {
        if (tickets[i].completed) {
            completedCount++;
        }
    }
    completionSummary.innerText = completedCount + " of " + tickets.length + " tickets completed";

    let search = searchInput.value.trim().toLowerCase();
    let filter = filterSelect.value;
    let visibleTickets = [];

    for (let i = 0; i < tickets.length; i++) {
        let ticket = tickets[i];
        let matchesSearch = search === "" ||
            ticket.title.toLowerCase().includes(search) ||
            ticket.description.toLowerCase().includes(search);
        let matchesPriority = filter === "all" || ticket.priority === filter;

        if (matchesSearch && matchesPriority) {
            visibleTickets.push(ticket);
        }
    }

    ticketCount.innerText = "Showing " + visibleTickets.length + " of " + tickets.length + " tickets";

    if (visibleTickets.length === 0) {
        if (tickets.length === 0) {
            emptyState.innerText = "No tickets in this project. Create your first ticket!";
        } else if (search !== "") {
            emptyState.innerText = "No matching tickets found.";
        } else {
            emptyState.innerText = "No tickets match the selected priority.";
        }
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    for (let i = 0; i < visibleTickets.length; i++) {
        ticketList.appendChild(createTicketCard(visibleTickets[i]));
    }
}

function createTicketCard(ticket) {
    // Task 7: Show pending/completed status and visually mark completed tickets.
    let card = document.createElement("div");
    card.className = "ticket-card priority-" + ticket.priority;
    if (ticket.completed) {
        card.className += " completed";
    }

    card.innerHTML =
        '<div class="ticket-header">' +
            '<span class="ticket-id">Ticket #' + ticket.id + '</span>' +
            '<span class="ticket-priority">' + ticket.priority + '</span>' +
        '</div>' +
        '<h3 class="ticket-title"></h3>' +
        '<p class="ticket-description"></p>' +
        '<div class="ticket-status-row">' +
            '<span class="status-badge">' + (ticket.completed ? "Completed" : "Pending") + '</span>' +
            '<label class="status-toggle">' +
                '<input class="status-checkbox" type="checkbox">' +
                '<span>Completed</span>' +
            '</label>' +
        '</div>' +
        '<div class="ticket-actions">' +
            '<button class="edit-ticket-btn secondary-btn" type="button">Edit</button>' +
            '<button class="delete-ticket-btn" type="button">Delete</button>' +
        '</div>';

    card.querySelector(".ticket-title").innerText = ticket.title;
    card.querySelector(".ticket-description").innerText = ticket.description;

    let checkbox = card.querySelector(".status-checkbox");
    checkbox.checked = ticket.completed;
    checkbox.addEventListener("change", function () {
        ticket.completed = checkbox.checked;
        saveData();
        renderTickets();
    });

    card.querySelector(".edit-ticket-btn").addEventListener("click", function () {
        openModal(ticket);
    });

    card.querySelector(".delete-ticket-btn").addEventListener("click", function () {
        deleteTicket(ticket);
    });

    return card;
}

function deleteTicket(ticket) {
    // Task 4: Confirm before deleting only the selected ticket.
    if (!confirm('Delete ticket "' + ticket.title + '"?')) {
        return;
    }

    for (let i = 0; i < activeProject.tickets.length; i++) {
        if (activeProject.tickets[i].id === ticket.id) {
            activeProject.tickets.splice(i, 1);
            break;
        }
    }

    saveData();
    renderTickets();
}

searchInput.addEventListener("input", renderTickets);
filterSelect.addEventListener("change", renderTickets);
// Task 5 and Task 6: Search and priority controls update the ticket list together.

renameProjectButton.addEventListener("click", function () {
    // Task 8: Rename the selected project with project-name validation.
    if (!activeProject) {
        return;
    }

    let name = prompt("Enter a new project name:", activeProject.name);
    if (name === null) {
        return;
    }

    name = name.trim();
    if (name === "") {
        alert("Project name is required.");
        return;
    }
    if (name.length < 3 || name.length > 30) {
        alert("Project name must be 3 to 30 characters.");
        return;
    }

    for (let i = 0; i < projects.length; i++) {
        if (projects[i] !== activeProject &&
            projects[i].name.toLowerCase() === name.toLowerCase()) {
            alert("A project with this name already exists.");
            return;
        }
    }

    activeProject.name = name;
    saveData();
    projectTitle.innerText = name;
    renderProjects();
});

deleteProjectButton.addEventListener("click", function () {
    // Task 9: Confirm and delete the selected project and all of its tickets.
    if (!activeProject) {
        return;
    }

    if (!confirm('Delete project "' + activeProject.name + '" and all of its tickets?')) {
        return;
    }

    for (let i = 0; i < projects.length; i++) {
        if (projects[i] === activeProject) {
            projects.splice(i, 1);
            break;
        }
    }

    saveData();
    resetProjectWorkspace();
    renderProjects();
});

renderProjects();
resetProjectWorkspace();
