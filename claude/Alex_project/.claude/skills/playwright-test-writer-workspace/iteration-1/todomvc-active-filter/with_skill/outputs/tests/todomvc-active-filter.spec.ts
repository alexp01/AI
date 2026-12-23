import { test, expect } from '@playwright/test';

const TODOS = ['Buy milk', 'Walk the dog', 'Pay bills'];

test.describe('TodoMVC - Active filter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/todomvc');
  });

  test('shows only uncompleted todos and "2 items left" after completing one of three', async ({ page }) => {
    const newTodo = page.getByRole('textbox', { name: 'What needs to be done?' });
    const todoItems = page.getByTestId('todo-item');
    const todoCount = page.getByTestId('todo-count');

    await test.step('add 3 todos', async () => {
      for (const title of TODOS) {
        await newTodo.fill(title);
        await newTodo.press('Enter');
      }
      await expect(page.getByTestId('todo-title')).toHaveText(TODOS);
      await expect(todoCount).toHaveText('3 items left');
    });

    await test.step('mark the second todo as completed', async () => {
      const secondTodo = todoItems.filter({ hasText: TODOS[1] });
      await secondTodo.getByRole('checkbox', { name: 'Toggle Todo' }).check();
      await expect(secondTodo.getByRole('checkbox', { name: 'Toggle Todo' })).toBeChecked();
      await expect(secondTodo).toHaveClass(/completed/);
      await expect(todoCount).toHaveText('2 items left');
    });

    await test.step('click the Active filter', async () => {
      await page.getByRole('link', { name: 'Active' }).click();
      await expect(page).toHaveURL(/#\/active$/);
    });

    await test.step('only the 2 uncompleted todos are shown and counter says 2 items left', async () => {
      await expect(todoItems).toHaveCount(2);
      await expect(page.getByTestId('todo-title')).toHaveText([TODOS[0], TODOS[2]]);
      await expect(todoItems.filter({ hasText: TODOS[1] })).toHaveCount(0);
      await expect(todoCount).toHaveText('2 items left');
    });
  });
});
