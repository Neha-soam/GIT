const fs = require("fs").promises;
const { copyFile } = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
async function commitRepo(message) {
    const repoPath = path.resolve(process.cwd(), ".GitSphere");
    const stagedPath = path.join(repoPath, "staging");
    const commitPath = path.join(repoPath, "commits");
    try {
        const commitID = uuidv4();
        const commitDir = path.join(commitPath, commitID);
        await fs.mkdir(commitDir, { recursive: true });
        const files = await fs.readdir(stagedPath);
        for (file of files) {
            await fs.copyFile(
                path.join(stagedPath, file),
                path.join(commitDir, file)
            )
            await fs.writeFile(path.join(commitDir, "commit.json"),
                JSON.stringify({ message, date: new Date().toISOString() })
        )
        console.log(`Commit ${commitID} created with message:${message}`);
        
        }
    } catch(err){
        console.log("Error commited failed");
        
    }
}
module.exports = { commitRepo };