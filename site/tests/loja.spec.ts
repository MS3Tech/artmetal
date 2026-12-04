import { expect, test, type Page } from '@playwright/test';

const settle = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished)).then(() => true));
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test('a primeira dobra carrega com fontes, 3D e sem erro', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('h1')).toHaveText(/Qual caminhonete vai puxar a carga\?/);
  await expect(page.locator('.hero canvas[role="img"]')).toHaveAttribute('data-state', 'pronto');
  expect(await page.evaluate(() => document.fonts.check('800 20px "Archivo Variable"'))).toBe(true);
  await noOverflow(page);
  await settle(page);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-dobra.png` });
  await page.screenshot({ path: `test-results/shots/${info.project.name}-pagina.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test('cliente escolhe a caminhonete, vê só o que serve, abre o 3D e gera o Pix', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: /Marca/ }).click();
  await page.getByRole('option', { name: 'Ram' }).click();
  await page.getByRole('combobox', { name: /Modelo/ }).click();
  await page.getByRole('option', { name: '2500' }).click();
  await page.getByRole('combobox', { name: /Ano/ }).click();
  await page.getByRole('option', { name: '2022' }).click();
  await page.getByRole('button', { name: 'Ver engates que servem' }).click();
  await expect(page.getByRole('heading', { name: 'Engates para Ram 2500 2022' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Kit regulável preto fosco 3 t' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Ver Kit regulável cromado 5 t em 3D' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('canvas')).toHaveAttribute('data-state', 'pronto');
  await expect(dialog.getByText('Altura 302 mm')).toBeVisible();
  await noOverflow(page);
  await settle(page);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-produto.png` });

  await dialog.getByLabel('Calcular frete pelo CEP').fill('79002000');
  await expect(dialog.getByText(/Jadlog/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Adicionar ao carrinho' }).click();

  const cart = page.getByRole('dialog', { name: 'Seu carrinho' });
  await cart.getByLabel('Calcular frete pelo CEP').fill('79002000');
  await cart.getByRole('button', { name: 'Gerar Pix do pedido' }).click();
  await expect(cart.getByText('Pix copia e cola')).toBeVisible();
  await settle(page);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-carrinho.png` });
  await page.keyboard.press('Escape');
  await expect(cart).toHaveCount(0);
});

test('quem só quer olhar vê o catálogo inteiro', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Só quero dar uma olhada' }).click();
  await expect(page.getByRole('heading', { name: 'Todos os engates' })).toBeVisible();
  await expect(page.locator('.product')).toHaveCount(7);
});
