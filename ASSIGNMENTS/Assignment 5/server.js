import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

// __dirname setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Notes data
const notes = [
    {
        id: 1,
        name: "FSD",
        file: "FSD.txt"
    },
    {
        id: 2,
        name: "React",
        file: "React.txt"
    },
    {
        id: 3,
        name: "JavaScript",
        file: "JavaScript.txt"
    }
];

// Get all notes
app.get("/api/notes", (req, res) => {
    res.json(notes);
});

// Download notes
app.get("/download/:file", (req, res) => {

    const fileName = req.params.file;

    const filePath = path.join(
        __dirname,
        "notes",
        fileName
    );

    res.download(filePath, fileName, (error) => {

        if (error) {
            res.status(404).send("File not found");
        }

    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Notes Portal running at http://localhost:${PORT}`);
});