-- Enforce least-privilege table grants (prevent TRUNCATE/TRIGGER/REFERENCES by authenticated role)
revoke truncate, trigger, references on public.budgets from authenticated;
revoke truncate, trigger, references on public.transactions from authenticated;
