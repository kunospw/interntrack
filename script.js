let applications = [];
let sortDirection = {};
let editingCell = null;

// Sample data
const sampleData = [{
        company: "Google",
        position: "Software Engineering Intern",
        status: "Interview",
        priority: "High",
        location: "Mountain View, CA",
        salary: "$8,000/month",
        appliedDate: "2024-01-15",
        notes: "Passed phone screen, onsite scheduled",
    },
    {
        company: "Microsoft",
        position: "Product Management Intern",
        status: "Applied",
        priority: "High",
        location: "Seattle, WA",
        salary: "$7,500/month",
        appliedDate: "2024-01-20",
        notes: "Applied through university portal",
    },
    {
        company: "Startup Inc",
        position: "Marketing Intern",
        status: "Offer",
        priority: "Medium",
        location: "Remote",
        salary: "$3,000/month",
        appliedDate: "2024-01-10",
        notes: "Accepted offer!",
    },
];

// Initialize the application
function init() {
    // Try to load saved data first, fallback to sample data
    if (!loadSavedData()) {
        applications = [...sampleData];
    }

    renderTable();
    updateStats();

    // Set today's date as default
    document.getElementById("appliedDate").valueAsDate = new Date();
}

function addApplication() {
    const company = document.getElementById("company").value.trim();
    const position = document.getElementById("position").value.trim();
    const status = document.getElementById("status").value;
    const priority = document.getElementById("priority").value;
    const location = document.getElementById("location").value.trim();
    const salary = document.getElementById("salary").value.trim();
    const appliedDate = document.getElementById("appliedDate").value;

    if (!company || !position) {
        Swal.fire({
            icon: "warning",
            title: "Missing Information",
            text: "Please fill in at least Company and Position fields",
            confirmButtonColor: "#3498db",
        });
        return;
    }

    const newApplication = {
        company,
        position,
        status,
        priority,
        location: location || "Not specified",
        salary: salary || "Not specified",
        appliedDate: appliedDate || new Date().toISOString().split("T")[0],
        notes: "",
    };

    applications.push(newApplication);
    clearForm();
    renderTable();
    updateStats();
    autoSave(); // Auto-save after adding

    // Show success notification
    Swal.fire({
        icon: "success",
        title: "Application Added!",
        text: `${company} - ${position} has been added to your tracker`,
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: "top-end",
    });
}

function clearForm() {
    document.getElementById("company").value = "";
    document.getElementById("position").value = "";
    document.getElementById("location").value = "";
    document.getElementById("salary").value = "";
    document.getElementById("appliedDate").value = "";
    document.getElementById("status").selectedIndex = 0;
    document.getElementById("priority").selectedIndex = 0;
}

function renderTable() {
    const tbody = document.getElementById("tableBody");
    const emptyState = document.getElementById("emptyState");

    if (applications.length === 0) {
        tbody.innerHTML = "";
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";

    tbody.innerHTML = applications
        .map(
            (app, index) => `
            <tr>
                <td ondblclick="editCell(this, ${index}, 'company')">${
        app.company
      }</td>
                <td ondblclick="editCell(this, ${index}, 'position')">${
        app.position
      }</td>
                <td ondblclick="editCell(this, ${index}, 'status')">
                    <span class="status status-${app.status.toLowerCase()}">${
        app.status
      }</span>
                </td>
                <td ondblclick="editCell(this, ${index}, 'priority')">
                    <span class="priority priority-${app.priority.toLowerCase()}">${
        app.priority
      }</span>
                </td>
                <td ondblclick="editCell(this, ${index}, 'location')">${
        app.location
      }</td>
                <td ondblclick="editCell(this, ${index}, 'salary')">${
        app.salary
      }</td>
                <td ondblclick="editCell(this, ${index}, 'appliedDate')">${
        app.appliedDate
      }</td>
                <td ondblclick="editCell(this, ${index}, 'notes')">${
        app.notes || "Click to add notes"
      }</td>
                <td>
                    <button class="btn btn-danger" onclick="deleteApplication(${index})">Delete</button>
                </td>
            </tr>
        `
        )
        .join("");
}

function editCell(cell, index, field) {
    if (editingCell) {
        saveEdit();
    }

    editingCell = {
        cell,
        index,
        field,
        originalValue: applications[index][field],
    };
    cell.classList.add("edit-cell");

    let input;
    if (field === "status") {
        input = document.createElement("select");
        ["Applied", "Interview", "Offer", "Rejected", "Withdrawn"].forEach(
            (option) => {
                const opt = document.createElement("option");
                opt.value = option;
                opt.textContent = option;
                opt.selected = option === applications[index][field];
                input.appendChild(opt);
            }
        );
    } else if (field === "priority") {
        input = document.createElement("select");
        ["High", "Medium", "Low"].forEach((option) => {
            const opt = document.createElement("option");
            opt.value = option;
            opt.textContent = option;
            opt.selected = option === applications[index][field];
            input.appendChild(opt);
        });
    } else if (field === "appliedDate") {
        input = document.createElement("input");
        input.type = "date";
        input.value = applications[index][field];
    } else {
        input = document.createElement("input");
        input.type = "text";
        input.value = applications[index][field];
    }

    input.addEventListener("blur", saveEdit);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") saveEdit();
        if (e.key === "Escape") cancelEdit();
    });

    cell.innerHTML = "";
    cell.appendChild(input);
    input.focus();
}

