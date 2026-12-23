import * as vscode from 'vscode';

async function completions(document: vscode.TextDocument) {
  const items = await vscode.commands.executeCommand<vscode.CompletionList>(
    'vscode.executeCompletionItemProvider', document.uri, document.positionAt(document.getText().indexOf('>')), ' '
  );
  return items.items.filter(item => item.label === 'g-search' && item.detail?.includes('GyosJS'));
}

async function waitForWarning(document: vscode.TextDocument, expected: boolean) {
  for (let i = 0; i < 80; i++) {
    const match = vscode.languages.getDiagnostics(document.uri).some(item => item.code === 'invalid-search-delay');
    if (match === expected) return;
    await new Promise(resolve => setTimeout(resolve, 75));
  }
  throw new Error('Expected invalid-search-delay to be ' + expected);
}

export async function checkLiveSearch(): Promise<void> {
  const form = await vscode.workspace.openTextDocument({language: 'html', content: '<form ></form>'});
  const input = await vscode.workspace.openTextDocument({language: 'html', content: '<input >'});
  const items = await completions(form);
  if (items.length !== 1 || items[0].insertText !== 'g-search') throw new Error('Expected a bare g-search completion');
  if ((await completions(input)).length) throw new Error('Built-in g-search offered on an input');

  const example = await vscode.workspace.openTextDocument({
    language: 'html', content: '<form g-boost g-search="300ms" g-target=".list"></form>'
  });
  const hover = await vscode.commands.executeCommand<vscode.Hover[]>(
    'vscode.executeHoverProvider', example.uri, new vscode.Position(0, 17)
  );
  const text = hover.flatMap(item => item.contents.map(content => typeof content === 'string' ? content : content.value)).join(' ');
  if (!text.includes('350 ms')) throw new Error('Missing g-search hover: ' + text.slice(0, 500));
  await waitForWarning(example, true);

  // Indexing a registration must update diagnostics in previously opened files.
  const registration = await vscode.workspace.openTextDocument({
    language: 'html', content: "<script>Gyos.directive('search', () => {})</script>"
  });
  await waitForWarning(example, false);
  const custom = await completions(form);
  if (custom.length !== 1 || custom[0].detail !== 'GyosJS custom directive') throw new Error('Expected one custom search completion');
  const edit = new vscode.WorkspaceEdit();
  edit.delete(registration.uri, new vscode.Range(new vscode.Position(0, 0), registration.positionAt(registration.getText().length)));
  if (!await vscode.workspace.applyEdit(edit)) throw new Error('Could not remove the custom directive');
  await waitForWarning(example, true);
}
