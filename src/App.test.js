import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Ecomarce navigation and hero heading', () => {
  render(<App />);
  const headingElement = screen.getByText(/Welcome to Ecomarce/i);
  expect(headingElement).toBeInTheDocument();
});
