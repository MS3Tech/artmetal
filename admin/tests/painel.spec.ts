import { expect, test } from '@playwright/test';

const VIEWS = ['hoje', 'conversas', 'pedidos', 'followup', 'catalogo', 'regras', 'integracoes'];

test('cada seção abre sem rolagem lateral nem erro de console', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  for (const v of VIEWS) {
    await page.goto(`/#${v}`);
    await expect(page.locator('h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `rolagem lateral em ${v}`).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `test-results/shots/${info.project.name}-${v}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test('as fontes do projeto carregam', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('800 20px "Archivo Variable"') && document.fonts.check('16px "Figtree Variable"'))).toBe(true);
});

test('vendedor assume a conversa, responde e devolve para a IA', async ({ page }) => {
  await page.goto('/#conversas');
  await page.getByRole('button', { name: 'Assumir conversa' }).click();
  await page.getByLabel('Mensagem para Edmilson Tavares').fill('Consigo 3% no Pix para fechar hoje.');
  await page.getByRole('button', { name: 'Enviar resposta' }).click();
  await expect(page.getByText('Consigo 3% no Pix para fechar hoje.').last()).toBeVisible();
  await page.getByRole('button', { name: 'Devolver para a IA' }).click();
  await expect(page.getByRole('button', { name: 'Assumir conversa' })).toBeVisible();
});

test('a paleta troca pelo endereço', async ({ page }) => {
  await page.goto('/?paleta=ranger');
  await expect(page.locator('html')).toHaveAttribute('data-paleta', 'ranger');
});
