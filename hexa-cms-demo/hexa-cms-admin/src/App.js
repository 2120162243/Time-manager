import logo from './logo.svg';
import './App.css';
// 导入我们刚刚写的组件
import Header from './components/Header'; 

function App() {
  return (
    <div className="app-container">
       {/* 使用大写字母开头的自定义组件 */}
       <Header />
       
       <div className="main-layout">
          {/* 预留给侧边栏和主内容区 */}
          <p>主内容区域...</p>
       </div>
    </div>
  );
}

export default App;


