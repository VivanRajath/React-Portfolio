import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
  HTMLCanvasElement.prototype.getContext = () => null;
});

beforeEach(() => window.history.replaceState(null, '', '/'));

describe('page', () => {
  test('terminal opens a project in the explorer', () => {
    render(<App />);
    const prompt = screen.getByLabelText('Type a command');
    userEvent.type(prompt, 'open afterburn{enter}');
    expect(screen.getByRole('article', { name: 'Afterburn' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#projects/afterburn');
  });

  test('selecting a skill filters the work', () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: 'Gemini, 1 project' }));
    expect(screen.getByLabelText('Filter projects')).toHaveValue('tech:Gemini');
    expect(screen.getByRole('article', { name: 'GitBot' })).toBeInTheDocument();
  });

  test('theme command changes the page theme', () => {
    render(<App />);
    userEvent.type(screen.getByLabelText('Type a command'), 'theme gruvbox{enter}');
    expect(document.documentElement.dataset.theme).toBe('gruvbox');
    expect(screen.getByRole('combobox', { name: 'Theme' })).toHaveValue('gruvbox');
  });

  test('old project links still work', () => {
    window.history.replaceState(null, '', '/#projects/jr-architect');
    render(<App />);
    expect(screen.getByRole('article', { name: 'Monarch' })).toBeInTheDocument();
  });

  test('Ctrl+K searches and Escape closes', () => {
    render(<App />);
    userEvent.keyboard('{ctrl}k{/ctrl}');
    const dialog = screen.getByRole('dialog');
    userEvent.type(within(dialog).getByRole('combobox'), 'piezo');
    expect(within(dialog).getAllByRole('option')[0]).toHaveTextContent('Piezo');
    userEvent.keyboard('{esc}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('assistant replies are not rendered as HTML', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ answer: '**Hi** <img src=x onerror=alert(1)> https://github.com/VivanRajath.' }),
    });
    const { container } = render(<App />);
    userEvent.click(screen.getAllByRole('button', { name: 'Ask the assistant' })[0]);
    userEvent.click(screen.getByRole('button', { name: 'Work experience' }));
    expect(await screen.findByText('Hi')).toBeInTheDocument();
    expect(container.querySelector('img[src="x"]')).toBeNull();
    expect(screen.getByRole('link', { name: 'View code' })).toHaveAttribute('href', 'https://github.com/VivanRajath');
  });
});
