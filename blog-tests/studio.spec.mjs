import { test, expect } from '@playwright/test';

test('write, attach media, save, publish and revise privately', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  await page.goto('/blog/?admin=1');
  await button('+ New post').click();
  await page.getByLabel('Title', { exact: true }).fill('Sound studies');
  await page.getByLabel('Subtitle').fill('Notes on timbre');
  await expect(page.getByText('Notes on timbre')).toBeVisible();
  await expect(button('Bold').locator('svg')).toBeVisible();
  await page.getByLabel('Tags', { exact: true }).fill('music, research');
  await button('☆ Pin').click();
  await page.locator('.cm-content').click();
  await page.keyboard.insertText('## Listening\n\n**Hello**');
  await expect(page.locator('.blog-copy strong')).toHaveText('Hello');
  await page.locator('input[multiple]').setInputFiles([
    { name: 'test.wav', mimeType: 'audio/wav', buffer: Buffer.from('RIFF') },
    { name: 'plot.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>') },
  ]);
  await expect(page.locator('.blog-copy audio')).toHaveCount(1);
  await expect(page.locator('.blog-copy img')).toHaveCount(1);
  await button('Save draft').click();
  await expect(page.getByText('Draft saved')).toBeVisible();
  await page.reload();
  await page.getByText('Edit draft', { exact: false }).click();
  await expect(page.locator('.blog-copy strong')).toHaveText('Hello');
  await expect(page.getByLabel('Subtitle')).toHaveValue('Notes on timbre');
  await page.getByLabel('Subtitle').fill('Experiments in timbre');
  await button('Publish').click();
  await expect(page.getByRole('status')).toHaveText('Published');
  await page.getByLabel('Title', { exact: true }).fill('Private revision');
  await button('Save draft').click();
  await expect(page.getByText('Draft saved')).toBeVisible();
  await page.goto('/blog/');
  await page.getByRole('searchbox').fill('timbre');
  await expect(page.getByText('Experiments in timbre')).toHaveCount(2);
  await button('music').click();
  await expect(page.getByText('Private revision')).toHaveCount(0);
  await page.getByText('Sound studies', { exact: true }).first().click();
  await expect(page).toHaveURL(/post=/);
  await page.reload();
  await expect(page.locator('.blog-copy strong')).toHaveText('Hello');
  await expect(page.getByText('Experiments in timbre')).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.locator('nav').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(320);
});

test('drop SVG XML and video into the editor and render a fenced diagram', async ({ page }) => {
  await page.goto('/blog/?admin=1');
  await page.getByText('+ New post').click();
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], 'plot.xml'));
    data.items.add(new File(['video'], 'clip.mp4', { type: 'video/mp4' }));
    return data;
  });
  await page.locator('.cm-content').dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.locator('.blog-copy img')).toHaveCount(1);
  await expect(page.locator('.blog-copy video')).toHaveCount(1);
  await page.getByRole('button', { name: 'Diagram' }).click();
  await expect(page.getByAltText('SVG diagram')).toBeVisible();
  await page.keyboard.press('Control+s');
  await expect(page.getByText('Draft saved')).toBeVisible();
});

test('clipboard GIFs, pane modes and reversible picture settings', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const source = page.locator('.cm-content');
  const image = page.locator('.blog-copy img').first();
  await page.goto('/blog/?admin=1');
  await button('+ New post').click();
  await page.getByLabel('Title', { exact: true }).fill('Moving pictures');
  await button('Write').click();
  await expect(page.locator('.studio-preview')).toBeHidden();
  await source.click();
  await page.keyboard.insertText('Intro\n');
  await source.evaluate(el => {
    const files = new DataTransfer();
    const gif = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='), c => c.charCodeAt(0));
    files.items.add(new File([gif], 'loop.gif', { type: 'image/gif' }));
    files.items.add(new File([gif], 'clipboard', { type: 'image/png' }));
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: files, bubbles: true, cancelable: true }));
  });
  await expect(source).toContainText('.png');
  await button('Preview').click();
  await expect(source).toBeHidden();
  await expect(image).toHaveAttribute('src', /^data:image\/gif/);
  await image.click();
  await page.getByLabel('Crop').selectOption('3');
  for (const name of ['Corners', 'Zoom', 'Shadow']) await page.getByLabel(name).press('ArrowRight');
  await button('Apply').click();
  await expect(image.locator('..')).toHaveCSS('border-radius', '1px');
  await expect(image.locator('..')).toHaveCSS('aspect-ratio', '16 / 9');
  await expect(image.locator('..')).not.toHaveCSS('box-shadow', 'none');
  await button('Split').click();
  await expect(source).toContainText('<!--picture');
  await expect(source).toContainText('Intro');
  await expect(page.locator('.blog-copy img').last().locator('..')).toHaveCSS('border-radius', '0px');
  await image.click();
  await button('Reset').click();
  await button('Apply').click();
  await expect(source).not.toContainText('<!--picture');
  await image.click();
  await page.getByLabel('Corners').press('End');
  await button('Apply').click();
  await button('Publish').click();
  await expect(page.getByRole('status')).toHaveText('Published');
  await page.goto('/blog/');
  await page.getByText('Moving pictures').click();
  await expect(image.locator('..')).toHaveCSS('border-radius', '64px');
  await expect(page.locator('.blog-copy button')).toHaveCount(0);
});

test('pasting a GIF URL on a blank line embeds it without changing existing links', async ({ page }) => {
  await page.route('https://example.org/**', route => route.abort());
  await page.goto('/blog/?admin=1');
  await page.getByText('+ New post').click();
  const source = page.locator('.cm-content');
  await source.click();
  await source.evaluate(el => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', 'https://example.org/loop.gif?width=200');
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
  });
  await expect(page.locator('.blog-copy img')).toHaveAttribute('src', 'https://example.org/loop.gif?width=200');
  for (const selector of ['.cm-scroller', '.studio-preview']) {
    const thumb = await page.locator(selector).evaluate(el => getComputedStyle(el, '::-webkit-scrollbar-thumb').backgroundImage);
    expect(thumb).toContain('repeating-conic-gradient');
  }
});
