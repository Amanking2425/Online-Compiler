
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const outputPath = path.join(__dirname, "outputs");

if (!fs.existsSync(outputPath)) {
    fs.mkdirSync(outputPath, { recursive: true });
}

const executeCpp = ([filepath, inputFilePath]) => {
    const jobId = path.basename(filepath).split(".")[0];
    const outPath = path.join(outputPath, `${jobId}.out`);
    
    return new Promise((resolve, reject) => {
        // Compile command (same for all platforms)
        const compileCommand = `g++ -std=c++17 -DLOCAL_MACHINE "${filepath}" -o "${outPath}"`;
        
        // Windows-specific execution command
        const executeCommand = `"${outPath}" < "${inputFilePath}"`;
        
        // Full command (compile then execute)
        const fullCommand = `${compileCommand} && ${executeCommand}`;
        
        exec(fullCommand, (error, stdout, stderr) => {
            error && console.log("exec error:", error);
            stderr && console.log("stderr:", stderr);
            stdout && console.log("stdout:", stdout);
            
            if (error) reject({ error, stderr });
            if (stderr) reject(stderr);
            resolve(stdout);
        });
    });
};


module.exports = {
    executeCpp,
};


