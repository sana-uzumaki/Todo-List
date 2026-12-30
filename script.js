const taskIn = document.getElementById("taskIn");
const add = document.getElementById("add");
const list = document.getElementById("list");
const MAX_TASK_LENGTH = 500;

function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem("todo") || "[]");
        if (!Array.isArray(saved)) return [];
        return saved
            .filter(task => task && typeof task === "object")
            .map(task => ({
                text: String(task.text ?? "").slice(0, MAX_TASK_LENGTH),
                done: Boolean(task.done)
            }));
    } catch {
        return [];
    }
}

let data = loadTasks();

function save() {
    localStorage.setItem("todo", JSON.stringify(data));
}

function makeButton(label, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    return button;
}

function show() {
    list.replaceChildren();

    data.forEach((task, index) => {
        const box = document.createElement("div");
        box.className = "item";

        const text = document.createElement("span");
        text.className = task.done ? "txt done" : "txt";
        // Task content is untrusted (it comes from user input/localStorage).
        // textContent prevents it from being interpreted as HTML or script.
        text.textContent = task.text;

        const options = document.createElement("div");
        options.className = "opt";

        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = task.done;
        check.setAttribute("aria-label", "Mark task as complete");

        const edit = makeButton("Edit", "edit");
        const del = makeButton("Del", "del");

        check.addEventListener("change", () => {
            data[index].done = check.checked;
            save();
            show();
        });

        edit.addEventListener("click", () => {
            const value = prompt("Edit Task", data[index].text);
            if (value === null) return;

            const updated = value.trim();
            if (!updated) return;
            if (updated.length > MAX_TASK_LENGTH) {
                alert(`Tasks must be ${MAX_TASK_LENGTH} characters or fewer.`);
                return;
            }

            data[index].text = updated;
            save();
            show();
        });

        del.addEventListener("click", () => {
            data.splice(index, 1);
            save();
            show();
        });

        options.append(check, edit, del);
        box.append(text, options);
        list.appendChild(box);
    });
}

function addTask() {
    const text = taskIn.value.trim();
    if (!text) return;

    if (text.length > MAX_TASK_LENGTH) {
        alert(`Tasks must be ${MAX_TASK_LENGTH} characters or fewer.`);
        return;
    }

    data.push({ text, done: false });
    save();
    show();
    taskIn.value = "";
}

add.addEventListener("click", addTask);

taskIn.addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
});

show();
