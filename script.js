let pyodide;

// Initialize Pyodide
async function main() {
    pyodide = await loadPyodide();
    document.getElementById("engine-status").innerText = "Ready";
    document.getElementById("engine-status").style.color = "#00ff41";
}
main();

async function runPython() {
    const code = document.getElementById("code-editor").value;
    const outputElement = document.getElementById("output");
    outputElement.innerText = "Running...";

    try {
        // Automatically search and load microip (standard packages)
        await pyodide.loadPackagesFromImports(code);
        
        // Redirect Python stdout to JS
        pyodide.runPython(`
            import sys
            import io
            sys.stdout = io.StringIO()
        `);

        await pyodide.runPythonAsync(code);
        const stdout = pyodide.runPython("sys.stdout.getvalue()");
        outputElement.innerText = stdout || "Code executed successfully (no output).";
    } catch (err) {
        outputElement.innerText = `Error: ${err.message}`;
    }
}

// Drag and Drop Logic
const dropZone = document.getElementById('drop-zone');
const editor = document.getElementById('code-editor');

dropZone.ondragover = (e) => { e.preventDefault(); dropZone.style.borderColor = "#00f2ff"; };
dropZone.ondragleave = () => { dropZone.style.borderColor = "#333"; };

dropZone.ondrop = (e) => {
    e.preventDefault();
    dropZone.style.borderColor = "#333";
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.py')) {
        const reader = new FileReader();
        reader.onload = (event) => { editor.value = event.target.result; };
        reader.readAsText(file);
    }
};
