#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');
const readline = require('readline');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class CodingAgent {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    this.currentDir = process.cwd();
    this.commands = {
      'create': this.createFile.bind(this),
      'refactor': this.refactorFile.bind(this),
      'analyze': this.analyzeFile.bind(this),
      'list': this.listFiles.bind(this),
      'read': this.readFile.bind(this),
      'help': this.showHelp.bind(this),
      'exit': this.exit.bind(this),
      'cd': this.changeDirectory.bind(this),
      'template': this.createFromTemplate.bind(this),
      'extract': this.extractFunction.bind(this),
      'rename': this.renameVariable.bind(this),
      'optimize': this.optimizeCode.bind(this)
    };
  }

  async start() {
    console.log('🤖 CLI Coding Agent Started');
    console.log('Type "help" to see available commands');
    console.log(`Current directory: ${this.currentDir}\n`);
    
    this.promptUser();
  }

  promptUser() {
    this.rl.question('> ', async (input) => {
      const [command, ...args] = input.trim().split(' ');
      
      if (this.commands[command]) {
        try {
          await this.commands[command](args);
        } catch (error) {
          console.error(`❌ Error: ${error.message}`);
        }
      } else {
        console.log(`❌ Unknown command: ${command}. Type "help" for available commands.`);
      }
      
      this.promptUser();
    });
  }

  async createFile(args) {
    if (args.length < 2) {
      console.log('Usage: create <filename> <type> [template]');
      console.log('Types: js, ts, json, html, css, md, react, express, class');
      return;
    }

    const [filename, type, template] = args;
    const filePath = path.join(this.currentDir, filename);
    
    let content = '';
    
    switch (type.toLowerCase()) {
      case 'js':
        content = this.getJavaScriptTemplate(template);
        break;
      case 'ts':
        content = this.getTypeScriptTemplate(template);
        break;
      case 'json':
        content = this.getJSONTemplate();
        break;
      case 'html':
        content = this.getHTMLTemplate();
        break;
      case 'css':
        content = this.getCSSTemplate();
        break;
      case 'md':
        content = this.getMarkdownTemplate(filename);
        break;
      case 'react':
        content = this.getReactTemplate(filename);
        break;
      case 'express':
        content = this.getExpressTemplate();
        break;
      case 'class':
        content = this.getClassTemplate(filename);
        break;
      default:
        content = `// ${filename}\n// Created by CLI Coding Agent\n\n`;
    }

    try {
      await fs.writeFile(filePath, content);
      console.log(`✅ Created ${filename} successfully`);
    } catch (error) {
      console.error(`❌ Failed to create ${filename}: ${error.message}`);
    }
  }

  async refactorFile(args) {
    if (args.length < 2) {
      console.log('Usage: refactor <filename> <action>');
      console.log('Actions: format, cleanup, modernize, addcomments, splitfunctions');
      return;
    }

    const [filename, action] = args;
    const filePath = path.join(this.currentDir, filename);

    try {
      const content = await fs.readFile(filePath, 'utf8');
      let refactoredContent = content;

      switch (action.toLowerCase()) {
        case 'format':
          refactoredContent = this.formatCode(content);
          break;
        case 'cleanup':
          refactoredContent = this.cleanupCode(content);
          break;
        case 'modernize':
          refactoredContent = this.modernizeCode(content);
          break;
        case 'addcomments':
          refactoredContent = this.addComments(content);
          break;
        case 'splitfunctions':
          refactoredContent = this.splitLargeFunctions(content);
          break;
        default:
          console.log(`❌ Unknown refactor action: ${action}`);
          return;
      }

      // Create backup
      await fs.writeFile(`${filePath}.backup`, content);
      await fs.writeFile(filePath, refactoredContent);
      
      console.log(`✅ Refactored ${filename} with action: ${action}`);
      console.log(`📝 Backup created: ${filename}.backup`);
    } catch (error) {
      console.error(`❌ Failed to refactor ${filename}: ${error.message}`);
    }
  }

  async analyzeFile(args) {
    if (args.length < 1) {
      console.log('Usage: analyze <filename>');
      return;
    }

    const filename = args[0];
    const filePath = path.join(this.currentDir, filename);

    try {
      const content = await fs.readFile(filePath, 'utf8');
      const analysis = this.performCodeAnalysis(content, filename);
      
      console.log(`\n📊 Analysis for ${filename}:`);
      console.log(`Lines of code: ${analysis.linesOfCode}`);
      console.log(`Functions: ${analysis.functions}`);
      console.log(`Variables: ${analysis.variables}`);
      console.log(`Complexity score: ${analysis.complexity}`);
      console.log(`Potential issues: ${analysis.issues.length}`);
      
      if (analysis.issues.length > 0) {
        console.log('\n⚠️  Issues found:');
        analysis.issues.forEach((issue, index) => {
          console.log(`${index + 1}. ${issue}`);
        });
      }
      
      console.log('\n💡 Suggestions:');
      analysis.suggestions.forEach((suggestion, index) => {
        console.log(`${index + 1}. ${suggestion}`);
      });
      
    } catch (error) {
      console.error(`❌ Failed to analyze ${filename}: ${error.message}`);
    }
  }

  async listFiles(args) {
    const filter = args[0] || '';
    
    try {
      const files = await fs.readdir(this.currentDir);
      const filteredFiles = files.filter(file => 
        file.toLowerCase().includes(filter.toLowerCase())
      );
      
      console.log(`\n📁 Files in ${this.currentDir}:`);
      for (const file of filteredFiles) {
        const stats = await fs.stat(path.join(this.currentDir, file));
        const type = stats.isDirectory() ? '📁' : '📄';
        const size = stats.isDirectory() ? '' : ` (${stats.size} bytes)`;
        console.log(`${type} ${file}${size}`);
      }
      console.log('');
    } catch (error) {
      console.error(`❌ Failed to list files: ${error.message}`);
    }
  }

  async readFile(args) {
    if (args.length < 1) {
      console.log('Usage: read <filename>');
      return;
    }

    const filename = args[0];
    const filePath = path.join(this.currentDir, filename);

    try {
      const content = await fs.readFile(filePath, 'utf8');
      console.log(`\n📄 Content of ${filename}:`);
      console.log('─'.repeat(50));
      console.log(content);
      console.log('─'.repeat(50));
    } catch (error) {
      console.error(`❌ Failed to read ${filename}: ${error.message}`);
    }
  }

  async changeDirectory(args) {
    if (args.length < 1) {
      console.log(`Current directory: ${this.currentDir}`);
      return;
    }

    const newDir = args[0];
    const targetDir = path.isAbsolute(newDir) ? newDir : path.join(this.currentDir, newDir);

    try {
      await fs.access(targetDir);
      this.currentDir = targetDir;
      console.log(`📁 Changed to: ${this.currentDir}`);
    } catch (error) {
      console.error(`❌ Directory not found: ${targetDir}`);
    }
  }

  async extractFunction(args) {
    if (args.length < 3) {
      console.log('Usage: extract <filename> <startLine> <endLine> [functionName]');
      return;
    }

    const [filename, startLine, endLine, functionName = 'extractedFunction'] = args;
    const filePath = path.join(this.currentDir, filename);

    try {
      const content = await fs.readFile(filePath, 'utf8');
      const lines = content.split('\n');
      
      const start = parseInt(startLine) - 1;
      const end = parseInt(endLine) - 1;
      
      if (start < 0 || end >= lines.length || start > end) {
        console.log('❌ Invalid line numbers');
        return;
      }

      const extractedCode = lines.slice(start, end + 1).join('\n');
      const newFunction = `function ${functionName}() {\n${extractedCode}\n}\n\n`;
      
      // Replace extracted code with function call
      lines.splice(start, end - start + 1, `  ${functionName}();`);
      
      // Add function at the end
      lines.push('', newFunction);
      
      await fs.writeFile(`${filePath}.backup`, content);
      await fs.writeFile(filePath, lines.join('\n'));
      
      console.log(`✅ Extracted function ${functionName} from lines ${startLine}-${endLine}`);
      console.log(`📝 Backup created: ${filename}.backup`);
    } catch (error) {
      console.error(`❌ Failed to extract function: ${error.message}`);
    }
  }

  showHelp() {
    console.log(`
🤖 CLI Coding Agent Commands:

File Operations:
  create <filename> <type> [template]  - Create new file with template
  read <filename>                      - Display file contents
  list [filter]                       - List files in current directory
  cd <directory>                      - Change directory

Code Analysis:
  analyze <filename>                  - Analyze code quality and complexity
  
Refactoring:
  refactor <filename> <action>        - Refactor code (format, cleanup, modernize, etc.)
  extract <file> <start> <end> [name] - Extract code into function
  rename <file> <old> <new>           - Rename variables/functions
  optimize <filename>                 - Optimize code performance

Templates:
  template <type>                     - Show available templates
  
General:
  help                                - Show this help
  exit                                - Exit the agent

File Types: js, ts, json, html, css, md, react, express, class
Refactor Actions: format, cleanup, modernize, addcomments, splitfunctions
`);
  }

  exit() {
    console.log('👋 Goodbye!');
    this.rl.close();
    process.exit(0);
  }

  // Template methods
  getJavaScriptTemplate(template) {
    const templates = {
      module: `// Module template
module.exports = {
  // Export your functions here
};`,
      function: `// Function template
function myFunction() {
  // Your code here
}

module.exports = { myFunction };`,
      async: `// Async function template
async function asyncFunction() {
  try {
    // Your async code here
  } catch (error) {
    console.error('Error:', error);
  }
}

module.exports = { asyncFunction };`
    };
    
    return templates[template] || `// JavaScript file\n'use strict';\n\n// Your code here\n`;
  }

  getTypeScriptTemplate(template) {
    return `// TypeScript file
export interface MyInterface {
  // Define your interface here
}

export class MyClass {
  // Your class implementation
}

export function myFunction(): void {
  // Your function implementation
}
`;
  }

  getReactTemplate(filename) {
    const componentName = filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9]/g, '');
    const capitalizedName = componentName.charAt(0).toUpperCase() + componentName.slice(1);
    
    return `import React from 'react';

interface ${capitalizedName}Props {
  // Define your props here
}

const ${capitalizedName}: React.FC<${capitalizedName}Props> = () => {
  return (
    <div>
      <h1>${capitalizedName} Component</h1>
    </div>
  );
};

export default ${capitalizedName};
`;
  }

  getExpressTemplate() {
    return `const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Hello World!' });
});

// Start server
app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});
`;
  }

  getClassTemplate(filename) {
    const className = filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9]/g, '');
    const capitalizedName = className.charAt(0).toUpperCase() + className.slice(1);
    
    return `class ${capitalizedName} {
  constructor() {
    // Initialize your class
  }
  
  // Add your methods here
}

module.exports = ${capitalizedName};
`;
  }

  getJSONTemplate() {
    return `{
  "name": "my-project",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "test": "echo \\"Error: no test specified\\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}
`;
  }

  getHTMLTemplate() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <h1>Hello World</h1>
