import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// Opens the site and skips the playground.
const openSite = () => {
  const view = render(<App />);
  const skip = screen.queryByRole('button', { name: 'Skip to site' });
  if (skip) userEvent.click(skip);
  return view;
};

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
  HTMLCanvasElement.prototype.getContext = () => null;
});

beforeEach(() => window.history.replaceState(null, '', '/'));

describe('page', () => {
  test('terminal opens a project in the explorer', () => {
    openSite();
    const prompt = screen.getByLabelText('Type a command');
    userEvent.type(prompt, 'open afterburn{enter}');
    expect(screen.getByRole('article', { name: 'Afterburn' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#projects/afterburn');
  });

  test('selecting a skill filters the work', () => {
    openSite();
    userEvent.click(screen.getByRole('button', { name: 'Gemini, 1 project' }));
    expect(screen.getByLabelText('Filter projects')).toHaveValue('tech:Gemini');
    expect(screen.getByRole('article', { name: 'GitBot' })).toBeInTheDocument();
  });

  test('the playground shows results without leaving, and can be skipped', async () => {
    render(<App />);
    const playground = within(screen.getByRole('dialog', { name: 'Agent Playground' }));
    userEvent.type(playground.getByLabelText('Tell the agents what to do'), 'which projects use go?{enter}');
    userEvent.click(await playground.findByRole('button', { name: /^Monarch/ }));
    expect(await playground.findByRole('article', { name: 'Monarch' })).toBeInTheDocument();
    expect(window.location.hash).toBe('');
    userEvent.click(playground.getByRole('button', { name: 'Skip to site' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test.each([
    ['Tell me about his skills', 'Languages'],
    ['Walk me through his experience', 'Lens and Layers'],
    ['Find his papers and open source work', 'Open source contributions'],
    ['Put me in contact with him', 'Copy'],
    ['git push --force', 'Blocked by no-force-push'],
  ])('playground shows the result of "%s"', async (task, text) => {
    render(<App />);
    const playground = within(screen.getByRole('dialog'));
    userEvent.type(playground.getByLabelText('Tell the agents what to do'), `${task}{enter}`);
    expect((await playground.findAllByText(text))[0]).toBeInTheDocument();
  });

  test('an open question gets a live answer in the playground, once', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ answer: 'No **idea**' }) });
    render(<App />);
    userEvent.type(screen.getByLabelText('Tell the agents what to do'), 'What is his favourite pizza topping?{enter}');
    expect(await screen.findByText('idea')).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(JSON.parse(global.fetch.mock.calls[0][1].body).question).toBe('What is his favourite pizza topping?');
  });

  test('theme command changes the page theme', () => {
    openSite();
    userEvent.type(screen.getByLabelText('Type a command'), 'theme gruvbox{enter}');
    expect(document.documentElement.dataset.theme).toBe('gruvbox');
    expect(screen.getByRole('combobox', { name: 'Theme' })).toHaveValue('gruvbox');
  });

  test('old project links still work', () => {
    window.history.replaceState(null, '', '/#projects/jr-architect');
    openSite();
    expect(screen.getByRole('article', { name: 'Monarch' })).toBeInTheDocument();
  });

  test('Ctrl+K searches and Escape closes', () => {
    openSite();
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
    const { container } = openSite();
    userEvent.click(screen.getAllByRole('button', { name: 'Ask the assistant' })[0]);
    userEvent.click(screen.getByRole('button', { name: 'Work experience' }));
    expect(await screen.findByText('Hi')).toBeInTheDocument();
    expect(container.querySelector('img[src="x"]')).toBeNull();
    expect(screen.getByRole('link', { name: 'View code' })).toHaveAttribute('href', 'https://github.com/VivanRajath');
  });
});
