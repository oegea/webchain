// ── Tokens ──────────────────────────────────────────────────────────────────

export function transfer({ to, amount }) {
  if (!WALLET.test(to)) fail('bad_recipient');
  int(amount, 1, 'bad_amount');
  move(ctx.sender, to, amount, 'transfer');
  return { balance: bal(ctx.sender) };
}
