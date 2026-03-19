import { render, screen } from '@testing-library/react';
import App from './App';

test('renders CMS shell and article page', () => {
  render(<App />);
  expect(screen.getByText('Hexa-CMS 管理控制台')).toBeInTheDocument();
  expect(screen.getAllByText('文章管理').length).toBeGreaterThan(0);
  expect(screen.getByText('Hexa-CMS 极客版 列表')).toBeInTheDocument();
});
