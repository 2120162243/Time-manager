import { render, screen } from '@testing-library/react';
import App from './App';

test('renders header and sidebar', () => {
  render(<App />);
  expect(screen.getByText('Hexa-CMS 管理控制台')).toBeInTheDocument();
  expect(screen.getByRole('complementary', { name: '侧边栏导航' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '文章管理' })).toBeInTheDocument();
});
