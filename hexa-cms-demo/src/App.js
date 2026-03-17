
import './App.css';
import Header from './components/Header';
import ArticleList from './components/ArticleList';

function App() {
  const cmsTitle = "Hexa-CMS 极客版";
  
  return (
    <div>
      {/* 将 cmsTitle 作为 title 属性传递给子组件 */}
      <ArticleList title={cmsTitle} />
    </div>
  );
}

export default App;
