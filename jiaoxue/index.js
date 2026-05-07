// const colors = require('colors'); 
// const myMath = require('./math'); // 引入本地模块必须带上相对路径 ./

// console.log( ("1 + 1 等于: " + myMath(1, 1)).green );

// const fs = require('fs');
// console.log("1. 开始读取");
// const data = fs.readFileSync('big-file.txt'); // 如果这里花费10秒，服务器将卡死10秒！
// console.log("2. 读取完成: " + data);
// console.log("3. 其他任务继续执行");

// const fs = require('fs');
// console.log("1. 开始通知系统读取文件");

// // 异步读取，最后传入一个回调函数
// fs.readFile('big-file.txt', function(err, data) {
//     if (err) {
//         console.error("读取出错:", err);
//         return;
//     }
//     console.log("3. 终于读完了！数据是:", data.toString());
// });

// console.log("2. 不等文件读完，我先去处理别的事情了！");

const fs = require('fs');
const util =require('util');

// const readFilePromise = util.promisify(fs.readFile)

// readFilePromise('big-file.txt')
// .then(data=>console.log(data.toString()))
// .catch(err=>console.log(err))

const readFile = util.promisify(fs.readFile);
const writeFile = util.promisify(fs.writeFile);

async function checkUserFromDB(key) {
    if (key === "secretKey-123") {
        return { id: 1, name: "admin" };
    }
    throw new Error("Invalid key");
}

async function loginFlow() {
    try {
        const configRaw = await readFile("config.json", "utf-8");
        const config = JSON.parse(configRaw);
        const user = await checkUserFromDB(config.key);

        await writeFile("session.txt", `user=${user.name}`, "utf-8");
        console.log("Login success:", user);
    } catch (err) {
        console.error("Login failed:", err.message);
    }
}

loginFlow();