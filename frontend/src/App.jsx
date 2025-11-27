import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';

function App() {
  const [code, setCode] = useState("# Write your Python code here\nprint('Hello CodeNova!')");
  const [output, setOutput] = useState("");
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(false);

  // High Contrast Theme Toggle (Accessibility Requirement)
  const [theme, setTheme] = useState("vs-dark");

  const runCode = async () => {
    setLoading(true);
    setOutput("Running...");
    try {
      // Connect to your Backend
      const res = await axios.post("https://cautious-system-jj75q6qjwrg6cj6vg-8000.app.github.dev/", {
        language: language,
        code: code
      });
      setOutput(res.data.run.stdout || res.data.run.stderr);
      
      // If there is an error, trigger the scraper (Part of your SRS)
      if (res.data.run.stderr) {
         fetchHelp(res.data.run.stderr);
      }
    } catch (err) {
      setOutput("Error connecting to server.");
    }
    setLoading(false);
  };

  const fetchHelp = async (errorMsg) => {
      // In a real app, you would call /scrape here
      console.log("Fetching help for:", errorMsg);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#1e1e1e', color: 'white' }}>
      
      {/* Header / Navbar */}
      <div style={{ padding: '10px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #333' }}>
        <h2>CodeNova</h2>
        <div>
          <select onChange={(e) => setLanguage(e.target.value)} style={{ marginRight: '10px', padding: '5px' }}>
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
            <option value="cpp">C++</option>
          </select>
          <button onClick={runCode} style={{ padding: '5px 15px', background: '#0e639c', color: 'white', border: 'none', cursor: 'pointer' }}>
            {loading ? "Running..." : "Run Code ▶"}
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div style={{ display: 'flex', flex: 1 }}>
        {/* Editor */}
        <div style={{ flex: 1 }}>
           <Editor
             height="90vh"
             language={language}
             value={code}
             theme={theme}
             onChange={(value) => setCode(value)}
             options={{ fontSize: 16, minimap: { enabled: false }, ariaLabel: "Code Editor" }}
           />
        </div>

        {/* Output Panel */}
        <div style={{ width: '30%', padding: '10px', background: '#252526', borderLeft: '1px solid #333' }}>
          <h3>Output</h3>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>{output}</pre>
        </div>
      </div>
    </div>
  );
}

export default App;