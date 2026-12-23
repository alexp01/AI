import { test, expect } from '@playwright/test';

const TODOS = ['Buy groceries', 'Walk the dog', 'Pay bills'];

test.describe('TodoMVC - Active filter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/todomvc/#/');
  });

  test('shows only uncompleted todos and correct counter after completing the second todo', async ({ page }) => {
    const newTodo = page.getByPlaceholder('What needs to be done?');
    const todoItems = page.getByTestId('todo-item');
    const counter = page.getByTestId('todo-count');

    // Add 3 todos
    for (const todo of TODOS) {
      await newTodo.fill(todo);
      await newTodo.press('Enter');
    }
    await expect(todoItems).toHaveText(TODOS);
    await expect(counter).toHaveText('3 items left');

    // Mark the second todo as completed
    const secondTodo = todoItems.nth(1);
    await secondTodo.getByRole('checkbox', { name: 'Toggle Todo' }).check();
    await expect(secondTodo).toHaveClass(/completed/);

    // Click the Active filter
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/#\/active$/);

    // Only the 2 uncompleted todos are shown
    await expect(todoItems).toHaveCount(2);
    await expect(todoItems).toHaveText([TODOS[0], TODOS[2]]);
    await expect(page.getByText(TODOS[1], { exact: true })).toBeHidden();

    // Counter says 2 items left
    await expect(counter).toHaveText('2 items left');
  });
});
