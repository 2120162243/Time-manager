
import './App.css';
import Header from './components/Header';

function App() {
  return (
    <div className="app-container">
    
   <Header />

   <div className="main-layout">
          {/* 预留给侧边栏和主内容区 */}
          <p>主内容区域...</p>
       </div>
    </div>
  );
}

export default App;