function saveEdit() {
    if (!editingCell) return;

    const { cell, index, field } = editingCell;
    const input = cell.querySelector("input, select");
    const newValue = input.value;
    const oldValue = editingCell.originalValue;

    applications[index][field] = newValue;
    editingCell = null;

    renderTable();
    updateStats();
    autoSave(); // Auto-save after editing

    // Show update notification if value changed
    if (newValue !== oldValue) {
        Swal.fire({
            icon: "success",
            title: "Updated!",
            text: `${
        field.charAt(0).toUpperCase() + field.slice(1)
      } has been updated`,
            timer: 1500,
            showConfirmButton: false,
            toast: true,
            position: "top-end",
        });
    }
}

function cancelEdit() {
    if (!editingCell) return;
    editingCell = null;
    renderTable();
}

function deleteApplication(index) {
    const app = applications[index];

    Swal.fire({
        title: "Delete Application?",
        text: `Are you sure you want to delete the application for ${app.company} - ${app.position}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#e74c3c",
        cancelButtonColor: "#95a5a6",
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
    }).then((result) => {
        if (result.isConfirmed) {
            applications.splice(index, 1);
            renderTable();
            updateStats();
            autoSave(); // Auto-save after deleting

            // Show success message
            Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Application has been removed from your tracker",
                timer: 2000,
                showConfirmButton: false,
                toast: true,
                position: "top-end",
            });
        }
    });
}

function sortTable(column) {
    const fields = [
        "company",
        "position",
        "status",
        "priority",
        "location",
        "salary",
        "appliedDate",
        "notes",
    ];
    const field = fields[column];

    if (!sortDirection[field]) sortDirection[field] = 1;
    else sortDirection[field] *= -1;

    applications.sort((a, b) => {
        let valueA = a[field].toLowerCase();
        let valueB = b[field].toLowerCase();

        if (field === "appliedDate") {
            valueA = new Date(a[field]);
            valueB = new Date(b[field]);
        }

        if (valueA < valueB) return -1 * sortDirection[field];
        if (valueA > valueB) return 1 * sortDirection[field];
        return 0;
    });

    renderTable();
}

function filterTable() {
    const statusFilter = document.getElementById("filterStatus").value;
    const priorityFilter = document.getElementById("filterPriority").value;

    const filteredApps = sampleData
        .concat(applications.slice(sampleData.length))
        .filter((app) => {
            return (
                (!statusFilter || app.status === statusFilter) &&
                (!priorityFilter || app.priority === priorityFilter)
            );
        });

    const originalApps = applications;
    applications = filteredApps;
    renderTable();
    applications = originalApps;
}

function updateStats() {
    const total = applications.length;
    const interviews = applications.filter(
        (app) => app.status === "Interview"
    ).length;
    const offers = applications.filter((app) => app.status === "Offer").length;
    const responses = applications.filter(
        (app) => app.status !== "Applied"
    ).length;
    const responseRate = total > 0 ? Math.round((responses / total) * 100) : 0;

    document.getElementById("totalApps").textContent = total;
    document.getElementById("interviewCount").textContent = interviews;
    document.getElementById("offerCount").textContent = offers;
    document.getElementById("responseRate").textContent = responseRate + "%";
}

function exportData() {
    if (applications.length === 0) {
        Swal.fire({
            icon: "info",
            title: "No Data to Export",
            text: "Please add some applications before exporting",
            confirmButtonColor: "#3498db",
        });
        return;
    }

    const dataStr = JSON.stringify(applications, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "internship-applications.json";
    link.click();
    URL.revokeObjectURL(url);

    // Show success notification
    Swal.fire({
        icon: "success",
        title: "Export Complete!",
        text: `Successfully exported ${applications.length} applications`,
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: "top-end",
    });
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            if (Array.isArray(importedData)) {
                applications = importedData;
                renderTable();
                updateStats();
                autoSave(); // Auto-save after importing

                Swal.fire({
                    icon: "success",
                    title: "Import Successful!",
                    text: `Successfully imported ${importedData.length} applications`,
                    confirmButtonColor: "#3498db",
                });
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Invalid File Format",
                    text: "Please upload a valid JSON file containing an array of applications",
                    confirmButtonColor: "#e74c3c",
                });
            }
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Import Error",
                text: "Error reading file. Please make sure it's a valid JSON file.",
                confirmButtonColor: "#e74c3c",
            });
        }
    };
    reader.readAsText(file);
}

// JSON Editor Functions
function openJSONEditor() {
    const modal = document.getElementById("jsonModal");
    const editor = document.getElementById("jsonEditor");

    // Pretty print the current applications data
    editor.value = JSON.stringify(applications, null, 2);
    modal.style.display = "block";

    // Focus on the editor
    setTimeout(() => editor.focus(), 100);

    // Close modal when clicking outside of it
    modal.addEventListener("click", function(event) {
        if (event.target === modal) {
            closeJSONEditor();
        }
    });

    // Keyboard shortcuts
    const handleKeydown = (event) => {
        if (event.key === "Escape") {
            closeJSONEditor();
        } else if (event.ctrlKey && event.key === "s") {
            event.preventDefault();
            saveJSONData();
        } else if (event.ctrlKey && event.key === "f") {
            event.preventDefault();
            formatJSON();
        }
    };

    document.addEventListener("keydown", handleKeydown);

    // Store reference to remove listener when closing
    modal.keydownHandler = handleKeydown;
}

function closeJSONEditor() {
    const modal = document.getElementById("jsonModal");
    modal.style.display = "none";

    // Remove keyboard event listener
    if (modal.keydownHandler) {
        document.removeEventListener("keydown", modal.keydownHandler);
        modal.keydownHandler = null;
    }
}

function formatJSON() {
    const editor = document.getElementById("jsonEditor");
    try {
        const parsed = JSON.parse(editor.value);
        editor.value = JSON.stringify(parsed, null, 2);

        Swal.fire({
            icon: "success",
            title: "Formatted!",
            text: "JSON has been formatted successfully",
            timer: 1500,
            showConfirmButton: false,
            toast: true,
            position: "top-end",
        });
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Invalid JSON",
            text: "Cannot format invalid JSON. Please fix syntax errors first.",
            confirmButtonColor: "#e74c3c",
        });
    }
}

function validateJSON() {
    const editor = document.getElementById("jsonEditor");
    try {
        const parsed = JSON.parse(editor.value);

        // Validate structure
        if (!Array.isArray(parsed)) {
            throw new Error("JSON must be an array of applications");
        }

        // Validate each application object
        const requiredFields = [
            "company",
            "position",
            "status",
            "priority",
            "location",
            "salary",
            "appliedDate",
            "notes",
        ];
        const validStatuses = [
            "Applied",
            "Interview",
            "Offer",
            "Rejected",
            "Withdrawn",
        ];
        const validPriorities = ["High", "Medium", "Low"];

        parsed.forEach((app, index) => {
            if (typeof app !== "object" || app === null) {
                throw new Error(`Item ${index + 1} is not a valid object`);
            }

            // Check required fields
            requiredFields.forEach((field) => {
                if (!(field in app)) {
                    throw new Error(
                        `Item ${index + 1} is missing required field: ${field}`
                    );
                }
            });

            // Validate status
            if (!validStatuses.includes(app.status)) {
                throw new Error(`Item ${index + 1} has invalid status: ${app.status}`);
            }

            // Validate priority
            if (!validPriorities.includes(app.priority)) {
                throw new Error(
                    `Item ${index + 1} has invalid priority: ${app.priority}`
                );
            }

            // Validate date format
            if (app.appliedDate && !isValidDate(app.appliedDate)) {
                throw new Error(
                    `Item ${index + 1} has invalid date format: ${app.appliedDate}`
                );
            }
        });

        Swal.fire({
            icon: "success",
            title: "Valid JSON!",
            text: `Successfully validated ${parsed.length} applications`,
            confirmButtonColor: "#27ae60",
        });
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Validation Error",
            text: error.message,
            confirmButtonColor: "#e74c3c",
        });
    }
}

function isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;

    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
}

function saveJSONData() {
    const editor = document.getElementById("jsonEditor");

    try {
        const parsed = JSON.parse(editor.value);

        // Validate before saving
        if (!Array.isArray(parsed)) {
            throw new Error("JSON must be an array of applications");
        }

        // Update applications and refresh UI
        applications = parsed;
        renderTable();
        updateStats();
        closeJSONEditor();

        // Save to localStorage for persistence
        localStorage.setItem(
            "internshipApplications",
            JSON.stringify(applications)
        );

        Swal.fire({
            icon: "success",
            title: "Data Saved!",
            text: `Successfully saved ${applications.length} applications`,
            timer: 2000,
            showConfirmButton: false,
            toast: true,
            position: "top-end",
        });
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Save Error",
            text: "Cannot save invalid JSON. Please validate first: " + error.message,
            confirmButtonColor: "#e74c3c",
        });
    }
}

// Auto-save functionality
function autoSave() {
    localStorage.setItem("internshipApplications", JSON.stringify(applications));
}

// Load data from localStorage on init
function loadSavedData() {
    const saved = localStorage.getItem("internshipApplications");
    if (saved) {
        try {
            const parsedData = JSON.parse(saved);
            if (Array.isArray(parsedData) && parsedData.length > 0) {
                applications = parsedData;
                return true;
            }
        } catch (error) {
            console.warn("Failed to load saved data:", error);
        }
    }
    return false;
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", init);