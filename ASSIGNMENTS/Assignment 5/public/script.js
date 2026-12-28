const notesContainer = document.getElementById("notesContainer");
const searchInput = document.getElementById("searchInput");

let notes = [];

// Get notes from backend
async function loadNotes() {
    try {
        const response = await fetch("/api/notes");

        notes = await response.json();

        displayNotes(notes);

    } catch (error) {
        console.log("Error loading notes:", error);
    }
}

// Display notes on the webpage
function displayNotes(notesToDisplay) {

    notesContainer.innerHTML = "";

    if (notesToDisplay.length === 0) {

        notesContainer.innerHTML =
            `<p class="no-results">No notes found.</p>`;

        return;
    }

    notesToDisplay.forEach(note => {

        const noteDiv = document.createElement("div");

        noteDiv.classList.add("note");

        noteDiv.innerHTML = `
            <h2>${note.name}</h2>

            <a href="/download/${note.file}">
                <button class="download-btn">
                    Download
                </button>
            </a>
        `;

        notesContainer.appendChild(noteDiv);
    });
}

// Search notes
searchInput.addEventListener("input", () => {

    const searchText = searchInput.value.toLowerCase();

    const filteredNotes = notes.filter(note =>
        note.name.toLowerCase().includes(searchText)
    );

    displayNotes(filteredNotes);
});

// Load notes when website opens
loadNotes();