</body>
</html>
`;
  }

  getCSSTemplate() {
    return `/* CSS Reset */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Arial, sans-serif;
  line-height: 1.6;
  color: #333;
}

/* Your styles here */
`;
  }

  getMarkdownTemplate(filename) {
    const title = filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9]/g, ' ');
    return `# ${title}

## Description

Add your description here.

## Installation

\`\`\`bash
npm install
\`\`\`

## Usage

\`\`\`javascript
// Add usage examples
\`\`\`

## License

MIT
`;
  }

  // Code analysis methods
  performCodeAnalysis(content, filename) {
    const lines = content.split('\n');
    const linesOfCode = lines.filter(line => line.trim() && !line.trim().startsWith('//')).length;
    
    const functionMatches = content.match(/function\s+\w+|const\s+\w+\s*=\s*\(.*?\)\s*=>|\w+\s*\(.*?\)\s*{/g) || [];
    const variableMatches = content.match(/(?:var|let|const)\s+\w+/g) || [];
    
    const issues = [];
    const suggestions = [];
    
    // Check for potential issues
    if (content.includes('var ')) {
      issues.push('Use of "var" detected - consider using "let" or "const"');
    }
    
    if (content.includes('==') && !content.includes('===')) {
      issues.push('Use of loose equality (==) - consider using strict equality (===)');
    }
    
    if (linesOfCode > 200) {
      issues.push('File is quite large - consider breaking it into smaller modules');
    }
    
    // Generate suggestions
    if (functionMatches.length > 10) {
      suggestions.push('Consider organizing functions into classes or modules');
    }
    
    if (variableMatches.length > 20) {
      suggestions.push('High number of variables - consider using objects or classes');
    }
    
    return {
      linesOfCode,
      functions: functionMatches.length,
      variables: variableMatches.length,
      complexity: Math.min(10, Math.floor(linesOfCode / 20) + functionMatches.length),
      issues,
      suggestions
    };
  }

  // Refactoring methods
  formatCode(content) {
    return content
      .replace(/\s*{\s*/g, ' {\n  ')
      .replace(/;\s*}/g, ';\n}')
      .replace(/,\s*/g, ', ')
      .replace(/\s*=\s*/g, ' = ');
  }

  cleanupCode(content) {
    return content
      .replace(/\s+$/gm, '') // Remove trailing spaces
      .replace(/\n{3,}/g, '\n\n') // Replace multiple newlines with double newlines
      .replace(/console\.log\(.*?\);?\n?/g, '') // Remove console.log statements
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
      .replace(/\/\/.*$/gm, ''); // Remove line comments
  }

  modernizeCode(content) {
    return content
      .replace(/var\s+/g, 'const ')
      .replace(/function\s+(\w+)\s*\(/g, 'const $1 = (')
      .replace(/\)\s*{/g, ') => {')
      .replace(/===/g, '===')
      .replace(/==/g, '===');
  }

  addComments(content) {
    const lines = content.split('\n');
    const commentedLines = lines.map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('function') || trimmed.startsWith('const') && trimmed.includes('=>')) {
        return `  // TODO: Add function description\n${line}`;
      }
      if (trimmed.startsWith('class')) {
        return `  // TODO: Add class description\n${line}`;
      }
      return line;
    });
    
    return commentedLines.join('\n');
  }

  splitLargeFunctions(content) {
    // This is a simplified version - in practice, you'd want more sophisticated parsing
    const lines = content.split('\n');
    let result = [];
    let currentFunction = [];
    let inFunction = false;
    let braceCount = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.includes('function') || (line.includes('=>') && line.includes('='))) {
        inFunction = true;
        currentFunction = [line];
        braceCount = (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
      } else if (inFunction) {
        currentFunction.push(line);
        braceCount += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
        
        if (braceCount === 0) {
          if (currentFunction.length > 20) {
            result.push('  // TODO: This function is large - consider breaking it down');
          }
          result.push(...currentFunction);
          currentFunction = [];
          inFunction = false;
        }
      } else {
        result.push(line);
      }
    }
    
    return result.join('\n');
  }
}

// Start the agent
const agent = new CodingAgent();
agent.start().catch(console.error);