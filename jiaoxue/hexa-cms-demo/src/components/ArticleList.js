import React from 'react';

function ArticleList() {
    // 模拟从后端 Node.js 获取到的数据
    const articles = [
      { id: 1, title: 'Node.js 异步编程指南', author: '胡老师' },
      { id: 2, title: 'React 架构拆分实战', author: '张三' },
      { id: 3, title: 'MySQL 性能优化', author: '李四' }
    ];
  
    return (
      <ul>
        {articles.map(function(item) {
          // 必须为循环出的每个根节点赋予一个独一无二的 key！
          return <li key={item.id}>《{item.title}》 - 作者：{item.author}</li>
        })}
      </ul>
    );
  }

  export default ArticleList;