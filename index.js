// const colors = require('colors');
// const myMath = require('./math');

// console.log(("1+1 等于:" + myMath(1, 1)).red);

const fs = require('fs');

// console.log("1.开始读取");
// const data = fs.readFileSync('big-file.txt');
// console.log("2.读取完成:" + data);
// console.log("3.其他任务继续执行");

fs.readFile('big-file.txt',  (err, data) => {
    if (err) {
        console.error("读取文件失败:" + err);
        return;
    }
    console.log("3.其他任务继续执行");
});